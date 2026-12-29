import { describe, expect, it } from 'bun:test';
import { getGradeTrail } from '../../data/pedagogicalCatalog';
import { GRADE_5_MISSIONS } from '../../data/trails/grade5Missions';
import '../../data/trails';
import {
  findMissionByCode,
  getMissionsForGrade,
  getMissionsForPhase,
  validateMissionAgainstCatalog,
} from '../missionEngine';

describe('Etapa 6 — Trilha do 5º Ano (Mestres da leitura + Simulados SAEB)', () => {
  it('valida 100% das missões do 5º ano contra o catálogo oficial BNCC/SAEB sem erros', () => {
    expect(GRADE_5_MISSIONS.length).toBeGreaterThanOrEqual(12);
    const seenCodes = new Set<string>();

    for (const mission of GRADE_5_MISSIONS) {
      expect(mission.gradeYear).toBe(5);
      expect(seenCodes.has(mission.missionCode)).toBe(false);
      seenCodes.add(mission.missionCode);

      const errors = validateMissionAgainstCatalog(mission);
      expect(errors).toEqual([]);
    }
  });

  it('cobre todas as 12 fases oficiais do 5º ano e todos os 4 bimestres', () => {
    const trail = getGradeTrail(5);
    const coveredPhases = new Set(GRADE_5_MISSIONS.map((m) => m.phaseNumber));
    const coveredBimesters = new Set(GRADE_5_MISSIONS.map((m) => m.bimester));

    for (const fase of trail.fases) {
      expect(coveredPhases.has(fase.numero)).toBe(true);
      expect(getMissionsForPhase(5, fase.numero).length).toBeGreaterThanOrEqual(1);
    }
    expect(coveredBimesters.size).toBe(4);
  });

  it('cobre todos os 15 descritores oficiais do SAEB 5º ano (D1 a D15) ao longo da trilha e simulados', () => {
    const coveredSaeb = new Set(GRADE_5_MISSIONS.flatMap((m) => m.saebCodes));
    for (let i = 1; i <= 15; i += 1) {
      expect(coveredSaeb.has(`D${i}`)).toBe(true);
    }
  });

  it('contempla os 6 tipos de atividade pedagógica e registra simulados SAEB no motor comum', () => {
    const types = new Set(GRADE_5_MISSIONS.map((m) => m.activityType));
    expect(types.has('jogo_interativo')).toBe(true);
    expect(types.has('ditado_magico')).toBe(true);
    expect(types.has('compreensao_texto')).toBe(true);
    expect(types.has('producao_revisao')).toBe(true);
    expect(types.has('fluencia_multifatorial')).toBe(true);
    expect(types.has('sondagem_formativa')).toBe(true);

    expect(getMissionsForGrade(5).length).toBe(GRADE_5_MISSIONS.length);
    expect(findMissionByCode('AM-5-F12-M01')?.saebCodes).toContain('D13');
    expect(findMissionByCode('AM-5-F12-M02')?.saebCodes).toContain('D15');
  });
});
