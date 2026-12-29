import { describe, expect, it } from 'bun:test';
import { OFFLINE_TTS_COUNT, OFFLINE_TTS_IDS, OFFLINE_TTS_VOICE } from '../../data/offlineTtsIndex';
import { computeOfflineAudioId } from '../offlineAudioHash';
import { normalizeForNaturalSpeech, SYLLABLE_PRONUNCIATION } from '../speech';

describe('Fase 4 — Centralização do Áudio, Pronúncia Pedagógica e Cobertura MP3 Natural', () => {
  it('converte palavras em caixa alta para síntese natural preservando acentos e cedilha', () => {
    expect(normalizeForNaturalSpeech('BOLA')).toBe('bola');
    expect(normalizeForNaturalSpeech('MAÇÃ')).toBe('maçã');
    expect(normalizeForNaturalSpeech('PÃO')).toBe('pão');
    expect(normalizeForNaturalSpeech('SOFÁ')).toBe('sofá');
    expect(normalizeForNaturalSpeech('ÁGUA')).toBe('água');
    expect(normalizeForNaturalSpeech('CORAÇÃO')).toBe('coração');
  });

  it('diferencia pronúncia pedagógica de letras isoladas, fonemas e sílabas', () => {
    expect(normalizeForNaturalSpeech('vogal O')).toBe('vogal ó');
    expect(normalizeForNaturalSpeech('letra E')).toBe('letra é');
    expect(normalizeForNaturalSpeech('letra A')).toBe('letra á');
    expect(normalizeForNaturalSpeech('Ffff')).toBe('som de f');
    expect(normalizeForNaturalSpeech('Ssss')).toBe('som de s');
    expect(normalizeForNaturalSpeech('Mmmm')).toBe('som de m');
    expect(normalizeForNaturalSpeech('SA')).toBe(SYLLABLE_PRONUNCIATION.SA);
    expect(normalizeForNaturalSpeech('RÃ')).toBe(SYLLABLE_PRONUNCIATION['RÃ']);
  });

  it('mantém manifesto de áudios naturais Chirp 3 HD consistente com hashes determinísticos', () => {
    expect(OFFLINE_TTS_VOICE).toContain('pt-BR-Chirp3-HD');
    expect(OFFLINE_TTS_COUNT).toBe(OFFLINE_TTS_IDS.size);
    expect(OFFLINE_TTS_COUNT).toBeGreaterThanOrEqual(2300);

    const sample = normalizeForNaturalSpeech('BOLA');
    const id1 = computeOfflineAudioId(sample);
    const id2 = computeOfflineAudioId(sample);
    expect(id1).toBe(id2);
    expect(OFFLINE_TTS_IDS.has(id1)).toBe(true);
  });
});
