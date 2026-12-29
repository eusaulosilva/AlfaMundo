import { describe, expect, it } from 'bun:test';
import '../../data/trails/index';
import {
  LETTER_QUESTIONS,
  PHONEME_CARDS,
  PSEUDOWORD_QUESTIONS,
  READING_NOTEBOOK_DAYS,
  SENTENCE_EXERCISES,
  STORY_QUESTIONS,
  SYLLABLE_QUESTIONS,
  WORD_EXERCISES,
} from '../../data/curriculum';
import {
  MULTI_YEAR_NOTEBOOK_DAYS,
  MULTI_YEAR_PHONICS_CARDS,
} from '../../data/multiYearActivities';
import { getBnccSummary, getSaebSummary } from '../../data/pedagogicalCatalog';
import {
  getAllRegisteredMissions,
  isMultipleChoiceOptionCorrect,
  normalizeAnswerForComparison,
} from '../missionEngine';

const stripLetters = (raw: string | string[]) => {
  const txt = Array.isArray(raw) ? raw.join('') : raw;
  return txt
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z]/g, '')
    .toUpperCase();
};

describe('Fase 3 — Revisão Pedagógica, Ortográfica e Proteção de Gabaritos (1º ao 5º Ano)', () => {
  it('isMultipleChoiceOptionCorrect preserva pontuação, maiúsculas e acentos em múltipla escolha', () => {
    const punctOpts = ['!', '?', ',', ';'];
    expect(isMultipleChoiceOptionCorrect('?', '?', punctOpts)).toBe(true);
    expect(isMultipleChoiceOptionCorrect('!', '?', punctOpts)).toBe(false);
    expect(isMultipleChoiceOptionCorrect(',', '?', punctOpts)).toBe(false);

    const capOpts = [
      'Ontem eu li uma história divertida com minha família.',
      'ontem eu li uma história divertida com minha família',
    ];
    expect(
      isMultipleChoiceOptionCorrect(capOpts[0], capOpts[0], capOpts)
    ).toBe(true);
    expect(
      isMultipleChoiceOptionCorrect(capOpts[1], capOpts[0], capOpts)
    ).toBe(false);
  });

  it('garante consistência integral de gabaritos, alternativas, ordenação, ditado e BNCC/SAEB nas 124 missões', () => {
    const missions = getAllRegisteredMissions();
    expect(missions.length).toBe(124);

    for (const mission of missions) {
      expect(mission.bnccCodes.length).toBeGreaterThan(0);
      for (const code of mission.bnccCodes) {
        expect(getBnccSummary(code)).toBeDefined();
      }
      for (const desc of mission.saebDescriptors ?? []) {
        expect(getSaebSummary(desc)).toBeDefined();
      }

      for (const q of mission.questions) {
        expect(q.prompt.trim().length).toBeGreaterThan(0);
        expect(q.feedback.trim().length).toBeGreaterThan(0);

        if (q.kind === 'multipla_escolha') {
          expect(q.options && q.options.length >= 2).toBe(true);
          const trimmedOpts = (q.options || []).map((o) => o.trim());
          expect(new Set(trimmedOpts).size).toBe(trimmedOpts.length);
          const matches = trimmedOpts.filter((o) =>
            isMultipleChoiceOptionCorrect(o, q.expectedAnswer || '', trimmedOpts)
          );
          expect(matches).toHaveLength(1);
        }

        if (q.kind === 'ordenacao') {
          expect(q.orderTokens && q.orderTokens.length >= 2).toBe(true);
          const expLetters = stripLetters(q.expectedAnswer || '').split('').sort().join('');
          const tokLetters = stripLetters((q.orderTokens || []).join('')).split('').sort().join('');
          expect(tokLetters).toBe(expLetters);
        }

        if (q.kind === 'ditado') {
          expect((q.expectedAnswer || '').trim().length).toBeGreaterThan(0);
          if (q.options && q.options.length > 0) {
            const normExpected = normalizeAnswerForComparison(q.expectedAnswer || '');
            const normOpts = q.options.map((o) => normalizeAnswerForComparison(o));
            expect(normOpts).toContain(normExpected);
          }
        }

        if (q.kind === 'fluencia_leitura') {
          expect((q.readingPassage || '').trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('garante consistência dos gabaritos do 1º ano (letras, sílabas, palavras, frases, histórias e pseudopalavras)', () => {
    for (const q of [...LETTER_QUESTIONS, ...SYLLABLE_QUESTIONS, ...PSEUDOWORD_QUESTIONS]) {
      expect(q.options).toContain(q.correctAnswer);
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.options.length).toBeGreaterThanOrEqual(2);
    }

    for (const q of WORD_EXERCISES) {
      if (q.kind === 'choice') {
        expect(q.options).toContain(q.correctAnswer);
        expect(new Set(q.options).size).toBe(q.options.length);
      } else {
        expect(stripLetters(q.syllables)).toBe(stripLetters(q.word));
      }
    }

    for (const q of SENTENCE_EXERCISES) {
      expect(q.words.length).toBeGreaterThanOrEqual(2);
      for (const w of q.words) {
        expect(w.trim().length).toBeGreaterThan(0);
      }
    }

    for (const q of STORY_QUESTIONS) {
      expect(q.options).toContain(q.correctAnswer);
      expect(new Set(q.options).size).toBe(q.options.length);
    }
  });

  it('valida correspondência entre palavras e separação silábica no Caderno de Leitura e Cartões Fônicos (1º ao 5º ano)', () => {
    for (const d of READING_NOTEBOOK_DAYS) {
      for (const w of d.words) {
        expect(stripLetters(w.syllables)).toBe(stripLetters(w.word));
      }
    }

    for (const g of [2, 3, 4, 5] as const) {
      for (const p of MULTI_YEAR_PHONICS_CARDS[g]) {
        expect(stripLetters(p.exampleSyllables)).toBe(stripLetters(p.exampleWord));
      }
      for (const d of MULTI_YEAR_NOTEBOOK_DAYS[g]) {
        for (const w of d.words) {
          expect(stripLetters(w.syllables)).toBe(stripLetters(w.word));
        }
      }
    }

    expect(PHONEME_CARDS.length).toBeGreaterThanOrEqual(20);
    for (const card of PHONEME_CARDS) {
      expect(card.grapheme.trim().length).toBeGreaterThan(0);
      expect(card.exampleWord.trim().length).toBeGreaterThan(0);
      expect(card.soundCue.trim().length).toBeGreaterThan(0);
    }
  });
});
