import { useEffect, useState } from 'react';
import { OFFLINE_TTS_COUNT, OFFLINE_TTS_IDS, OFFLINE_TTS_VOICE } from '../data/offlineTtsIndex';
import type { VoiceClip } from '../types/alfamundo';
import { computeOfflineAudioId } from './offlineAudioHash';

// Reusable single HTMLAudioElement unlocked synchronously on user gesture for iOS Safari / Android Chrome
let sharedAudioEl: HTMLAudioElement | null = null;
let sharedAudioCtx: AudioContext | null = null;
let audioUnlocked = false;
let activeAbortController: AbortController | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let speechQueueTimers: number[] = [];
let speechSessionId = 0;

const VOICE_PREF_KEY = 'alfamundo_preferred_voice_uri';
const MAX_CLIENT_AUDIO_CACHE = 100;
const CLIENT_TTS_TIMEOUT_MS = 7000;

// Bounded client-side LRU cache of synthesized neural TTS Blob URLs (keyed by normalized text + speed)
const clientTtsCache = new Map<string, string>();

export interface NeuralTtsStatus {
  checked: boolean;
  neuralAvailable: boolean;
  provider: string;
  voice?: string;
  cachedItems?: number;
  cacheHits?: number;
  cacheMisses?: number;
  lastError?: string | null;
}

export type SpeechPlaybackPhase = 'idle' | 'loading' | 'speaking';

export interface SpeechRuntimeState {
  phase: SpeechPlaybackPhase;
  source: 'none' | 'teacher_clip' | 'offline_neural' | 'neural_api' | 'browser_tts';
  activePromptKey: string | null;
}

let speechRuntimeState: SpeechRuntimeState = {
  phase: 'idle',
  source: 'none',
  activePromptKey: null,
};
const speechListeners = new Set<(state: SpeechRuntimeState) => void>();

function emitSpeechState(next: SpeechRuntimeState): void {
  speechRuntimeState = next;
  speechListeners.forEach((fn) => fn(next));
}

export function getSpeechState(): SpeechRuntimeState {
  return speechRuntimeState;
}

export function subscribeSpeechState(listener: (state: SpeechRuntimeState) => void): () => void {
  speechListeners.add(listener);
  listener(speechRuntimeState);
  return () => {
    speechListeners.delete(listener);
  };
}

export function useSpeechState(): SpeechRuntimeState {
  const [state, setState] = useState<SpeechRuntimeState>(speechRuntimeState);
  useEffect(() => subscribeSpeechState(setState), []);
  return state;
}

let neuralTtsStatus: NeuralTtsStatus = {
  checked: false,
  neuralAvailable: OFFLINE_TTS_COUNT > 0,
  provider: OFFLINE_TTS_COUNT > 0 ? 'offline_chirp3_hd' : 'browser_fallback',
  voice:
    OFFLINE_TTS_COUNT > 0
      ? `${OFFLINE_TTS_VOICE} (${OFFLINE_TTS_COUNT} áudios offline)`
      : 'pt-BR (navegador)',
  cachedItems: OFFLINE_TTS_COUNT,
};
let neuralStatusPromise: Promise<NeuralTtsStatus> | null = null;

// Natural accented pronunciation for isolated Brazilian Portuguese syllables & short uppercase tokens
// Prevents TTS engines from spelling acronyms ("SA" -> "S.A.") or reading state codes ("PA" -> "Pará", "BA" -> "Bahia")
export const SYLLABLE_PRONUNCIATION: Record<string, string> = {
  A: 'á',
  E: 'é',
  I: 'i',
  O: 'ó',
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
  RÃ: 'rã',
  PÃO: 'pão',
  MÃE: 'mãe',
  PÉ: 'pé',
  BOI: 'boi',
  CÃO: 'cão',
  CHÁ: 'chá',
  NÓ: 'nó',
  LUZ: 'luz',
  MEL: 'mel',
};

