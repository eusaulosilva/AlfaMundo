import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const distDir = path.resolve(__dirname, 'dist');
const indexFile = path.join(distDir, 'index.html');
const MAX_JSON_BYTES = 64 * 1024;
const MAX_TTS_TEXT_LENGTH = 500;
const MAX_TTS_CACHE_ITEMS = 120;
const MAX_TTS_CACHE_BYTES = 15 * 1024 * 1024; // 15 MB bounded in-memory audio cache

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.webm': 'audio/webm',
};

// Bounded LRU cache + optional disk cache (TTS_CACHE_DIR) for synthesized neural TTS audio buffers
const ttsCache = new Map();
let ttsCacheTotalBytes = 0;
let ttsCacheHits = 0;
let ttsCacheMisses = 0;
let ttsLastError = null;
const TTS_UPSTREAM_TIMEOUT_MS = 8000;

function normalizeTtsTextServer(rawText) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) return '';
  // Unicode-aware ALL-CAPS normalization so "BOLA", "CASA", "RÃ", "MAÇÃ", "SOL" are never spelled as acronyms
  return trimmed
    .replace(/(^|[^\p{L}])([\p{Lu}]{2,})(?=[^\p{L}]|$)/gu, (_, prefix, word) => `${prefix}${word.toLowerCase()}`)
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function getTtsDiskCacheDir() {
  const dir = (process.env.TTS_CACHE_DIR || '').trim();
  if (!dir) return null;
  try {
    fs.mkdirSync(dir, { recursive: true });
    return dir;
  } catch {
    return null;
  }
}

