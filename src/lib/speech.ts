import type { VoiceClip } from '../types/alfamundo';

let currentAudio: HTMLAudioElement | null = null;

function pickPortugueseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang.toLowerCase() === 'pt-br' && /google|luciana|maria|francisca/i.test(v.name)) ||
    voices.find((v) => v.lang.toLowerCase() === 'pt-br') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('pt')) ||
    null
  );
}

export function stopSpeaking(): void {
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

  const clip = options?.promptKey && options.voiceClips ? options.voiceClips[options.promptKey] : undefined;
  if (clip?.audioDataUrl) {
    try {
      const audio = new Audio(clip.audioDataUrl);
      audio.playbackRate = options?.slow ? 0.85 : 1;
      currentAudio = audio;
      audio.onended = () => {
        currentAudio = null;
        options?.onEnd?.();
      };
      audio.onerror = () => {
        currentAudio = null;
        speakWithTts(text, options?.slow, options?.onEnd);
      };
      void audio.play().catch(() => {
        currentAudio = null;
        speakWithTts(text, options?.slow, options?.onEnd);
      });
      return;
    } catch {
      // Fallback to browser TTS
    }
  }

  speakWithTts(text, options?.slow, options?.onEnd);
}

function speakWithTts(text: string, slow?: boolean, onEnd?: () => void): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  try {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = slow ? 0.75 : 0.96;
    utterance.pitch = 1.06;
    const voice = pickPortugueseVoice();
    if (voice) utterance.voice = voice;
    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }
    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}

export function playGentleSound(kind: 'success' | 'try_again' | 'celebrate'): void {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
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
      gain.gain.exponentialRampToValueAtTime(0.11, now + index * 0.1 + 0.02);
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