function scoreVoiceQuality(voice: SpeechSynthesisVoice): number {
  const lang = voice.lang.toLowerCase().replace('_', '-');
  const name = voice.name.toLowerCase();

  let score = 0;

  if (lang === 'pt-br') score += 110;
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

/**
 * Waits briefly (up to ~350ms) for async browser `voiceschanged` if voices are still empty on initial load,
 * ensuring we select a real pt-BR natural voice instead of a robotic default or English voice.
 */
function ensureVoicesLoaded(timeoutMs = 350): Promise<SpeechSynthesisVoice[]> {
  const existing = refreshVoices();
  if (existing.length > 0 || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return Promise.resolve(existing);
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', onVoicesChanged);
      resolve(refreshVoices());
    };
    const onVoicesChanged = () => finish();
    window.speechSynthesis.addEventListener?.('voiceschanged', onVoicesChanged);
    window.setTimeout(finish, timeoutMs);
  });
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    refreshVoices();
  });
}

/**
 * Centraliza a inscrição no evento `voiceschanged` do navegador dentro do serviço de áudio,
 * evitando chamadas diretas a `window.speechSynthesis` em componentes e hooks.
 */
export function subscribeBrowserVoicesChanged(listener: () => void): () => void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return () => {};
  }
  window.speechSynthesis.addEventListener?.('voiceschanged', listener);
  return () => {
    window.speechSynthesis.removeEventListener?.('voiceschanged', listener);
  };
}

function getSharedAudioElement(): HTMLAudioElement {
  if (!sharedAudioEl) {
    sharedAudioEl = new Audio();
    sharedAudioEl.preload = 'auto';
  }
  return sharedAudioEl;
}

/**
 * Unlocks Web Audio synchronously inside a user gesture WITHOUT touching `sharedAudioEl.src`,
 * preventing the silent WAV unlock from racing with and aborting real Chirp3-HD MP3 playback.
 */
export function unlockAudioForMobile(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
        sharedAudioCtx = new AudioCtx();
      }
      if (sharedAudioCtx.state === 'suspended') {
        void sharedAudioCtx.resume().catch(() => undefined);
      }
    }
    // Pre-create the shared element cleanly without overwriting its src during active playback
    getSharedAudioElement();
  } catch {
    // Ignore restricted autoplay environments
  }
}

// One-time silent unlock on the very first tap anywhere in the app (uses a separate disposable Audio
// element so it NEVER interferes with `sharedAudioEl` playing real MP3s)
if (typeof window !== 'undefined') {
  const primeAudioOnce = () => {
    if (audioUnlocked) return;
    unlockAudioForMobile();
    try {
      const primer = new Audio(
        'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'
      );
      primer.volume = 0;
      const p = primer.play();
      if (p) {
        void p
          .then(() => {
            primer.pause();
            audioUnlocked = true;
          })
          .catch(() => undefined);
      }
    } catch {
      // Ignore
    }
  };
  window.addEventListener('pointerdown', primeAudioOnce, { once: true, capture: true, passive: true });
  window.addEventListener('touchstart', primeAudioOnce, { once: true, capture: true, passive: true });
}

export function getNeuralTtsStatus(): NeuralTtsStatus {
  return neuralTtsStatus;
}