function getTtsConfig() {
  const explicitProvider = (process.env.TTS_PROVIDER || '').trim().toLowerCase();
  const googleKey = (process.env.GOOGLE_TTS_API_KEY || '').trim();
  const openaiKey = (process.env.OPENAI_API_KEY || '').trim();
  const elevenKey = (process.env.ELEVENLABS_API_KEY || '').trim();

  if (explicitProvider === 'google' && googleKey) {
    return {
      available: true,
      provider: 'google',
      apiKey: googleKey,
      voice: (process.env.GOOGLE_TTS_VOICE || 'pt-BR-Neural2-C').trim(),
    };
  }
  if (explicitProvider === 'openai' && openaiKey) {
    return {
      available: true,
      provider: 'openai',
      apiKey: openaiKey,
      model: (process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts').trim(),
      voice: (process.env.OPENAI_TTS_VOICE || 'nova').trim(),
    };
  }
  if (explicitProvider === 'elevenlabs' && elevenKey) {
    return {
      available: true,
      provider: 'elevenlabs',
      apiKey: elevenKey,
      voice: (process.env.ELEVENLABS_VOICE_ID || 'EXAVITQu4vr4xnSDxMaL').trim(),
    };
  }

  // Auto-detect if a provider key is set without explicit TTS_PROVIDER
  if (!explicitProvider) {
    if (googleKey) {
      return {
        available: true,
        provider: 'google',
        apiKey: googleKey,
        voice: (process.env.GOOGLE_TTS_VOICE || 'pt-BR-Neural2-C').trim(),
      };
    }
    if (openaiKey) {
      return {
        available: true,
        provider: 'openai',
        apiKey: openaiKey,
        model: (process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts').trim(),
        voice: (process.env.OPENAI_TTS_VOICE || 'nova').trim(),
      };
    }
    if (elevenKey) {
      return {
        available: true,
        provider: 'elevenlabs',
        apiKey: elevenKey,
        voice: (process.env.ELEVENLABS_VOICE_ID || 'EXAVITQu4vr4xnSDxMaL').trim(),
      };
    }
  }

  return { available: false, provider: 'browser_fallback', voice: 'pt-BR (navegador)' };
}

function getCachedTts(cacheKey) {
  const entry = ttsCache.get(cacheKey);
  if (entry) {
    // Refresh LRU order
    ttsCache.delete(cacheKey);
    ttsCache.set(cacheKey, entry);
    return entry;
  }
  const diskDir = getTtsDiskCacheDir();
  if (diskDir) {
    const filePath = path.join(diskDir, `${cacheKey}.mp3`);
    try {
      if (fs.existsSync(filePath)) {
        const buffer = fs.readFileSync(filePath);
        const restored = { buffer, contentType: 'audio/mpeg' };
        setCachedTts(cacheKey, buffer, 'audio/mpeg', false);
        return restored;
      }
    } catch {
      // Ignore disk cache read error
    }
  }
  return null;
}

function setCachedTts(cacheKey, buffer, contentType, persistToDisk = true) {
  if (buffer.length > 2 * 1024 * 1024) return; // Skip oversized clips
  if (ttsCache.has(cacheKey)) {
    const prev = ttsCache.get(cacheKey);
    ttsCacheTotalBytes -= prev.buffer.length;
    ttsCache.delete(cacheKey);
  }
  while (
    ttsCache.size >= MAX_TTS_CACHE_ITEMS ||
    ttsCacheTotalBytes + buffer.length > MAX_TTS_CACHE_BYTES
  ) {
    const oldestKey = ttsCache.keys().next().value;
    if (!oldestKey) break;
    const oldest = ttsCache.get(oldestKey);
    ttsCacheTotalBytes -= oldest.buffer.length;
    ttsCache.delete(oldestKey);
  }
  ttsCache.set(cacheKey, { buffer, contentType });
  ttsCacheTotalBytes += buffer.length;

  if (persistToDisk) {
    const diskDir = getTtsDiskCacheDir();
    if (diskDir) {
      try {
        fs.writeFileSync(path.join(diskDir, `${cacheKey}.mp3`), buffer);
      } catch {
        // Ignore disk cache write error
      }
    }
  }
}

async function synthesizeWithProvider(config, text, slow) {
  const rate = slow ? 0.8 : 0.91;
  const timeoutSignal = AbortSignal.timeout(TTS_UPSTREAM_TIMEOUT_MS);

  if (config.provider === 'google') {
    const endpoint = `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(config.apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: timeoutSignal,
      body: JSON.stringify({
        input: { text },
        voice: {
          languageCode: 'pt-BR',
          name: config.voice,
        },
        audioConfig: {
          audioEncoding: 'MP3',
          speakingRate: rate,
          pitch: 0.4,
        },
      }),
    });
    if (!response.ok) {
      throw new Error(`HTTP_${response.status}`);
    }
    const data = await response.json();
    if (!data?.audioContent) {
      throw new Error('EMPTY_AUDIO_CONTENT');
    }
    return {
      buffer: Buffer.from(data.audioContent, 'base64'),
      contentType: 'audio/mpeg',
    };
  }

  if (config.provider === 'openai') {
    const response = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      signal: timeoutSignal,
      body: JSON.stringify({
        model: config.model,
        voice: config.voice,
        input: text,
        speed: rate,
        response_format: 'mp3',
        instructions:
          'Fale em português do Brasil com voz acolhedora de professora do 1º ano do ensino fundamental, dicção muito clara, pausada e natural para crianças de 6 a 7 anos.',
      }),
    });
    if (!response.ok) {
      throw new Error(`HTTP_${response.status}`);
    }
    const arrBuf = await response.arrayBuffer();
    return {
      buffer: Buffer.from(arrBuf),
      contentType: 'audio/mpeg',
    };
  }

  if (config.provider === 'elevenlabs') {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(config.voice)}`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': config.apiKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        signal: timeoutSignal,
        body: JSON.stringify({
          text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.65,
            similarity_boost: 0.78,
            style: 0.2,
            speed: slow ? 0.82 : 0.92,
            use_speaker_boost: true,
          },
        }),
      }
    );
    if (!response.ok) {
      throw new Error(`HTTP_${response.status}`);
    }
    const arrBuf = await response.arrayBuffer();
    return {
      buffer: Buffer.from(arrBuf),
      contentType: 'audio/mpeg',
    };
  }

  throw new Error('UNSUPPORTED_PROVIDER');
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk) => {
      if (settled) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_JSON_BYTES) {
        settled = true;
        reject({ status: 413, message: 'Corpo da requisição excede o limite de 64KB.' });
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(JSON.parse(raw));
      } catch {
        reject({ status: 400, message: 'JSON inválido na requisição.' });
      }
    });

    req.on('error', () => {
      if (settled) return;
      settled = true;
      reject({ status: 400, message: 'Erro ao ler dados da requisição.' });
    });
  });
}

