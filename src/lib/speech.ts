import type { VoiceClip } from '../types/alfamundo';

let currentAudio: HTMLAudioElement | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let speechQueueTimers: number[] = [];
let speechSessionId = 0;

const VOICE_PREF_KEY = 'alfamundo_preferred_voice_uri';
const MAX_CLIENT_AUDIO_CACHE = 80;

// Bounded client-side LRU cache of synthesized neural TTS Blob URLs (eliminates repeated requests & latency)
const clientTtsCache = new Map<string, string>();

export interface NeuralTtsStatus {
  checked: boolean;
  neuralAvailable: boolean;
  provider: string;
}

let neuralTtsStatus: NeuralTtsStatus = {
  checked: false,
  neuralAvailable: false,
  provider: 'browser_fallback',
};
let neuralStatusPromise: Promise<NeuralTtsStatus> | null = null;

// Natural accented pronunciation for isolated Brazilian Portuguese syllables
// Prevents TTS engines from spelling acronyms (e.g. "SA" -> "S.A.") or reading state codes ("PA" -> "Pará", "MA" -> "Maranhão", "BA" -> "Bahia")
const SYLLABLE_PRONUNCIATION: Record<string, string> = {
  A: 'á',
  E: 'ê',
  I: 'i',
  O: 'ô',
  U: 'u',
  OI: 'oi',
  AI: 'ai',
  AU: 'au',
  EU: 'eu',
  UI: 'ui',
  EI: 'ei',
  OU: 'ou',
  SA: 'sá',
  SE: 'sé',
  SI: 'si',
  SO: 'só',
  SU: 'su',
  PA: 'pá',
  PE: 'pé',
  PI: 'pi',
  PO: 'pô',
  PU: 'pu',
  MA: 'má',
  ME: 'mé',
  MI: 'mi',
  MO: 'mó',
  MU: 'mu',
  BA: 'bá',
  BE: 'bé',
  BI: 'bi',
  BO: 'bó',
  BU: 'bu',
  CA: 'cá',
  CE: 'cé',
  CI: 'ci',
  CO: 'có',
  CU: 'cu',
  LA: 'lá',
  LE: 'lé',
  LI: 'li',
  LO: 'lô',
  LU: 'lu',
  TA: 'tá',
  TE: 'té',
  TI: 'ti',
  TO: 'tô',
  TU: 'tu',
  DA: 'dá',
  DE: 'dé',
  DI: 'di',
  DO: 'dô',
  DU: 'du',
  FA: 'fá',
  FE: 'fé',
  FI: 'fi',
  FO: 'fó',
  FU: 'fu',
  VA: 'vá',
  VE: 'vé',
  VI: 'vi',
  VO: 'vó',
  VU: 'vu',
  GA: 'gá',
  GE: 'gê',
  GI: 'gi',
  GO: 'gó',
  GU: 'gu',
  NA: 'ná',
  NE: 'né',
  NI: 'ni',
  NO: 'nó',
  NU: 'nu',
  RA: 'rá',
  RE: 'ré',
  RI: 'ri',
  RO: 'ró',
  RU: 'ru',
  ZA: 'zá',
  ZE: 'zé',
  ZI: 'zi',
  ZO: 'zó',
  ZU: 'zu',
  JA: 'já',
  JE: 'jé',
  JI: 'ji',
  JO: 'jó',
  JU: 'ju',
  CHA: 'chá',
  CHE: 'chê',
  CHI: 'chi',
  CHO: 'chô',
  CHU: 'chu',
  LHA: 'lhá',
  LHE: 'lhê',
  LHI: 'lhi',
  LHO: 'lhô',
  LHU: 'lhu',
  NHA: 'nhá',
  NHE: 'nhê',
  NHI: 'nhi',
  NHO: 'nhô',
  NHU: 'nhu',
  PRA: 'prá',
  PRE: 'pré',
  PRI: 'pri',
  PRO: 'pró',
  BRA: 'brá',
  BRE: 'bré',
  FLA: 'flá',
  FLO: 'fló',
  SOL: 'sol',
  MAR: 'mar',
  FLOR: 'flor',
};