export async function checkNeuralTtsStatus(forceRefresh = false): Promise<NeuralTtsStatus> {
  if (neuralTtsStatus.checked && !forceRefresh) return neuralTtsStatus;
  if (neuralStatusPromise && !forceRefresh) return neuralStatusPromise;

  neuralStatusPromise = (async () => {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 4000);
      const res = await fetch('/api/tts/status', { method: 'GET', signal: controller.signal });
      window.clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as {
          neuralAvailable?: boolean;
          provider?: string;
          voice?: string;
          cachedItems?: number;
          cacheHits?: number;
          cacheMisses?: number;
          lastError?: string | null;
        };
        const serverNeural = Boolean(data.neuralAvailable);
        if (serverNeural) {
          neuralTtsStatus = {
            checked: true,
            neuralAvailable: true,
            provider: typeof data.provider === 'string' ? data.provider : 'google',
            voice: typeof data.voice === 'string' ? data.voice : undefined,
            cachedItems:
              (typeof data.cachedItems === 'number' ? data.cachedItems : 0) + OFFLINE_TTS_COUNT,
            cacheHits: typeof data.cacheHits === 'number' ? data.cacheHits : 0,
            cacheMisses: typeof data.cacheMisses === 'number' ? data.cacheMisses : 0,
            lastError: data.lastError || null,
          };
          return neuralTtsStatus;
        }
      }
    } catch {
      // Network/offline -> fall back cleanly to offline Chirp3-HD bundle or browser TTS
    }
    neuralTtsStatus =
      OFFLINE_TTS_COUNT > 0
        ? {
            checked: true,
            neuralAvailable: true,
            provider: 'offline_chirp3_hd',
            voice: `${OFFLINE_TTS_VOICE} (${OFFLINE_TTS_COUNT} áudios offline)`,
            cachedItems: OFFLINE_TTS_COUNT,
            cacheHits: OFFLINE_TTS_COUNT,
            cacheMisses: 0,
            lastError: null,
          }
        : {
            checked: true,
            neuralAvailable: false,
            provider: 'browser_fallback',
            voice: 'pt-BR (navegador)',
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

/**
 * Unicode-safe natural pt-BR speech normalizer.
 * Converts ALL-CAPS literacy words (including accented Portuguese words like "RÃ", "MAÇÃ", "PÃO", "SOFÁ", "ÁGUA")
 * into natural lowercase spoken Portuguese while keeping LETRA BASTÃO only on screen.
 */
export function normalizeForNaturalSpeech(rawText: string): string {
  const trimmed = rawText.trim();
  if (!trimmed) return '';

  // Single syllable or short uppercase token (e.g. tapping tile "SA", "PA", "BO", "RÃ")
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
    .replace(/Esquerda\s*➜\s*Direita/gi, 'Esquerda para a Direita')
    .replace(/Direita\s*➜\s*Esquerda/gi, 'Direita para a Esquerda')
    .replace(/Baixo\s*➜\s*Cima/gi, 'Baixo para Cima')
    .replace(/\s*➜\s*/g, ' vira ')
    .replace(/\s*=\s*/g, ' faz ')
    .replace(/\s*\+\s*/g, ' com ');

  // Unicode-aware ALL-CAPS word/syllable replacement (fixes JS ASCII \b failing on accented letters!)
  // Expand 2-letter uppercase tokens via SYLLABLE_PRONUNCIATION inside syllable/phonics drills & answers;
  // in normal sentences, keep Portuguese prepositions ("NO", "NA", "DA", "DE", "DO") naturally lowercase.
  const isSyllableDrill = /em sílabas:|resposta certa:| vira | faz | com | - /i.test(text);
  text = text.replace(/(^|[^\p{L}])([\p{Lu}]{2,})(?=[^\p{L}]|$)/gu, (_, prefix: string, word: string) => {
    if (isSyllableDrill && SYLLABLE_PRONUNCIATION[word]) {
      return `${prefix}${SYLLABLE_PRONUNCIATION[word]}`;
    }
    return `${prefix}${word.toLowerCase()}`;
  });

  // Fix Brazilian Portuguese TTS vowel reduction where isolated "O" sounds like "U" and "E" sounds like "I"
  // in pedagogical letter/vowel references (without affecting normal articles/conjunctions in stories)
  text = text
    .replace(/(^|[^\p{L}])(vogal|letra)\s+[oO](?=[^\p{L}]|$)/giu, '$1$2 ó')
    .replace(/(^|[^\p{L}])(vogal|letra)\s+[eE](?=[^\p{L}]|$)/giu, '$1$2 é')
    .replace(/(^|[^\p{L}])(vogal|letra)\s+[aA](?=[^\p{L}]|$)/giu, '$1$2 á')
    .replace(/(Resposta certa:\s*)O(?=[!?.]|$)/gi, '$1ó')
    .replace(/(Resposta certa:\s*)E(?=[!?.]|$)/gi, '$1é')
    .replace(/(Resposta certa:\s*)A(?=[!?.]|$)/gi, '$1á')
    .replace(/(Resposta certa:\s*)b(?=[!?.]|$)/g, '$1bê')
    .replace(/(Resposta certa:\s*)d(?=[!?.]|$)/g, '$1dê')
    .replace(/(^|[:\s])O(?=\s+(?:de|e\s+termina)\b)/gu, '$1Ó')
    .replace(/(^|[:\s])E(?=\s+(?:de|e\s+termina)\b)/gu, '$1É')
    .replace(/(^|[:\s])A(?=\s+(?:de|e\s+termina)\b)/gu, '$1Á')
    .replace(/(^|\s)(Com|com)\s+[oO](?=\s+forma\b)/gu, '$1$2 a vogal ó,')
    .replace(/(^|\s)(Com|com)\s+[eE](?=\s+forma\b)/gu, '$1$2 a vogal é,')
    .replace(/(^|\s)(Com|com)\s+[aA](?=\s+forma\b)/gu, '$1$2 a vogal á,')
    .replace(/(^|\s)(Com|com)\s+[uU](?=\s+forma\b)/gu, '$1$2 a vogal u,');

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

/**
 * Immediately stops all active speech, audio playback, timers, and aborts any in-flight /api/tts request.
 */
export function stopSpeaking(): void {
  speechSessionId += 1;
  clearPendingTimers();
  if (activeAbortController) {
    activeAbortController.abort();
    activeAbortController = null;
  }
  if (sharedAudioEl) {
    sharedAudioEl.onended = null;
    sharedAudioEl.onerror = null;
    sharedAudioEl.pause();
    try {
      sharedAudioEl.currentTime = 0;
    } catch {
      // Ignore if media not yet seekable
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  emitSpeechState({ phase: 'idle', source: 'none', activePromptKey: null });
}

/**
 * Returns the static offline MP3 path (`/audio/tts/<id>.mp3`) synchronously when the normalized
 * text is present in the pre-generated Chirp3-HD bundle (zero API quota usage, instant playback).
 */
export function getOfflineAudioUrl(rawText: string): string | null {
  const normalized = normalizeForNaturalSpeech(rawText);
  if (!normalized) return null;
  const id = computeOfflineAudioId(normalized);
  if (!OFFLINE_TTS_IDS.has(id)) return null;
  return `/audio/tts/${id}.mp3`;
}

function playAudioUrl(
  url: string,
  sessionId: number,
  playbackRate: number,
  source: 'teacher_clip' | 'offline_neural' | 'neural_api',
  promptKey: string | null,
  onEnd: (() => void) | undefined,
  onFailure: () => void
): void {
  try {
    const audio = getSharedAudioElement();
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audio.src = url;
    audio.volume = 1;
    // Keep natural human vocal timbre across playback speeds on Chrome, Firefox & Safari iOS
    const pitchAudio = audio as HTMLAudioElement & {
      preservesPitch?: boolean;
      webkitPreservesPitch?: boolean;
      mozPreservesPitch?: boolean;
    };
    pitchAudio.preservesPitch = true;
    pitchAudio.webkitPreservesPitch = true;
    pitchAudio.mozPreservesPitch = true;
    audio.playbackRate = playbackRate;

    audio.onended = () => {
      if (speechSessionId !== sessionId) return;
      emitSpeechState({ phase: 'idle', source: 'none', activePromptKey: null });
      onEnd?.();
    };
    audio.onerror = () => {
      if (speechSessionId !== sessionId) return;
      onFailure();
    };

    emitSpeechState({ phase: 'speaking', source, activePromptKey: promptKey });
    const playPromise = audio.play();
    if (playPromise) {
      void playPromise
        .then(() => {
          audioUnlocked = true;
        })
        .catch((err: unknown) => {
          if (speechSessionId !== sessionId) return;
          const errName =
            err && typeof err === 'object' && 'name' in err ? String((err as { name: string }).name) : '';
          // If interrupted by a newer click (AbortError) or browser autoplay gate (NotAllowedError),
          // stay idle instead of falling back to robotic browser speechSynthesis!
          if (errName === 'AbortError' || errName === 'NotAllowedError') {
            emitSpeechState({ phase: 'idle', source: 'none', activePromptKey: null });
            return;
          }
          onFailure();
        });
    }
  } catch {
    onFailure();
  }
}

async function speakViaNeuralOrFallback(
  rawText: string,
  sessionId: number,
  promptKey: string | null,
  slow?: boolean,
  onEnd?: () => void
): Promise<void> {
  const normalized = normalizeForNaturalSpeech(rawText);
  if (!normalized) {
    emitSpeechState({ phase: 'idle', source: 'none', activePromptKey: null });
    onEnd?.();
    return;
  }

  emitSpeechState({ phase: 'loading', source: 'neural_api', activePromptKey: promptKey });

  const status = await checkNeuralTtsStatus();
  if (speechSessionId !== sessionId) return;

  // Offline-only bundle already handled synchronously in Priority 2; avoid unnecessary /api/tts POSTs
  if (!status.neuralAvailable || status.provider === 'offline_chirp3_hd') {
    await speakFluidBrowserTts(normalized, sessionId, promptKey, slow, onEnd);
    return;
  }

  const cacheKey = `${status.provider}:${slow ? 'slow' : 'normal'}:${normalized}`;
  const cachedUrl = getClientCachedAudio(cacheKey);
  if (cachedUrl) {
    playAudioUrl(cachedUrl, sessionId, 1, 'neural_api', promptKey, onEnd, () => {
      void speakFluidBrowserTts(normalized, sessionId, promptKey, slow, onEnd);
    });
    return;
  }

  const controller = new AbortController();
  activeAbortController = controller;
  const timeoutId = window.setTimeout(() => controller.abort(), CLIENT_TTS_TIMEOUT_MS);

  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: normalized, slow: Boolean(slow) }),
      signal: controller.signal,
    });
    window.clearTimeout(timeoutId);
    if (activeAbortController === controller) activeAbortController = null;
    if (speechSessionId !== sessionId) return;

    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.startsWith('audio/')) {
      const blob = await res.blob();
      if (speechSessionId !== sessionId) return;
      const objectUrl = URL.createObjectURL(blob);
      setClientCachedAudio(cacheKey, objectUrl);
      playAudioUrl(objectUrl, sessionId, 1, 'neural_api', promptKey, onEnd, () => {
        void speakFluidBrowserTts(normalized, sessionId, promptKey, slow, onEnd);
      });
      return;
    }
  } catch {
    window.clearTimeout(timeoutId);
    if (activeAbortController === controller) activeAbortController = null;
    // Timeout, abort, offline or 401/429/500 -> fall through cleanly to browser pt-BR TTS
  }

  if (speechSessionId !== sessionId) return;
  await speakFluidBrowserTts(normalized, sessionId, promptKey, slow, onEnd);
}

