import { describe, expect, it } from 'bun:test';
import {
  ALFAMUNDO_INSTITUTIONAL_TITLE,
  ALFAMUNDO_PEDAGOGICAL_AUTHOR,
  ALL_GRADE_YEARS,
  buildMissionCode,
  CATALOGO_BNCC,
  CATALOGO_BNCC_MAP,
  CATALOGO_SAEB_ANO2,
  CATALOGO_SAEB_ANO5,
  getGradeTrail,
  getLumiPersona,
  GRADE_TRAILS,
  isValidMissionCode,
  LEARNING_INDICATORS,
  parseMissionCode,
} from '../../data/pedagogicalCatalog';
import { hydrateStudent, inferGradeYearFromTurma } from '../firestore/shared';

describe('Etapa 1 — Catálogo Pedagógico Oficial (BNCC/SAEB) e Base Multi-Ano', () => {
  it('preserva identificação institucional obrigatória e os 3 indicadores oficiais', () => {
    expect(ALFAMUNDO_INSTITUTIONAL_TITLE).toBe(
      'AlfaMundo – Da alfabetização à formação de leitores'
    );
    expect(ALFAMUNDO_PEDAGOGICAL_AUTHOR).toBe('Professora Kátia Valeria Rocha');
    expect(LEARNING_INDICATORS.map((i) => i.rotulo)).toEqual([
      'Ainda não demonstrada',
      'Realiza com apoio',
      'Realiza com autonomia',
    ]);
  });

  it('carrega as 5 trilhas (1º ao 5º ano) com códigos BNCC e SAEB 100% válidos', () => {
    expect(GRADE_TRAILS.length).toBe(5);
    const saeb2Set = new Set(CATALOGO_SAEB_ANO2.map((s) => s.codigo));
    const saeb5Set = new Set(CATALOGO_SAEB_ANO5.map((s) => s.codigo));

    for (const year of ALL_GRADE_YEARS) {
      const trail = getGradeTrail(year);
      expect(trail.ano).toBe(year);
      expect(trail.fases.length).toBeGreaterThanOrEqual(6);
      for (const fase of trail.fases) {
        expect(isValidMissionCode(fase.exemploCodigoMissao)).toBe(true);
        for (const bncc of fase.habilidadesBNCC) {
          expect(CATALOGO_BNCC_MAP[bncc]).toBeDefined();
        }
        for (const saeb of fase.descritoresSAEB) {
          if (year === 2) expect(saeb2Set.has(saeb)).toBe(true);
          if (year === 5) expect(saeb5Set.has(saeb)).toBe(true);
        }
      }
    }
    expect(CATALOGO_BNCC.length).toBe(117);
  });

  it('gera e valida códigos únicos de missão no padrão AM-[ANO]-F[FASE]-M[NUMERO]', () => {
    expect(buildMissionCode(3, 2, 1)).toBe('AM-3-F2-M01');
    expect(buildMissionCode(5, 12, 4)).toBe('AM-5-F12-M04');
    const parsed = parseMissionCode('am-4-f3-m09');
    expect(parsed).toEqual({
      raw: 'AM-4-F3-M09',
      gradeYear: 4,
      phaseNumber: 3,
      missionNumber: 9,
    });
    expect(parseMissionCode('AM-6-F1-M01')).toBeNull();
    expect(parseMissionCode('INVALIDO')).toBeNull();
  });

  it('fornece personas adaptativas da Lumi para todos os 5 anos', () => {
    for (const year of ALL_GRADE_YEARS) {
      const persona = getLumiPersona(year);
      expect(persona.gradeYear).toBe(year);
      expect(persona.greeting('Ana')).toContain('Ana');
    }
  });

  it('migra alunos legados do 1º ano com matrícula aprovada e mantém perfis domésticos bloqueados', () => {
    expect(inferGradeYearFromTurma('1º Ano A')).toBe(1);
    expect(inferGradeYearFromTurma('3º Ano B')).toBe(3);
    expect(inferGradeYearFromTurma('5º Ano C')).toBe(5);
    expect(inferGradeYearFromTurma('Turma Especial')).toBe(1);

    const legacyClassroom = hydrateStudent('stu_legacy_1', {
      ownerId: 'teacher_1',
      parentUid: '',
      createdByRole: 'teacher',
      name: 'Aluno Legado',
      turma: '1º Ano A',
    });
    expect(legacyClassroom.gradeYear).toBe(1);
    expect(legacyClassroom.enrollmentStatus).toBe('approved');

    const homeProfile = hydrateStudent('stu_home_1', {
      ownerId: 'parent_1',
      parentUid: 'parent_1',
      createdByRole: 'parent',
      name: 'Perfil Doméstico',
      turma: '2º Ano A',
    });
    expect(homeProfile.gradeYear).toBe(2);
    expect(homeProfile.enrollmentStatus).toBe('none');
  });
});