function scoreVoiceQuality(voice: SpeechSynthesisVoice): number {
  const lang = voice.lang.toLowerCase().replace('_', '-');
  const name = voice.name.toLowerCase();

  let score = 0;

  if (lang === 'pt-br') score += 100;
  else if (lang.startsWith('pt')) score += 45;
  else return -1000;

  // Strongly prefer neural / natural / enhanced / cloud voices
  if (/natural|neural|online|chirp/i.test(name)) score += 95;
  if (/premium|enhanced|aprimorad/i.test(name)) score += 75;
  if (/google.*portugu/i.test(name) || /pt-br-x-/i.test(name)) score += 75;

  // Warm female Brazilian voices ideal for "Professora Virtual"
  if (/francisca|thalita|giovanna|leila|brenda|elza|manuela|yara/i.test(name)) score += 55;
  if (/luciana|fernanda|camila|vit[oó]ria|maria/i.test(name)) score += 45;
  if (/ant[oô]nio|daniel|ricardo|felipe|humberto|val[eé]rio/i.test(name)) score += 25;

  // Prefer network voices when labeled remote (often neural on Chrome/Edge/Android)
  if (!voice.localService) score += 20;

  // Heavily penalize robotic legacy engines
  if (/espeak|festival|eloquence|compact|mbrola|speech-dispatcher/i.test(name)) score -= 140;

  return score;
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    refreshVoices();
  });
}

export function getNeuralTtsStatus(): NeuralTtsStatus {
  return neuralTtsStatus;
}

export async function checkNeuralTtsStatus(): Promise<NeuralTtsStatus> {
  if (neuralTtsStatus.checked) return neuralTtsStatus;
  if (neuralStatusPromise) return neuralStatusPromise;

  neuralStatusPromise = (async () => {
    try {
      const res = await fetch('/api/tts/status', { method: 'GET' });
      if (res.ok) {
        const data = (await res.json()) as { neuralAvailable?: boolean; provider?: string };
        neuralTtsStatus = {
          checked: true,
          neuralAvailable: Boolean(data.neuralAvailable),
          provider: typeof data.provider === 'string' ? data.provider : 'browser_fallback',
        };
        return neuralTtsStatus;
      }
    } catch {
      // Network/offline fallback to browser Web Speech API
    }
    neuralTtsStatus = {
      checked: true,
      neuralAvailable: false,
      provider: 'browser_fallback',
    };
    return neuralTtsStatus;
  })();

  return neuralStatusPromise;
}

function getClientCachedAudio(key: string): string | null {
  const url = clientTtsCache.get(key);
  if (!url) return null;
  clientTtsCache.delete(key);
  clientTtsCache.set(key, url);
  return url;
}

function setClientCachedAudio(key: string, objectUrl: string): void {
  if (clientTtsCache.has(key)) {
    const prev = clientTtsCache.get(key);
    if (prev && prev !== objectUrl) URL.revokeObjectURL(prev);
    clientTtsCache.delete(key);
  }
  while (clientTtsCache.size >= MAX_CLIENT_AUDIO_CACHE) {
    const oldestKey = clientTtsCache.keys().next().value;
    if (!oldestKey) break;
    const oldestUrl = clientTtsCache.get(oldestKey);
    if (oldestUrl) URL.revokeObjectURL(oldestUrl);
    clientTtsCache.delete(oldestKey);
  }
  clientTtsCache.set(key, objectUrl);
}

export interface PortugueseVoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
  isRecommended: boolean;
}

export function getAvailablePortugueseVoices(): PortugueseVoiceOption[] {
  const voices = refreshVoices();
  const ptVoices = voices
    .filter((v) => v.lang.toLowerCase().startsWith('pt'))
    .sort((a, b) => scoreVoiceQuality(b) - scoreVoiceQuality(a));

  return ptVoices.map((v, idx) => ({
    voiceURI: v.voiceURI,
    name: v.name.replace(/^Microsoft\s+/i, '').replace(/\s*-\s*Portuguese \(Brazil\)/i, ''),
    lang: v.lang,
    isRecommended: idx === 0,
  }));
}

export function getSelectedVoiceURI(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(VOICE_PREF_KEY) || '';
  } catch {
    return '';
  }
}

export function setSelectedVoiceURI(voiceURI: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (!voiceURI) {
      window.localStorage.removeItem(VOICE_PREF_KEY);
    } else {
      window.localStorage.setItem(VOICE_PREF_KEY, voiceURI);
    }
  } catch {
    // Ignore storage restriction
  }
}

function pickBestPortugueseVoice(): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  if (!voices.length) return null;

  const preferredUri = getSelectedVoiceURI();
  if (preferredUri) {
    const exact = voices.find((v) => v.voiceURI === preferredUri);
    if (exact) return exact;
  }

  const ranked = voices
    .filter((v) => v.lang.toLowerCase().startsWith('pt'))
    .sort((a, b) => scoreVoiceQuality(b) - scoreVoiceQuality(a));

  return ranked[0] || null;
}

