import { describe, expect, it } from 'bun:test';
import { getGradeTrail } from '../../data/pedagogicalCatalog';
import { GRADE_3_MISSIONS } from '../../data/trails/grade3Missions';
import '../../data/trails';
import {
  findMissionByCode,
  getMissionsForGrade,
  getMissionsForPhase,
  validateMissionAgainstCatalog,
} from '../missionEngine';

describe('Etapa 4 — Trilha do 3º Ano (Aventura da fluência)', () => {
  it('valida 100% das missões do 3º ano contra o catálogo oficial BNCC sem erros', () => {
    expect(GRADE_3_MISSIONS.length).toBeGreaterThanOrEqual(12);
    const seenCodes = new Set<string>();

    for (const mission of GRADE_3_MISSIONS) {
      expect(mission.gradeYear).toBe(3);
      expect(seenCodes.has(mission.missionCode)).toBe(false);
      seenCodes.add(mission.missionCode);

      const errors = validateMissionAgainstCatalog(mission);
      expect(errors).toEqual([]);
    }
  });

  it('cobre todas as 12 fases oficiais do 3º ano e todos os 4 bimestres', () => {
    const trail = getGradeTrail(3);
    const coveredPhases = new Set(GRADE_3_MISSIONS.map((m) => m.phaseNumber));
    const coveredBimesters = new Set(GRADE_3_MISSIONS.map((m) => m.bimester));

    for (const fase of trail.fases) {
      expect(coveredPhases.has(fase.numero)).toBe(true);
      expect(getMissionsForPhase(3, fase.numero).length).toBeGreaterThanOrEqual(1);
    }
    expect(coveredBimesters.size).toBe(4);
  });

  it('contempla os 6 tipos de atividade pedagógica com destaque para fluência multifatorial', () => {
    const types = new Set(GRADE_3_MISSIONS.map((m) => m.activityType));
    expect(types.has('jogo_interativo')).toBe(true);
    expect(types.has('ditado_magico')).toBe(true);
    expect(types.has('compreensao_texto')).toBe(true);
    expect(types.has('producao_revisao')).toBe(true);
    expect(types.has('fluencia_multifatorial')).toBe(true);
    expect(types.has('sondagem_formativa')).toBe(true);
  });

  it('registra todas as missões do 3º ano no motor comum para consulta por código único', () => {
    expect(getMissionsForGrade(3).length).toBe(GRADE_3_MISSIONS.length);
    expect(findMissionByCode('AM-3-F1-M01')?.activityType).toBe('sondagem_formativa');
    expect(findMissionByCode('AM-3-F4-M01')?.activityType).toBe('fluencia_multifatorial');
    expect(findMissionByCode('AM-3-F12-M01')?.activityType).toBe('producao_revisao');
  });
});
