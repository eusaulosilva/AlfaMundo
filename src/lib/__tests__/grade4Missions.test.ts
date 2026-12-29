import { describe, expect, it } from 'bun:test';
import { getGradeTrail } from '../../data/pedagogicalCatalog';
import { GRADE_4_MISSIONS } from '../../data/trails/grade4Missions';
import '../../data/trails';
import {
  findMissionByCode,
  getMissionsForGrade,
  getMissionsForPhase,
  validateMissionAgainstCatalog,
} from '../missionEngine';

describe('Etapa 5 — Trilha do 4º Ano (Exploradores do conhecimento)', () => {
  it('valida 100% das missões do 4º ano contra o catálogo oficial BNCC sem erros', () => {
    expect(GRADE_4_MISSIONS.length).toBeGreaterThanOrEqual(12);
    const seenCodes = new Set<string>();

    for (const mission of GRADE_4_MISSIONS) {
      expect(mission.gradeYear).toBe(4);
      expect(seenCodes.has(mission.missionCode)).toBe(false);
      seenCodes.add(mission.missionCode);

      const errors = validateMissionAgainstCatalog(mission);
      expect(errors).toEqual([]);
    }
  });

  it('cobre todas as 12 fases oficiais do 4º ano e todos os 4 bimestres', () => {
    const trail = getGradeTrail(4);
    const coveredPhases = new Set(GRADE_4_MISSIONS.map((m) => m.phaseNumber));
    const coveredBimesters = new Set(GRADE_4_MISSIONS.map((m) => m.bimester));

    for (const fase of trail.fases) {
      expect(coveredPhases.has(fase.numero)).toBe(true);
      expect(getMissionsForPhase(4, fase.numero).length).toBeGreaterThanOrEqual(1);
    }
    expect(coveredBimesters.size).toBe(4);
  });

  it('contempla os 6 tipos de atividade pedagógica (sondagem, fluência, ditado, jogo, compreensão e produção)', () => {
    const types = new Set(GRADE_4_MISSIONS.map((m) => m.activityType));
    expect(types.has('jogo_interativo')).toBe(true);
    expect(types.has('ditado_magico')).toBe(true);
    expect(types.has('compreensao_texto')).toBe(true);
    expect(types.has('producao_revisao')).toBe(true);
    expect(types.has('fluencia_multifatorial')).toBe(true);
    expect(types.has('sondagem_formativa')).toBe(true);
  });

  it('registra todas as missões do 4º ano no motor comum para consulta por código único', () => {
    expect(getMissionsForGrade(4).length).toBe(GRADE_4_MISSIONS.length);
    expect(findMissionByCode('AM-4-F1-M01')?.activityType).toBe('sondagem_formativa');
    expect(findMissionByCode('AM-4-F2-M01')?.activityType).toBe('fluencia_multifatorial');
    expect(findMissionByCode('AM-4-F12-M01')?.activityType).toBe('producao_revisao');
  });
});