export function normalizeForNaturalSpeech(rawText: string): string {
  const trimmed = rawText.trim();
  if (!trimmed) return '';

  // Single syllable or short uppercase token (e.g. tapping tile "SA", "PA", "BO")
  const upperSingle = trimmed.toUpperCase();
  if (SYLLABLE_PRONUNCIATION[upperSingle]) {
    return SYLLABLE_PRONUNCIATION[upperSingle];
  }

  let text = trimmed;

  // Replace written phonetic stretches that TTS engines try to spell out letter-by-letter
  text = text
    .replace(/\b[Ff]{3,}\b/g, 'som de f')
    .replace(/\b[Vv]{3,}\b/g, 'som de v')
    .replace(/\b[Ss]{3,}\b/g, 'som de s')
    .replace(/\b[Zz]{3,}\b/g, 'som de z')
    .replace(/\b[Mm]{3,}\b/g, 'som de m')
    .replace(/\b[Ll]{3,}\b/g, 'som de l')
    .replace(/\b[Cc]h{3,}\b/g, 'som de x')
    .replace(/\b[Pp]r{3,}\b/g, 'som de pr')
    .replace(/\b[Áá]{2,}\b/g, 'á')
    .replace(/\b[Êê]{2,}\b/g, 'ê')
    .replace(/\b[Ii]{2,}\b/g, 'i')
    .replace(/\b[Ôô]{2,}\b/g, 'ô')
    .replace(/\b[Uu]{2,}\b/g, 'u')
    .replace(/•/g, ', ')
    .replace(/\s*➜\s*/g, ' vira ')
    .replace(/\s*=\s*/g, ' faz ')
    .replace(/\s*\+\s*/g, ' com ');

  // Convert standalone ALL-CAPS words/syllables into natural spoken Portuguese
  // so the synthesizer never reads "SAPO" as acronym or "PA" as "Pará"
  text = text.replace(/\b([A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,})\b/g, (match) => {
    if (SYLLABLE_PRONUNCIATION[match]) {
      return SYLLABLE_PRONUNCIATION[match];
    }
    return match.toLowerCase();
  });

  // Clean extra punctuation for smoother rhythm
  text = text.replace(/\.\.\./g, ', ').replace(/\s{2,}/g, ' ').trim();

  return text;
}

function splitIntoNaturalSentences(text: string): string[] {
  const parts = text
    .split(/(?<=[.!?])\s+/)
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [text];
}

function clearPendingTimers(): void {
  speechQueueTimers.forEach((id) => window.clearTimeout(id));
  speechQueueTimers = [];
}

export function stopSpeaking(): void {
  speechSessionId += 1;
  clearPendingTimers();
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function playAudioUrl(
  url: string,
  sessionId: number,
  playbackRate: number,
  onEnd: (() => void) | undefined,
  onFailure: () => void
): void {
  try {
    const audio = new Audio(url);
    audio.playbackRate = playbackRate;
    currentAudio = audio;
    audio.onended = () => {
      if (speechSessionId !== sessionId) return;
      currentAudio = null;
      onEnd?.();
    };
    audio.onerror = () => {
      if (speechSessionId !== sessionId) return;
      currentAudio = null;
      onFailure();
    };
    void audio.play().catch(() => {
      if (speechSessionId !== sessionId) return;
      currentAudio = null;
      onFailure();
    });
  } catch {
    onFailure();
  }
}

async function speakViaNeuralOrFallback(
  rawText: string,
  sessionId: number,
  slow?: boolean,
  onEnd?: () => void
): Promise<void> {
  const normalized = normalizeForNaturalSpeech(rawText);
  if (!normalized) {
    onEnd?.();
    return;
  }

  // If the user explicitly picked a specific local browser voice, honor it directly
  if (getSelectedVoiceURI()) {
    speakFluidBrowserTts(normalized, sessionId, slow, onEnd);
    return;
  }

  const status = await checkNeuralTtsStatus();
  if (speechSessionId !== sessionId) return;

  if (!status.neuralAvailable) {
    speakFluidBrowserTts(normalized, sessionId, slow, onEnd);
    return;
  }

  const cacheKey = `${slow ? 'slow' : 'normal'}:${normalized}`;
  const cachedUrl = getClientCachedAudio(cacheKey);
  if (cachedUrl) {
    playAudioUrl(cachedUrl, sessionId, 1, onEnd, () => {
      speakFluidBrowserTts(normalized, sessionId, slow, onEnd);
    });
    return;
  }

  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: normalized, slow: Boolean(slow) }),
    });
    if (speechSessionId !== sessionId) return;

    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.startsWith('audio/')) {
      const blob = await res.blob();
      if (speechSessionId !== sessionId) return;
      const objectUrl = URL.createObjectURL(blob);
      setClientCachedAudio(cacheKey, objectUrl);
      playAudioUrl(objectUrl, sessionId, 1, onEnd, () => {
        speakFluidBrowserTts(normalized, sessionId, slow, onEnd);
      });
      return;
    }
  } catch {
    // Fall through smoothly to natural browser speech
  }

  if (speechSessionId !== sessionId) return;
  speakFluidBrowserTts(normalized, sessionId, slow, onEnd);
}

