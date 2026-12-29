import { describe, expect, it } from 'bun:test';
import {
  buildManualPrintScore,
  buildTeacherReportCsv,
  summarizeLearningIndicators,
} from '../teacherReportsExport';
import type {
  MissionAttemptRecord,
  PedagogicalIntervention,
  StudentProfile,
} from '../../types/alfamundo';

const SAMPLE_STUDENT: StudentProfile = {
  id: 'stu_exp_1',
  ownerId: 'teacher_1',
  parentUid: 'parent_1',
  familyEmail: 'familia@exemplo.com',
  name: 'Marina Teste',
  turma: '3º Ano B',
  turno: 'Tarde',
  gradeYear: 3,
  enrollmentStatus: 'approved',
  phase: 'alfabetico',
  avatarId: 'coruja',
  stars: 30,
  totalStarsEarned: 30,
  streakDays: 2,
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
};

const SAMPLE_ATTEMPTS: MissionAttemptRecord[] = [
  {
    id: 'a1',
    ownerId: 'teacher_1',
    parentUid: 'parent_1',
    familyEmail: 'familia@exemplo.com',
    studentId: 'stu_exp_1',
    studentName: 'Marina Teste',
    missionCode: 'AM-3-F4-M01',
    gradeYear: 3,
    phaseNumber: 4,
    bimester: 2,
    activityType: 'fluencia_multifatorial',
    bnccCodes: ['EF35LP01'],
    saebCodes: [],
    score: 2,
    totalQuestions: 3,
    starsEarned: 10,
    indicatorId: 'realiza_com_apoio',
    fluencyMetrics: {
      ppm: 74,
      accuracyPercent: 90,
      expressiveness: 'adequada',
      comprehensionPercent: 80,
    },
    adaptedModeUsed: false,
    source: 'digital',
    createdAt: '2026-04-01T10:00:00.000Z',
  },
  {
    id: 'a2',
    ownerId: 'teacher_1',
    parentUid: 'parent_1',
    familyEmail: 'familia@exemplo.com',
    studentId: 'stu_exp_1',
    studentName: 'Marina Teste',
    missionCode: 'AM-3-F4-M01', // tentativa mais recente substitui a anterior no resumo
    gradeYear: 3,
    phaseNumber: 4,
    bimester: 2,
    activityType: 'fluencia_multifatorial',
    bnccCodes: ['EF35LP01'],
    saebCodes: [],
    score: 3,
    totalQuestions: 3,
    starsEarned: 14,
    indicatorId: 'realiza_com_autonomia',
    fluencyMetrics: {
      ppm: 82,
      accuracyPercent: 96,
      expressiveness: 'expressiva',
      comprehensionPercent: 100,
    },
    adaptedModeUsed: false,
    source: 'impresso',
    teacherNote: 'Realizou no caderno impresso com excelente expressividade.',
    createdAt: '2026-04-10T10:00:00.000Z',
  },
];

const SAMPLE_INTERVENTIONS: PedagogicalIntervention[] = [
  {
    id: 'inv_1',
    ownerId: 'teacher_1',
    scope: 'aluno',
    studentId: 'stu_exp_1',
    studentName: 'Marina Teste',
    turma: '3º Ano B',
    gradeYear: 3,
    date: '2026-04-05',
    focusSkill: 'EF35LP01 — Leitura expressiva com travessão',
    indicatorBefore: 'realiza_com_apoio',
    notes: 'Leitura em duplas com marcação colorida nos diálogos.',
    createdAt: '2026-04-05T14:00:00.000Z',
  },
];

describe('Etapa 8 — Relatórios Multi-Ano, Exportação CSV e Sincronização Impresso → Digital', () => {
  it('consolida os 3 indicadores oficiais considerando o resultado mais recente por missão/aluno', () => {
    const summary = summarizeLearningIndicators(SAMPLE_ATTEMPTS);
    expect(summary.total).toBe(1);
    expect(summary.realiza_com_autonomia).toBe(1);
    expect(summary.realiza_com_apoio).toBe(0);
    expect(summary.ainda_nao_demonstrada).toBe(0);
  });

  it('gera planilha CSV com BOM UTF-8, cabeçalho institucional, fluência e intervenções', () => {
    const csv = buildTeacherReportCsv({
      students: [SAMPLE_STUDENT],
      missionAttempts: SAMPLE_ATTEMPTS,
      interventions: SAMPLE_INTERVENTIONS,
      teacherName: 'Professora Kátia Valeria Rocha',
    });

    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('AlfaMundo – Da alfabetização à formação de leitores');
    expect(csv).toContain('Professora Kátia Valeria Rocha');
    expect(csv).toContain('AM-3-F4-M01');
    expect(csv).toContain('Caderno Impresso');
    expect(csv).toContain('Realiza com autonomia');
    expect(csv).toContain('INTERVENÇÕES PEDAGÓGICAS REGISTRADAS');
    expect(csv).toContain('Leitura em duplas com marcação colorida nos diálogos.');
  });

  it('calcula pontuação e estrelas proporcionais ao indicador oficial no registro manual impresso', () => {
    const auto = buildManualPrintScore('realiza_com_autonomia', 4, 12);
    const apoio = buildManualPrintScore('realiza_com_apoio', 4, 12);
    const ainda = buildManualPrintScore('ainda_nao_demonstrada', 4, 12);

    expect(auto).toEqual({ score: 4, starsEarned: 12 });
    expect(apoio.score).toBe(3);
    expect(apoio.starsEarned).toBe(9);
    expect(ainda.score).toBe(1);
    expect(ainda.starsEarned).toBe(6);
  });
});
