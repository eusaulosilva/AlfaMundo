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
    const cacheControl =
      baseName === 'index.html' || baseName === 'sw.js' || baseName === 'manifest.webmanifest'
        ? 'no-cache'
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
