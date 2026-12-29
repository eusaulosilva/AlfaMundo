import { describe, expect, it } from 'bun:test';
import '../../data/trails';
import { findMissionByCode } from '../missionEngine';
import {
  buildRecompositionAssignmentId,
  canStudentAccessMission,
  generateAdaptiveRecommendations,
  getRecompositionCandidateMissions,
} from '../recompositionEngine';
import type {
  MissionAttemptRecord,
  RecompositionAssignment,
  StudentProfile,
} from '../../types/alfamundo';

function makeStudent(overrides: Partial<StudentProfile> = {}): StudentProfile {
  return {
    id: 'stu_test_4ano',
    ownerId: 'teacher_1',
    parentUid: 'parent_1',
    familyEmail: 'familia@exemplo.com',
    name: 'Lucas Teste',
    turma: '4º Ano A',
    turno: 'Manhã',
    gradeYear: 4,
    enrollmentStatus: 'approved',
    phase: 'alfabetico',
    avatarId: 'coruja',
    stars: 40,
    totalStarsEarned: 40,
    streakDays: 3,
    ownedItems: ['coruja'],
    badges: [],
    inclusiveSettings: {
      highContrast: false,
      dyslexiaFont: false,
      autoRead: true,
      slowSpeech: false,
    },
    createdAt: '2026-03-01T10:00:00.000Z',
    updatedAt: '2026-03-01T10:00:00.000Z',
    ...overrides,
  };
}

describe('Etapa 7 — Portal da Recomposição das Aprendizagens & Recomendações Adaptativas', () => {
  it('gera ID determinístico no formato studentId__MISSIONCODE para validação O(1) nas regras Firestore', () => {
    expect(buildRecompositionAssignmentId('stu_123', 'am-3-f2-m01')).toBe('stu_123__AM-3-F2-M01');
  });

  it('mantém bloqueio estrito por ano escolar e libera anos anteriores SOMENTE com atribuição ativa da professora', () => {
    const student4 = makeStudent({ gradeYear: 4, enrollmentStatus: 'approved' });
    const pendingStudent = makeStudent({ gradeYear: 4, enrollmentStatus: 'pending' });
    const m3 = findMissionByCode('AM-3-F2-M01')!;
    const m4 = findMissionByCode('AM-4-F1-M01')!;
    const m5 = findMissionByCode('AM-5-F1-M01')!;

    // Próprio ano (4º) liberado; ano anterior (3º) sem atribuição bloqueado; ano futuro (5º) bloqueado
    expect(canStudentAccessMission(student4, m4, [], false)).toBe(true);
    expect(canStudentAccessMission(student4, m3, [], false)).toBe(false);
    expect(canStudentAccessMission(student4, m5, [], false)).toBe(false);

    // Aluno pendente bloqueado mesmo no próprio ano
    expect(canStudentAccessMission(pendingStudent, m4, [], false)).toBe(false);

    // Com atribuição ativa validada pela professora para AM-3-F2-M01 => liberado!
    const assignment: RecompositionAssignment = {
      id: buildRecompositionAssignmentId(student4.id, m3.missionCode),
      ownerId: 'teacher_1',
      parentUid: 'parent_1',
      familyEmail: 'familia@exemplo.com',
      studentId: student4.id,
      studentName: student4.name,
      studentGradeYear: 4,
      missionCode: m3.missionCode,
      targetGradeYear: 3,
      phaseNumber: m3.phaseNumber,
      bimester: m3.bimester,
      missionTitle: m3.title,
      reason: 'Reforço de ortografia',
      source: 'diagnostico_validado',
      status: 'ativa',
      createdAt: '2026-03-02T10:00:00.000Z',
      updatedAt: '2026-03-02T10:00:00.000Z',
    };

    expect(canStudentAccessMission(student4, m3, [assignment], false)).toBe(true);

    // Outro estudante não pode usar atribuição alheia
    const otherStudent = makeStudent({ id: 'stu_other', gradeYear: 4 });
    expect(canStudentAccessMission(otherStudent, m3, [assignment], false)).toBe(false);
  });

  it('retorna apenas missões de anos estritamente anteriores como candidatas à recomposição', () => {
    const candidates4 = getRecompositionCandidateMissions(4);
    expect(candidates4.length).toBeGreaterThan(0);
    expect(candidates4.every((m) => m.gradeYear < 4)).toBe(true);
    expect(getRecompositionCandidateMissions(1)).toEqual([]);
  });

  it('gera recomendações adaptativas de reforço (para validação docente) e novos desafios (para autonomia)', () => {
    const student4 = makeStudent({ gradeYear: 4 });
    const attempts: MissionAttemptRecord[] = [
      {
        id: 'att_1',
        ownerId: 'teacher_1',
        parentUid: 'parent_1',
        familyEmail: 'familia@exemplo.com',
        studentId: student4.id,
        studentName: student4.name,
        missionCode: 'AM-4-F3-M01',
        gradeYear: 4,
        phaseNumber: 3,
        bimester: 1,
        activityType: 'ditado_magico',
        bnccCodes: ['EF04LP01'],
        saebCodes: [],
        score: 1,
        totalQuestions: 4,
        starsEarned: 6,
        indicatorId: 'ainda_nao_demonstrada',
        adaptedModeUsed: false,
        source: 'digital',
        createdAt: '2026-03-05T10:00:00.000Z',
      },
      {
        id: 'att_2',
        ownerId: 'teacher_1',
        parentUid: 'parent_1',
        familyEmail: 'familia@exemplo.com',
        studentId: student4.id,
        studentName: student4.name,
        missionCode: 'AM-4-F1-M01',
        gradeYear: 4,
        phaseNumber: 1,
        bimester: 1,
        activityType: 'sondagem_formativa',
        bnccCodes: ['EF35LP01'],
        saebCodes: [],
        score: 3,
        totalQuestions: 3,
        starsEarned: 12,
        indicatorId: 'realiza_com_autonomia',
        adaptedModeUsed: false,
        source: 'digital',
        createdAt: '2026-03-04T10:00:00.000Z',
      },
    ];

    const recs = generateAdaptiveRecommendations(student4, attempts, []);
    const reinforcements = recs.filter((r) => r.kind === 'reforco_recomposicao');
    const challenges = recs.filter((r) => r.kind === 'novo_desafio');

    expect(reinforcements.length).toBeGreaterThanOrEqual(1);
    expect(reinforcements.every((r) => r.targetGradeYear < 4 && r.requiresTeacherApproval)).toBe(true);
    expect(challenges.length).toBeGreaterThanOrEqual(1);
    expect(challenges.every((r) => r.targetGradeYear === 4 && !r.requiresTeacherApproval)).toBe(true);
  });
});