/**
 * Resolve qual fonte de áudio terá prioridade absoluta na reprodução:
 * 1) Áudio gravado pela professora (`teacher_clip`) — SEMPRE tem prioridade quando gravado;
 * 2) Pacote Neural Humano Offline (`offline_neural` — pt-BR-Chirp3-HD-Aoede em /audio/tts/*.mp3);
 * 3) Fallback dinâmico (`fallback`).
 */
export function resolveSpeechPriority(
  text: string,
  options?: {
    promptKey?: string;
    voiceClips?: Record<string, VoiceClip>;
  }
): { source: 'teacher_clip' | 'offline_neural' | 'fallback'; url: string | null } {
  const clip =
    options?.promptKey && options.voiceClips ? options.voiceClips[options.promptKey] : undefined;
  if (clip?.audioDataUrl) {
    return { source: 'teacher_clip', url: clip.audioDataUrl };
  }
  const offlineUrl = getOfflineAudioUrl(text);
  if (offlineUrl) {
    return { source: 'offline_neural', url: offlineUrl };
  }
  return { source: 'fallback', url: null };
}

/**
 * Reprodução centralizada de áudio pedagógico (Voz Humana & Fluida + 100% Offline):
 * 1) Áudio gravado pela professora (sempre prioridade máxima quando existir);
 * 2) Pacote Neural Humano Offline pré-gerado (pt-BR-Chirp3-HD-Aoede em /audio/tts/*.mp3 — fluido, natural e zero gasto de cota);
 * 3) API neural dinâmica /api/tts (somente para palavras inéditas, se configurada no servidor);
 * 4) Fallback automático Web Speech API pt-BR com espera por voiceschanged e normalização caixa-alta.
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
  unlockAudioForMobile();
  stopSpeaking();
  const activeSession = speechSessionId;
  const key = options?.promptKey || null;

  const resolved = resolveSpeechPriority(text, options);

  // Priority 1: Teacher's own recorded audio (ALWAYS wins when recorded!)
  if (resolved.source === 'teacher_clip' && resolved.url) {
    playAudioUrl(
      resolved.url,
      activeSession,
      options?.slow ? 0.9 : 1,
      'teacher_clip',
      key,
      options?.onEnd,
      () => {
        // If teacher clip fails to decode, seamlessly play human AI offline audio before browser fallback
        const offlineFallback = getOfflineAudioUrl(text);
        if (offlineFallback) {
          playAudioUrl(
            offlineFallback,
            activeSession,
            options?.slow ? 0.88 : 1.05,
            'offline_neural',
            key,
            options?.onEnd,
            () => {
              void speakViaNeuralOrFallback(text, activeSession, key, options?.slow, options?.onEnd);
            }
          );
          return;
        }
        void speakViaNeuralOrFallback(text, activeSession, key, options?.slow, options?.onEnd);
      }
    );
    return;
  }

  // Priority 2: Pre-generated human AI neural pt-BR Chirp3-HD MP3 (synchronous inside mobile tap gesture!)
  // Base MP3s were synthesized at 0.91x -> 1.05x playback (~0.955x effective) sounds super warm, fluid and natural for kids
  if (resolved.source === 'offline_neural' && resolved.url) {
    playAudioUrl(
      resolved.url,
      activeSession,
      options?.slow ? 0.88 : 1.05,
      'offline_neural',
      key,
      options?.onEnd,
      () => {
        void speakViaNeuralOrFallback(text, activeSession, key, options?.slow, options?.onEnd);
      }
    );
    return;
  }

  // Priority 3 & 4: Dynamic Neural API TTS (if configured) -> Smart browser pt-BR fallback
  void speakViaNeuralOrFallback(text, activeSession, key, options?.slow, options?.onEnd);
}

async function speakFluidBrowserTts(
  normalizedText: string,
  sessionId: number,
  promptKey: string | null,
  slow?: boolean,
  onEnd?: () => void
): Promise<void> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    emitSpeechState({ phase: 'idle', source: 'none', activePromptKey: null });
    onEnd?.();
    return;
  }

  if (!normalizedText) {
    emitSpeechState({ phase: 'idle', source: 'none', activePromptKey: null });
    onEnd?.();
    return;
  }

  await ensureVoicesLoaded(350);
  if (speechSessionId !== sessionId) return;

  const sentences = splitIntoNaturalSentences(normalizedText);
  const voice = pickBestPortugueseVoice();

  emitSpeechState({ phase: 'speaking', source: 'browser_tts', activePromptKey: promptKey });

  const speakSentenceAt = (idx: number) => {
    if (speechSessionId !== sessionId) return;
    if (idx >= sentences.length) {
      emitSpeechState({ phase: 'idle', source: 'none', activePromptKey: null });
      onEnd?.();
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(sentences[idx]);
      utterance.lang = voice?.lang || 'pt-BR';
      // Child-friendly clear diction (rate 0.90 normal inside 0.88–0.95, 0.78 slow)
      utterance.pitch = 1.02;
      utterance.volume = 1.0;
      utterance.rate = slow ? 0.78 : 0.9;
      if (voice) utterance.voice = voice;

      utterance.onend = () => {
        if (speechSessionId !== sessionId) return;
        if (idx + 1 < sentences.length) {
          const timerId = window.setTimeout(() => speakSentenceAt(idx + 1), 170);
          speechQueueTimers.push(timerId);
        } else {
          emitSpeechState({ phase: 'idle', source: 'none', activePromptKey: null });
          onEnd?.();
        }
      };

      utterance.onerror = () => {
        if (speechSessionId !== sessionId) return;
        emitSpeechState({ phase: 'idle', source: 'none', activePromptKey: null });
        onEnd?.();
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      emitSpeechState({ phase: 'idle', source: 'none', activePromptKey: null });
      onEnd?.();
    }
  };

  // Slight micro-delay after cancel() prevents Chrome/Android speech clipping
  const startTimer = window.setTimeout(() => speakSentenceAt(0), 40);
  speechQueueTimers.push(startTimer);
}

export function playFriendlyClick(): void {
  if (typeof window === 'undefined') return;
  unlockAudioForMobile();
  const ctx = sharedAudioCtx;
  if (!ctx) return;

  try {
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
  } catch {
    // Ignore audio restrictions
  }
}

export function playGentleSound(kind: 'success' | 'try_again' | 'celebrate'): void {
  if (typeof window === 'undefined') return;
  unlockAudioForMobile();
  const ctx = sharedAudioCtx;
  if (!ctx) return;

  try {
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
  } catch {
    // Ignore audio context restrictions
  }
}
