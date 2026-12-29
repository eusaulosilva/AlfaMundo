import { describe, expect, test } from 'bun:test';
import '../../data/trails';
import {
  getCoursePlanForGrade,
  getDiagnosticDecksForGrade,
  getFluencyBanksForGrade,
  getPhonicsCardsForGrade,
  getReadingNotebookDaysForGrade,
  getTracingItemsForGrade,
  MULTI_YEAR_COURSE_PLANS,
  MULTI_YEAR_FLUENCY_BANKS,
} from '../../data/multiYearActivities';
import { CATALOGO_BNCC_MAP } from '../../data/pedagogicalCatalog';
import { READING_BANKS_SEED } from '../../data/readingBanksSeed';
import { buildDailyMiniChallenge } from '../../components/DailyChallengeModal';
import {
  getAllRegisteredMissions,
  getMissionsForGrade,
  getMissionsForPhase,
  validateMissionAgainstCatalog,
} from '../missionEngine';
import { getRecompositionCandidateMissions } from '../recompositionEngine';
import type { GradeYear } from '../../types/alfamundo';

describe('Expansão Completa Multi-Ano — 124 Missões & Todos os Outros Modos (1º ao 5º Ano)', () => {
  test('registra 124 missões oficiais (24 no 1º ano e 25 por ano do 2º ao 5º) com 2+ missões em cada uma das 60 fases e 0 erros', () => {
    const all = getAllRegisteredMissions();
    expect(all.length).toBe(124);
    expect(getMissionsForGrade(1).length).toBe(24);
    expect(getMissionsForGrade(2).length).toBe(25);
    expect(getMissionsForGrade(3).length).toBe(25);
    expect(getMissionsForGrade(4).length).toBe(25);
    expect(getMissionsForGrade(5).length).toBe(25);

    const seenCodes = new Set<string>();
    for (const m of all) {
      expect(validateMissionAgainstCatalog(m)).toEqual([]);
      expect(seenCodes.has(m.missionCode)).toBe(false);
      seenCodes.add(m.missionCode);
    }

    for (const g of [1, 2, 3, 4, 5] as GradeYear[]) {
      for (let phase = 1; phase <= 12; phase += 1) {
        expect(getMissionsForPhase(g, phase).length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  test('habilita candidatas de recomposição do 1º ano para estudantes do 2º ano', () => {
    const candidatesGrade2 = getRecompositionCandidateMissions(2);
    expect(candidatesGrade2.length).toBe(24);
    expect(candidatesGrade2.every((m) => m.gradeYear === 1)).toBe(true);
  });

  test('fornece atividades completas em todos os outros modos (Caderno, Sons/Ortografia, Fluência, Ditado, Caligrafia e Desafio Diário) do 1º ao 5º ano', () => {
    for (const g of [1, 2, 3, 4, 5] as GradeYear[]) {
      const notebooks = getReadingNotebookDaysForGrade(g);
      expect(notebooks.length).toBe(4);
      for (const day of notebooks) {
        expect(day.words.length).toBe(10);
      }

      const plan = getCoursePlanForGrade(g);
      expect(plan.length).toBe(4);

      const cards = getPhonicsCardsForGrade(g);
      expect(cards.length).toBeGreaterThanOrEqual(g === 1 ? 20 : 24);

      const fluencyBanks = getFluencyBanksForGrade(g, READING_BANKS_SEED);
      expect(fluencyBanks.length).toBeGreaterThanOrEqual(4);

      const decks = getDiagnosticDecksForGrade(g);
      expect(decks.length).toBe(4);
      for (const d of decks) {
        expect(d.words.length).toBe(4);
        expect(d.sentence.text.length).toBeGreaterThan(5);
      }

      const daily = buildDailyMiniChallenge('2026-12-29', 'stu-test', g);
      expect(daily.length).toBe(3);
      for (const q of daily) {
        expect(q.options.includes(q.correctAnswer)).toBe(true);
      }
    }

    for (const g of [2, 3, 4, 5] as Exclude<GradeYear, 1>[]) {
      expect(getTracingItemsForGrade(g).length).toBe(10);
      for (const plan of MULTI_YEAR_COURSE_PLANS[g]) {
        for (const code of plan.bnccCodes) {
          expect(Boolean(CATALOGO_BNCC_MAP[code])).toBe(true);
        }
      }
      for (const bank of MULTI_YEAR_FLUENCY_BANKS[g]) {
        for (const code of bank.bnccCodes) {
          expect(Boolean(CATALOGO_BNCC_MAP[code])).toBe(true);
        }
      }
    }
  });
});