/**
 * Reprodução centralizada de áudio pedagógico (Etapa 2):
 * 1) Áudio gravado pela professora (se existir para promptKey);
 * 2) Voz neural natural pt-BR via /api/tts com cache (Google Neural2/Chirp, OpenAI ou ElevenLabs);
 * 3) Fallback inteligente com a voz pt-BR mais natural disponível no navegador (rate ~0.92).
 */
export function speakAsTeacher(
  text: string,
  options?: {
    slow?: boolean;
    promptKey?: string;
    voiceClips?: Record<string, VoiceClip>;
    onEnd?: () => void;
  }
): void {
  if (typeof window === 'undefined') return;
  stopSpeaking();
  const activeSession = speechSessionId;

  // Priority 1: Teacher's own recorded audio
  const clip =
    options?.promptKey && options.voiceClips ? options.voiceClips[options.promptKey] : undefined;
  if (clip?.audioDataUrl) {
    playAudioUrl(
      clip.audioDataUrl,
      activeSession,
      options?.slow ? 0.88 : 1,
      options?.onEnd,
      () => {
        void speakViaNeuralOrFallback(text, activeSession, options?.slow, options?.onEnd);
      }
    );
    return;
  }

  // Priority 2 & 3: Neural API TTS with cache -> Smart browser pt-BR fallback
  void speakViaNeuralOrFallback(text, activeSession, options?.slow, options?.onEnd);
}

function speakFluidBrowserTts(
  normalizedText: string,
  sessionId: number,
  slow?: boolean,
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }

  if (!normalizedText) {
    onEnd?.();
    return;
  }

  const sentences = splitIntoNaturalSentences(normalizedText);
  const voice = pickBestPortugueseVoice();

  const speakSentenceAt = (idx: number) => {
    if (speechSessionId !== sessionId) return;
    if (idx >= sentences.length) {
      onEnd?.();
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(sentences[idx]);
      utterance.lang = voice?.lang || 'pt-BR';
      // Child-friendly clear rhythm (rate ~0.92 normal, ~0.78 slow) & natural warm pitch
      utterance.pitch = 1.02;
      utterance.volume = 1.0;
      utterance.rate = slow ? 0.78 : 0.92;
      if (voice) utterance.voice = voice;

      utterance.onend = () => {
        if (speechSessionId !== sessionId) return;
        if (idx + 1 < sentences.length) {
          const timerId = window.setTimeout(() => speakSentenceAt(idx + 1), 160);
          speechQueueTimers.push(timerId);
        } else {
          onEnd?.();
        }
      };

      utterance.onerror = () => {
        if (speechSessionId !== sessionId) return;
        onEnd?.();
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      onEnd?.();
    }
  };

  // Slight micro-delay after cancel() prevents Chrome/Android speech clipping
  const startTimer = window.setTimeout(() => speakSentenceAt(0), 40);
  speechQueueTimers.push(startTimer);
}

export function playFriendlyClick(): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.06);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
    window.setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 200);
  } catch {
    // Ignore audio restrictions
  }
}

export function playGentleSound(kind: 'success' | 'try_again' | 'celebrate'): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes =
      kind === 'celebrate'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : kind === 'success'
          ? [523.25, 659.25, 783.99]
          : [349.23, 329.63];

    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + index * 0.095);
      gain.gain.setValueAtTime(0.0001, now + index * 0.095);
      gain.gain.exponentialRampToValueAtTime(0.11, now + index * 0.095 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.095 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + index * 0.095);
      osc.stop(now + index * 0.095 + 0.26);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 1000);
  } catch {
    // Ignore audio context restrictions
  }
}
