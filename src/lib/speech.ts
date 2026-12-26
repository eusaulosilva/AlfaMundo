import type { VoiceClip } from '../types/alfamundo';

let currentAudio: HTMLAudioElement | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let speechQueueTimers: number[] = [];
let speechSessionId = 0;

const VOICE_PREF_KEY = 'alfamundo_preferred_voice_uri';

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
  NHA: 'nhá',
  NHE: 'nhê',
  NHI: 'nhi',
  NHO: 'nhô',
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
  if (/natural|neural|online/i.test(name)) score += 90;
  if (/premium|enhanced|aprimorad/i.test(name)) score += 75;
  if (/google.*portugu/i.test(name) || /pt-br-x-/i.test(name)) score += 70;

  // Warm female Brazilian voices ideal for "Professora Virtual"
  if (/francisca|thalita|giovanna|leila|brenda|elza|manuela|yara/i.test(name)) score += 55;
  if (/luciana|fernanda|camila|vit[oó]ria|maria/i.test(name)) score += 45;
  if (/ant[oô]nio|daniel|ricardo|felipe|humberto|val[eé]rio/i.test(name)) score += 25;

  // Prefer network voices when labeled remote (often neural on Chrome/Edge/Android)
  if (!voice.localService) score += 20;

  // Heavily penalize robotic legacy engines
  if (/espeak|festival|eloquence|compact|mbrola|speech-dispatcher/i.test(name)) score -= 120;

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

  const clip =
    options?.promptKey && options.voiceClips ? options.voiceClips[options.promptKey] : undefined;
  if (clip?.audioDataUrl) {
    try {
      const audio = new Audio(clip.audioDataUrl);
      audio.playbackRate = options?.slow ? 0.88 : 1;
      currentAudio = audio;
      audio.onended = () => {
        if (speechSessionId !== activeSession) return;
        currentAudio = null;
        options?.onEnd?.();
      };
      audio.onerror = () => {
        if (speechSessionId !== activeSession) return;
        currentAudio = null;
        speakFluidTts(text, activeSession, options?.slow, options?.onEnd);
      };
      void audio.play().catch(() => {
        if (speechSessionId !== activeSession) return;
        currentAudio = null;
        speakFluidTts(text, activeSession, options?.slow, options?.onEnd);
      });
      return;
    } catch {
      // Fallback to browser TTS
    }
  }

  speakFluidTts(text, activeSession, options?.slow, options?.onEnd);
}

function speakFluidTts(
  rawText: string,
  sessionId: number,
  slow?: boolean,
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }

  const normalized = normalizeForNaturalSpeech(rawText);
  if (!normalized) {
    onEnd?.();
    return;
  }

  const sentences = splitIntoNaturalSentences(normalized);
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
      // Natural pitch (1.0) avoids metallic/synthetic artifacts
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      utterance.rate = slow ? 0.84 : 0.97;
      if (voice) utterance.voice = voice;

      utterance.onend = () => {
        if (speechSessionId !== sessionId) return;
        if (idx + 1 < sentences.length) {
          const timerId = window.setTimeout(() => speakSentenceAt(idx + 1), 170);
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
        ? [523.25, 659.25, 783.99, 1046.5]
        : kind === 'success'
          ? [523.25, 659.25, 783.99]
          : [349.23, 329.63];

    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + index * 0.1);
      gain.gain.setValueAtTime(0.0001, now + index * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.1, now + index * 0.1 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.1 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + index * 0.1);
      osc.stop(now + index * 0.1 + 0.26);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 900);
  } catch {
    // Ignore audio context restrictions
  }
}
