import {
  CATALOGO_BNCC_MAP,
  CATALOGO_SAEB_MAP,
  isValidMissionCode,
  parseMissionCode,
} from '../data/pedagogicalCatalog';
import type {
  FluencyExpressivenessLevel,
  GradeYear,
  LearningIndicatorId,
  MultiYearActivityType,
  MultiYearFluencyMetrics,
  MultiYearMission,
} from '../types/alfamundo';

export const ACTIVITY_TYPE_LABELS: Record<
  MultiYearActivityType,
  { label: string; emoji: string; badgeClass: string }
> = {
  jogo_interativo: {
    label: 'Jogo Interativo',
    emoji: '🎮',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-200',
  },
  ditado_magico: {
    label: 'Ditado Mágico',
    emoji: '🎧',
    badgeClass: 'bg-violet-100 text-violet-900 border-violet-200',
  },
  compreensao_texto: {
    label: 'Compreensão Textual',
    emoji: '📖',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  },
  producao_revisao: {
    label: 'Produção & Revisão',
    emoji: '✍️',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-200',
  },
  fluencia_multifatorial: {
    label: 'Fluência Leitora',
    emoji: '🗣️',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-200',
  },
  sondagem_formativa: {
    label: 'Avaliação Formativa',
    emoji: '🧭',
    badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-200',
  },
};

export const FLUENCY_EXPRESSIVENESS_LABELS: Record<FluencyExpressivenessLevel, string> = {
  em_desenvolvimento: 'Em desenvolvimento (leitura pausada / silabada)',
  adequada: 'Adequada (respeita pausas e pontuação básica)',
  expressiva: 'Expressiva (ritmo, entonação e diálogos fluentes)',
};

/**
 * Normaliza respostas escritas (Ditado Mágico, ordenação de palavras/frases)
 * removendo espaços redundantes e preservando acentuação quando strictAccents = true.
 */