function safeTimingEqual(a, b) {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function serveStaticFile(req, res, filePath) {
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Não encontrado');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const baseName = path.basename(filePath);
    const isImmutableAudio = filePath.includes(`${path.sep}audio${path.sep}tts${path.sep}`) && ext === '.mp3';
    const cacheControl =
      baseName === 'index.html' || baseName === 'sw.js' || baseName === 'manifest.webmanifest'
        ? 'no-cache'
        : isImmutableAudio
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=86400';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stat.size,
      'Cache-Control': cacheControl,
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      }
      res.end();
    });
    stream.pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const method = (req.method || 'GET').toUpperCase();
  const parsedUrl = new URL(req.url || '/', 'http://localhost');
  const pathname = parsedUrl.pathname;

  if (method === 'GET' && pathname === '/api/health') {
    sendJson(res, 200, { status: 'ok', app: 'AlfaMundo' });
    return;
  }

  // Status do serviço centralizado de Voz Natural (TTS Neural com fallback inteligente)
  if (method === 'GET' && pathname === '/api/tts/status') {
    const config = getTtsConfig();
    sendJson(res, 200, {
      neuralAvailable: config.available,
      provider: config.provider,
      voice: config.voice || 'pt-BR (navegador)',
      cachedItems: ttsCache.size,
      cacheHits: ttsCacheHits,
      cacheMisses: ttsCacheMisses,
      lastError: ttsLastError,
    });
    return;
  }

  // Síntese de Voz Natural pt-BR com cache por hash normalizado (Google Cloud Neural2/Chirp, OpenAI ou ElevenLabs)
  if (method === 'POST' && pathname === '/api/tts') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      sendJson(res, err?.status || 400, { error: err?.message || 'Requisição inválida.' });
      return;
    }

    const rawText = typeof body?.text === 'string' ? body.text.trim() : '';
    const slow = Boolean(body?.slow);
    if (!rawText || rawText.length > MAX_TTS_TEXT_LENGTH) {
      sendJson(res, 400, {
        error: `Informe um texto entre 1 e ${MAX_TTS_TEXT_LENGTH} caracteres para síntese de voz.`,
      });
      return;
    }

    const normalizedText = normalizeTtsTextServer(rawText);
    if (!normalizedText) {
      sendJson(res, 400, { error: 'Texto vazio após normalização.' });
      return;
    }

    const config = getTtsConfig();
    if (!config.available) {
      sendJson(res, 200, {
        available: false,
        provider: 'browser_fallback',
        message: 'Nenhuma API neural configurada no .env; usando voz natural pt-BR do navegador.',
      });
      return;
    }

    const cacheKey = crypto
      .createHash('sha256')
      .update(`${config.provider}:${config.voice || ''}:${slow ? 'slow' : 'normal'}:${normalizedText}`)
      .digest('hex');

    const cached = getCachedTts(cacheKey);
    if (cached) {
      ttsCacheHits += 1;
      console.log(
        `[TTS] provider=${config.provider} cache=HIT bytes=${cached.buffer.length} slow=${slow}`
      );
      res.writeHead(200, {
        'Content-Type': cached.contentType,
        'Content-Length': cached.buffer.length,
        'Cache-Control': 'public, max-age=86400',
        'X-TTS-Provider': config.provider,
        'X-TTS-Cache': 'HIT',
      });
      res.end(cached.buffer);
      return;
    }

    const startedAt = Date.now();
    try {
      const synthesized = await synthesizeWithProvider(config, normalizedText, slow);
      ttsCacheMisses += 1;
      ttsLastError = null;
      setCachedTts(cacheKey, synthesized.buffer, synthesized.contentType, true);
      console.log(
        `[TTS] provider=${config.provider} cache=MISS ms=${Date.now() - startedAt} bytes=${synthesized.buffer.length} slow=${slow}`
      );
      res.writeHead(200, {
        'Content-Type': synthesized.contentType,
        'Content-Length': synthesized.buffer.length,
        'Cache-Control': 'public, max-age=86400',
        'X-TTS-Provider': config.provider,
        'X-TTS-Cache': 'MISS',
      });
      res.end(synthesized.buffer);
      return;
    } catch (err) {
      const reason =
        err instanceof Error ? err.message.replace(/key=[^&\s]+/gi, 'key=***') : 'UNKNOWN_ERROR';
      ttsLastError = `${config.provider}:${reason}`;
      console.warn(
        `[TTS] provider=${config.provider} status=FALLBACK ms=${Date.now() - startedAt} reason=${reason}`
      );
      sendJson(res, 200, {
        available: false,
        provider: 'browser_fallback',
        message: 'Fallback automático para voz natural pt-BR do navegador.',
      });
      return;
    }
  }

  // Status do gateway de assinatura mensal (sem expor segredos)
  if (method === 'GET' && pathname === '/api/billing/status') {
    const provider = (process.env.BILLING_PROVIDER || 'sandbox').toLowerCase();
    const hasCheckoutUrl = Boolean((process.env.BILLING_CHECKOUT_URL || '').trim());
    const hasWebhookSecret = Boolean((process.env.BILLING_WEBHOOK_SECRET || '').trim());
    sendJson(res, 200, {
      configured: hasCheckoutUrl,
      provider: hasCheckoutUrl ? provider : 'sandbox',
      webhookConfigured: hasWebhookSecret,
      pixSupported: provider === 'mercadopago' || provider === 'asaas',
    });
    return;
  }

  // Arquitetura desacoplada de assinatura mensal (pronta para Stripe, Mercado Pago ou Asaas)
  if (method === 'POST' && pathname === '/api/billing/checkout') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      sendJson(res, err?.status || 400, { error: err?.message || 'Requisição inválida.' });
      return;
    }

    const { uid, email, planCode } = body || {};
    if (typeof uid !== 'string' || !uid || typeof email !== 'string' || !email) {
      sendJson(res, 400, { error: 'Dados obrigatórios do responsável ausentes.' });
      return;
    }

    const provider = (process.env.BILLING_PROVIDER || 'sandbox').toLowerCase();
    const baseCheckoutUrl = (process.env.BILLING_CHECKOUT_URL || '').trim();
    if (baseCheckoutUrl) {
      try {
        const target = new URL(baseCheckoutUrl);
        target.searchParams.set('prefilled_email', email);
        target.searchParams.set('client_reference_id', uid);
        if (typeof planCode === 'string' && planCode) {
          target.searchParams.set('plan', planCode);
        }
        sendJson(res, 200, {
          provider,
          checkoutUrl: target.toString(),
          message: 'Redirecionando para o checkout seguro...',
        });
        return;
      } catch {
        sendJson(res, 500, { error: 'URL de checkout configurada é inválida.' });
        return;
      }
    }

    sendJson(res, 200, {
      provider: 'sandbox',
      checkoutUrl: null,
      message:
        'Integração pronta para Stripe, Mercado Pago ou Asaas. Configure BILLING_PROVIDER e BILLING_CHECKOUT_URL no .env ou utilize o simulador de testes de assinatura.',
    });
    return;
  }

  if (method === 'POST' && pathname === '/api/billing/webhook') {
    const configuredSecret = (process.env.BILLING_WEBHOOK_SECRET || '').trim();
    if (!configuredSecret) {
      sendJson(res, 503, {
        received: false,
        error: 'Webhook de pagamento não configurado neste ambiente (defina BILLING_WEBHOOK_SECRET).',
      });
      return;
    }
    const providedSecret = String(req.headers['x-billing-webhook-secret'] || '');
    if (!safeTimingEqual(providedSecret, configuredSecret)) {
      sendJson(res, 401, { received: false, error: 'Assinatura do webhook inválida.' });
      return;
    }
    sendJson(res, 200, { received: true, provider: process.env.BILLING_PROVIDER || 'sandbox' });
    return;
  }

  if (pathname.startsWith('/api/')) {
    sendJson(res, 404, { error: 'Rota de API não encontrada.' });
    return;
  }

  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Método não permitido');
    return;
  }

  let decodedPath = '/';
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Caminho inválido');
    return;
  }

  const candidate = path.resolve(distDir, '.' + (decodedPath === '/' ? '/index.html' : decodedPath));
  const isInsideDist = candidate === distDir || candidate.startsWith(distDir + path.sep);

  if (isInsideDist && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    serveStaticFile(req, res, candidate);
    return;
  }

  serveStaticFile(req, res, indexFile);
});

const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

server.listen(port, host, () => {
  console.log(`AlfaMundo pronto em http://${host}:${port}`);
});
