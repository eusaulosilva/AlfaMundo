import { describe, expect, it } from 'bun:test';
import { getGradeTrail } from '../../data/pedagogicalCatalog';
import { GRADE_2_MISSIONS } from '../../data/trails/grade2Missions';
import '../../data/trails';
import {
  findMissionByCode,
  getMissionsForGrade,
  getMissionsForPhase,
  validateMissionAgainstCatalog,
} from '../missionEngine';

describe('Etapa 3 — Trilha do 2º Ano (Consolidando a alfabetização)', () => {
  it('valida 100% das missões do 2º ano contra o catálogo oficial BNCC/SAEB sem erros', () => {
    expect(GRADE_2_MISSIONS.length).toBeGreaterThanOrEqual(12);
    const seenCodes = new Set<string>();

    for (const mission of GRADE_2_MISSIONS) {
      expect(mission.gradeYear).toBe(2);
      expect(seenCodes.has(mission.missionCode)).toBe(false);
      seenCodes.add(mission.missionCode);

      const errors = validateMissionAgainstCatalog(mission);
      expect(errors).toEqual([]);
    }
  });

  it('cobre todas as 12 fases oficiais do 2º ano e todos os 4 bimestres', () => {
    const trail = getGradeTrail(2);
    const coveredPhases = new Set(GRADE_2_MISSIONS.map((m) => m.phaseNumber));
    const coveredBimesters = new Set(GRADE_2_MISSIONS.map((m) => m.bimester));

    for (const fase of trail.fases) {
      expect(coveredPhases.has(fase.numero)).toBe(true);
      expect(getMissionsForPhase(2, fase.numero).length).toBeGreaterThanOrEqual(1);
    }
    expect(coveredBimesters.size).toBe(4);
  });

  it('contempla variedade completa de atividades pedagógicas (jogo, ditado, compreensão, produção, fluência e avaliação SAEB)', () => {
    const types = new Set(GRADE_2_MISSIONS.map((m) => m.activityType));
    expect(types.has('jogo_interativo')).toBe(true);
    expect(types.has('ditado_magico')).toBe(true);
    expect(types.has('compreensao_texto')).toBe(true);
    expect(types.has('producao_revisao')).toBe(true);
    expect(types.has('fluencia_multifatorial')).toBe(true);
    expect(types.has('sondagem_formativa')).toBe(true);
  });

  it('registra todas as missões do 2º ano no motor comum para consulta por código único', () => {
    expect(getMissionsForGrade(2).length).toBe(GRADE_2_MISSIONS.length);
    expect(findMissionByCode('AM-2-F1-M01')?.title).toBe('Caça às Sílabas na Floresta');
    expect(findMissionByCode('AM-2-F12-M02')?.activityType).toBe('sondagem_formativa');
  });
});