export function normalizeAnswerForComparison(raw: string, ignoreAccents = false): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[.,!?;:"'«»()—–-]+$/g, '');
  if (!ignoreAccents) return cleaned;
  return cleaned.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Avalia se uma alternativa selecionada em questão de múltipla escolha corresponde ao gabarito.
 * Quando a lista de alternativas contém correspondência literal com o gabarito (após trim),
 * exige igualdade literal — preservando pontuação (?, !, .), maiúsculas iniciais e acentos
 * em atividades ortográficas/gramaticais. Só recorre à normalização relaxada como fallback.
 */
export function isMultipleChoiceOptionCorrect(
  selectedOption: string,
  expectedAnswer: string,
  allOptions?: string[]
): boolean {
  const cleanOption = selectedOption.trim();
  const cleanExpected = expectedAnswer.trim();
  if (!cleanExpected) return false;
  if (cleanOption === cleanExpected) return true;

  if (allOptions && allOptions.some((opt) => opt.trim() === cleanExpected)) {
    return false;
  }

  return normalizeAnswerForComparison(cleanOption) === normalizeAnswerForComparison(cleanExpected);
}

/**
 * Classifica o desempenho da missão nos 3 indicadores oficiais do AlfaMundo:
 * - 'realiza_com_autonomia'
 * - 'realiza_com_apoio'
 * - 'ainda_nao_demonstrada'
 */
export function evaluateLearningIndicator(
  score: number,
  totalQuestions: number,
  adaptedModeUsed = false
): LearningIndicatorId {
  const safeTotal = Math.max(1, totalQuestions);
  const ratio = Math.max(0, Math.min(1, score / safeTotal));
  if (ratio >= 0.8 && !adaptedModeUsed) {
    return 'realiza_com_autonomia';
  }
  if (ratio >= 0.5 || (ratio >= 0.8 && adaptedModeUsed)) {
    return 'realiza_com_apoio';
  }
  return 'ainda_nao_demonstrada';
}

/**
 * Regra pedagógica oficial de fluência leitora (Anos Iniciais):
 * Avalia em conjunto PRECISÃO, EXPRESSIVIDADE, COMPREENSÃO e VELOCIDADE (PPM).
 * NUNCA impõe uma meta única fixa obrigatória de PPM para todos os anos.
 */
export function evaluateMultifactorFluency(input: {
  wordCount: number;
  elapsedSeconds: number;
  accuracyPercent: number;
  expressiveness: FluencyExpressivenessLevel;
  comprehensionPercent: number;
}): {
  metrics: MultiYearFluencyMetrics;
  indicatorId: LearningIndicatorId;
  pedagogicalSummary: string;
} {
  const safeSeconds = Math.max(5, Math.min(600, Math.round(input.elapsedSeconds)));
  const safeWords = Math.max(1, Math.min(600, Math.round(input.wordCount)));
  const ppm = Math.max(1, Math.min(300, Math.round((safeWords / safeSeconds) * 60)));
  const accuracyPercent = Math.max(0, Math.min(100, Math.round(input.accuracyPercent)));
  const comprehensionPercent = Math.max(0, Math.min(100, Math.round(input.comprehensionPercent)));

  const metrics: MultiYearFluencyMetrics = {
    ppm,
    accuracyPercent,
    expressiveness: input.expressiveness,
    comprehensionPercent,
  };

  // Avaliação holística: precisão + expressividade + compreensão determinam autonomia
  // (velocidade/PPM é registrada como indicador complementar, nunca como barreira rígida)
  const expScore =
    input.expressiveness === 'expressiva' ? 100 : input.expressiveness === 'adequada' ? 75 : 40;
  const holistic = Math.round(accuracyPercent * 0.4 + comprehensionPercent * 0.4 + expScore * 0.2);

  let indicatorId: LearningIndicatorId;
  let pedagogicalSummary: string;

  if (holistic >= 80 && accuracyPercent >= 80 && comprehensionPercent >= 70) {
    indicatorId = 'realiza_com_autonomia';
    pedagogicalSummary =
      'Leitura segura, com boa precisão, compreensão consistente e expressividade adequada ao texto.';
  } else if (holistic >= 55) {
    indicatorId = 'realiza_com_apoio';
    pedagogicalSummary =
      'Leitura em consolidação: já compreende o essencial e se beneficia de novas leituras em voz alta com foco em ritmo e pontuação.';
  } else {
    indicatorId = 'ainda_nao_demonstrada';
    pedagogicalSummary =
      'Recomenda-se retomada acolhedora com leitura compartilhada, apoio sonoro da Lumi e textos mais curtos.';
  }

  return { metrics, indicatorId, pedagogicalSummary };
}

/**
 * Calcula estrelas conquistadas de forma acolhedora e motivadora (nunca retira estrelas).
 */
export function calculateMissionStars(
  score: number,
  totalQuestions: number,
  baseReward: number
): number {
  const safeReward = Math.max(3, Math.min(50, Math.round(baseReward)));
  const safeTotal = Math.max(1, totalQuestions);
  const ratio = Math.max(0, Math.min(1, score / safeTotal));
  if (ratio >= 0.9) return safeReward;
  if (ratio >= 0.6) return Math.max(3, Math.round(safeReward * 0.75));
  return Math.max(2, Math.round(safeReward * 0.5));
}

/**
 * Valida rigorosamente que a missão só referencia códigos BNCC e SAEB presentes
 * no catálogo oficial (src/data/catalogo_bncc_saeb_alfamundo.json) e segue AM-[ANO]-F[FASE]-M[NUMERO].
 */
export function validateMissionAgainstCatalog(mission: MultiYearMission): string[] {
  const errors: string[] = [];
  if (!isValidMissionCode(mission.missionCode)) {
    errors.push(`Código de missão fora do padrão AM-[ANO]-F[FASE]-M[NUMERO]: ${mission.missionCode}`);
  } else {
    const parsed = parseMissionCode(mission.missionCode);
    if (parsed && parsed.gradeYear !== mission.gradeYear) {
      errors.push(`Ano do código (${parsed.gradeYear}) difere de gradeYear (${mission.gradeYear})`);
    }
    if (parsed && parsed.phaseNumber !== mission.phaseNumber) {
      errors.push(`Fase do código (${parsed.phaseNumber}) difere de phaseNumber (${mission.phaseNumber})`);
    }
  }
  if (mission.bnccCodes.length === 0) {
    errors.push(`Missão ${mission.missionCode} precisa de ao menos 1 código BNCC.`);
  }
  for (const bncc of mission.bnccCodes) {
    if (!CATALOGO_BNCC_MAP[bncc]) {
      errors.push(`Código BNCC inexistente no catálogo oficial: ${bncc} (${mission.missionCode})`);
    }
  }
  for (const saeb of mission.saebCodes) {
    if (!CATALOGO_SAEB_MAP[saeb]) {
      errors.push(`Descritor SAEB inexistente no catálogo oficial: ${saeb} (${mission.missionCode})`);
    }
  }
  if (mission.questions.length === 0) {
    errors.push(`Missão ${mission.missionCode} precisa de ao menos 1 questão/etapa.`);
  }
  return errors;
}

// Registro modular de bancos de missões por ano (alimentado nas Etapas 3, 4, 5 e 6)
const gradeMissionsRegistry: Record<GradeYear, MultiYearMission[]> = {
  1: [],
  2: [],
  3: [],
  4: [],
  5: [],
};

export function registerGradeMissions(gradeYear: GradeYear, missions: MultiYearMission[]): void {
  gradeMissionsRegistry[gradeYear] = missions;
}

export function getMissionsForGrade(gradeYear: GradeYear): MultiYearMission[] {
  return gradeMissionsRegistry[gradeYear] || [];
}

export function getMissionsForPhase(
  gradeYear: GradeYear,
  phaseNumber: number
): MultiYearMission[] {
  return getMissionsForGrade(gradeYear).filter((m) => m.phaseNumber === phaseNumber);
}

export function findMissionByCode(missionCode: string): MultiYearMission | undefined {
  const normalized = missionCode.trim().toUpperCase();
  for (const year of [1, 2, 3, 4, 5] as GradeYear[]) {
    const found = gradeMissionsRegistry[year].find((m) => m.missionCode === normalized);
    if (found) return found;
  }
  return undefined;
}

export function getAllRegisteredMissions(): MultiYearMission[] {
  return [
    ...gradeMissionsRegistry[1],
    ...gradeMissionsRegistry[2],
    ...gradeMissionsRegistry[3],
    ...gradeMissionsRegistry[4],
    ...gradeMissionsRegistry[5],
  ];
}
