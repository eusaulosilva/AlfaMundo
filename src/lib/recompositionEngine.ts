import { getAllRegisteredMissions, getMissionsForGrade } from './missionEngine';
import type {
  AdaptiveRecommendation,
  GradeYear,
  MissionAttemptRecord,
  MultiYearMission,
  RecompositionAssignment,
  StudentProfile,
} from '../types/alfamundo';

/**
 * Constrói o ID determinístico no Firestore para uma atribuição no Portal da Recomposição.
 * Esse padrão permite validação O(1) nas regras de segurança do Firestore.
 */
export function buildRecompositionAssignmentId(studentId: string, missionCode: string): string {
  return `${studentId}__${missionCode.trim().toUpperCase()}`;
}

/**
 * Verifica se o estudante tem permissão estrita para executar uma missão:
 * - Sempre liberada se pertencer ao ano escolar matriculado do aluno (studentGradeYear).
 * - Para anos anteriores, SOMENTE se houver atribuição ativa explicitamente liberada/validada
 *   pela professora no Portal da Recomposição.
 */
export function canStudentAccessMission(
  student: StudentProfile,
  mission: MultiYearMission,
  assignments: RecompositionAssignment[],
  isTeacherOrAdmin = false
): boolean {
  if (isTeacherOrAdmin) return true;
  if (student.enrollmentStatus && student.enrollmentStatus !== 'approved') return false;
  const studentGrade: GradeYear = student.gradeYear || 1;
  if (mission.gradeYear === studentGrade) return true;

  // Anos futuros nunca são liberados pelo Portal da Recomposição
  if (mission.gradeYear > studentGrade) return false;

  // Anos anteriores: exclusivamente via atribuição ativa validada pela professora
  return assignments.some(
    (a) =>
      a.studentId === student.id &&
      a.missionCode === mission.missionCode &&
      a.status === 'ativa'
  );
}

/**
 * Retorna as missões de anos anteriores disponíveis para a professora liberar no Portal da Recomposição.
 */
export function getRecompositionCandidateMissions(studentGradeYear: GradeYear): MultiYearMission[] {
  return getAllRegisteredMissions()
    .filter((m) => m.gradeYear < studentGradeYear)
    .sort((a, b) => b.gradeYear - a.gradeYear || a.phaseNumber - b.phaseNumber);
}

/**
 * Motor de recomendações adaptativas (Etapa 7):
 * - Analisa os registros diagnósticos e de missões do estudante.
 * - Quando detecta habilidades em 'ainda_nao_demonstrada' ou 'realiza_com_apoio',
 *   sugere missões de REFORÇO de anos anteriores (para validação docente no Portal da Recomposição).
 * - Quando detecta habilidades consolidadas ('realiza_com_autonomia'),
 *   sugere NOVOS DESAFIOS do próprio ano escolar para o estudante avançar no seu ritmo.
 */
export function generateAdaptiveRecommendations(
  student: StudentProfile,
  attempts: MissionAttemptRecord[],
  existingAssignments: RecompositionAssignment[] = []
): AdaptiveRecommendation[] {
  const studentGrade: GradeYear = student.gradeYear || 1;
  const studentAttempts = attempts.filter((a) => a.studentId === student.id);
  const assignedCodes = new Set(
    existingAssignments
      .filter((a) => a.studentId === student.id && a.status === 'ativa')
      .map((a) => a.missionCode)
  );

  // Último resultado por missão
  const latestByMission = new Map<string, MissionAttemptRecord>();
  for (const att of studentAttempts) {
    const prev = latestByMission.get(att.missionCode);
    if (!prev || att.createdAt > prev.createdAt) {
      latestByMission.set(att.missionCode, att);
    }
  }

  const recommendations: AdaptiveRecommendation[] = [];

  // 1. Recomendações de REFORÇO (anos anteriores) baseadas em lacunas detectadas
  const gapAttempts = Array.from(latestByMission.values()).filter(
    (a) => a.indicatorId === 'ainda_nao_demonstrada' || a.indicatorId === 'realiza_com_apoio'
  );
  const gapActivityTypes = new Set(gapAttempts.map((a) => a.activityType));
  const gapBnccPrefixes = new Set(
    gapAttempts.flatMap((a) => a.bnccCodes).map((code) => code.slice(-2))
  );

  if (studentGrade > 1) {
    const previousYearMissions = getRecompositionCandidateMissions(studentGrade);
    const scoredReinforcements = previousYearMissions
      .filter((m) => !assignedCodes.has(m.missionCode))
      .map((m) => {
        let relevance = 0;
        if (m.gradeYear === studentGrade - 1) relevance += 3;
        if (gapActivityTypes.has(m.activityType)) relevance += 4;
        if (m.bnccCodes.some((c) => gapBnccPrefixes.has(c.slice(-2)))) relevance += 2;
        if (m.phaseNumber <= 3) relevance += 1; // Fases de base/consolidação
        return { mission: m, relevance };
      })
      .sort((a, b) => b.relevance - a.relevance);

    // Se houver lacunas registradas, sugere até 3 missões mais alinhadas; senão, se aluno ainda não fez sondagem, sugere 1 de revisão diagnóstica
    const limit = gapAttempts.length > 0 ? 3 : 1;
    for (const item of scoredReinforcements.slice(0, limit)) {
      const reason =
        gapAttempts.length > 0
          ? `Sugestão diagnóstica de reforço (${item.mission.gradeYear}º ano) para fortalecer habilidades em desenvolvimento com acolhimento.`
          : `Atividade opcional de revisão (${item.mission.gradeYear}º ano) disponível para validação docente caso necessário.`;

      recommendations.push({
        kind: 'reforco_recomposicao',
        missionCode: item.mission.missionCode,
        targetGradeYear: item.mission.gradeYear,
        missionTitle: item.mission.title,
        bnccCodes: item.mission.bnccCodes,
        reason,
        requiresTeacherApproval: true,
      });
    }
  }

  // 2. Recomendações de NOVOS DESAFIOS (próprio ano escolar) quando habilidades estão consolidadas
  const autonomousCodes = new Set(
    Array.from(latestByMission.values())
      .filter((a) => a.indicatorId === 'realiza_com_autonomia')
      .map((a) => a.missionCode)
  );
  const completedAnyCodes = new Set(latestByMission.keys());

  const currentGradeMissions = getMissionsForGrade(studentGrade)
    .filter((m) => !completedAnyCodes.has(m.missionCode))
    .sort((a, b) => a.phaseNumber - b.phaseNumber);

  const challengeLimit = autonomousCodes.size > 0 ? 3 : 2;
  for (const nextMission of currentGradeMissions.slice(0, challengeLimit)) {
    recommendations.push({
      kind: 'novo_desafio',
      missionCode: nextMission.missionCode,
      targetGradeYear: nextMission.gradeYear,
      missionTitle: nextMission.title,
      bnccCodes: nextMission.bnccCodes,
      reason:
        autonomousCodes.size > 0
          ? `Você já demonstrou autonomia em ${autonomousCodes.size} missão(ões)! Avance para este novo desafio do ${studentGrade}º ano.`
          : `Próximo passo recomendado na sua trilha oficial do ${studentGrade}º ano.`,
      requiresTeacherApproval: false,
    });
  }

  return recommendations;
}
