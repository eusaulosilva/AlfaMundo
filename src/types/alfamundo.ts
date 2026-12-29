export type TerritoryId = 'floresta' | 'ilha' | 'reino' | 'trem' | 'vila' | 'castelo';

export type GradeYear = 1 | 2 | 3 | 4 | 5;

export type EnrollmentStatus = 'none' | 'pending' | 'approved' | 'rejected' | 'removed';

export type LearningIndicatorId =
  | 'ainda_nao_demonstrada'
  | 'realiza_com_apoio'
  | 'realiza_com_autonomia';

export type BimesterNumber = 1 | 2 | 3 | 4;

export type AccountRole = 'teacher' | 'student';

export type LiteracyPhase =
  | 'pre_silabico'
  | 'silabico'
  | 'silabico_alfabetico'
  | 'alfabetico';

export type DiagnosticHypothesis =
  | 'pre_silabico'
  | 'silabico_sem_valor'
  | 'silabico_com_valor'
  | 'silabico_alfabetico'
  | 'alfabetico';

export type FluencyLevel =
  | 'pendente'
  | 'pre_leitor'
  | 'leitor_iniciante'
  | 'leitor_fluente';

export type SaebDescriptorCode =
  | 'H01'
  | 'H02'
  | 'H03'
  | 'H04'
  | 'H05'
  | 'H06'
  | 'H07'
  | 'H08'
  | 'H09'
  | 'H10'
  | 'H11';

export type UserAreaMode = 'estudante' | 'educador';

export type SubscriptionStatus = 'trialing' | 'active' | 'expired' | 'canceled';

export type SchoolShift = '' | 'Manhã' | 'Tarde' | 'Integral';

export type StudentCreatorRole = 'teacher' | 'parent';

export type ReadingBankCategory =
  | 'silabas_simples'
  | 'monossilabas'
  | 'dissilabas'
  | 'trissilabas'
  | 'polissilabas'
  | 'frases_curtas'
  | 'pequenos_textos';

export interface BnccSkill {
  code: string;
  axis: string;
  knowledgeObject: string;
  description: string;
  bimesters: BimesterNumber[];
  order: number;
}

export interface ReadingBankItem {
  id: string;
  text: string;
  syllables?: string;
  genre?: string;
  promptKey: string;
}

export interface ReadingBank {
  id: string;
  ownerId: string;
  isSystemSeed: boolean;
  name: string;
  category: ReadingBankCategory;
  bnccCodes: string[];
  items: ReadingBankItem[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserAccountProfile {
  uid: string;
  email: string;
  displayName: string;
  accountRole: AccountRole;
  linkedStudentId: string;
  linkedTeacherId: string;
  trialStartedAt: string;
  trialEndsAt: string;
  subscriptionStatus: SubscriptionStatus;
  subscriptionPlan: string;
  childOnboardingDone: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthorizedTeacher {
  email: string;
  name: string;
  school: string;
  addedBy: string;
  createdAt: string;
}

export type FontScale = 'normal' | 'large' | 'xlarge';

export interface InclusiveSettings {
  uppercaseOnly: boolean;
  slowSpeech: boolean;
  highContrast: boolean;
  autoRead: boolean;
  fontScale?: FontScale;
  reducedMotion?: boolean;
  adaptedMode?: boolean;
}

export interface WorldStars {
  floresta: number;
  ilha: number;
  reino: number;
  trem: number;
  vila: number;
  castelo: number;
}

export type EnrollmentSource =
  | 'class_code'
  | 'teacher_email'
  | 'teacher_manual'
  | 'legacy_approval';

export interface PreEnrollment {
  id: string;
  teacherOwnerId: string;
  teacherName: string;
  classId: string;
  classCode: string;
  turma: string;
  turno: SchoolShift;
  gradeYear: GradeYear;
  gradeLevel: GradeYear;
  familyEmail: string;
  studentName: string;
  status: 'pending' | 'consumed' | 'revoked';
  consumedStudentId: string;
  consumedByUid: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudentProfile {
  id: string;
  ownerId: string;
  parentUid: string;
  createdByRole: StudentCreatorRole;
  familyEmail: string;
  name: string;
  studentName?: string;
  turma: string;
  classId?: string;
  turno: SchoolShift;
  gradeYear?: GradeYear;
  gradeLevel?: GradeYear;
  enrollmentStatus?: EnrollmentStatus;
  enrollmentSource?: EnrollmentSource;
  classCodeUsed?: string;
  enrollmentReviewedAt?: string;
  approvedAt?: string;
  approvedBy?: string;
  phase: LiteracyPhase;
  stars: number;
  totalStarsEarned: number;
  avatarId: string;
  ownedItems: string[];
  badges: string[];
  worldStars: WorldStars;
  difficultyLevel: 1 | 2 | 3;
  inclusiveSettings: InclusiveSettings;
  createdAt: string;
  updatedAt: string;
}

export interface AttemptLog {
  id: string;
  ownerId: string;
  parentUid: string;
  familyEmail: string;
  studentId: string;
  studentName: string;
  territory: TerritoryId;
  bnccCode: string;
  score: number;
  totalQuestions: number;
  starsEarned: number;
  difficulty: 1 | 2 | 3;
  missedTopics: string[];
  createdAt: string;
}

export interface ReadingEntry {
  id: string;
  ownerId: string;
  parentUid: string;
  familyEmail: string;
  studentId: string;
  dateKey: string;
  completedWords: string[];
  completedCount: number;
  starsAwarded: number;
  updatedAt: string;
}

export interface VoiceClip {
  id: string;
  ownerId: string;
  promptKey: string;
  label: string;
  mimeType: string;
  audioDataUrl: string;
  recordedBy: string;
  updatedAt: string;
}

export interface DiagnosticSurvey {
  id: string;
  ownerId: string;
  familyEmail: string;
  studentId: string;
  studentName: string;
  bimester: BimesterNumber;
  hypothesis: DiagnosticHypothesis;
  semanticField: string;
  wordsWritten: {
    polissilaba: string;
    trissilaba: string;
    dissilaba: string;
    monossilaba: string;
  };
  sentenceWritten: string;
  notes: string;
  updatedAt: string;
}

export interface FluencyRecord {
  id: string;
  ownerId: string;
  parentUid: string;
  familyEmail: string;
  studentId: string;
  studentName: string;
  notebookTitle: string;
  promptText: string;
  mimeType: string;
  audioDataUrl: string;
  fluencyLevel: FluencyLevel;
  wordsCorrect: number;
  teacherFeedback: string;
  createdAt: string;
  updatedAt: string;
}

export interface TerritoryMeta {
  id: TerritoryId;
  order: number;
  title: string;
  subtitle: string;
  emoji: string;
  bimesters: BimesterNumber[];
  cncaCycle: string;
  bnccCode: string;
  saebDescriptors: string;
  phonicFocus: string;
  bnccDescription: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  badgeName: string;
  badgeEmoji: string;
  missionTitle: string;
}

export interface PhonemeCard {
  id: string;
  grapheme: string;
  phonemeNotation: string;
  block: BimesterNumber;
  blockLabel: string;
  soundCue: string;
  spokenSound: string;
  articulationTip: string;
  emoji: string;
  exampleWord: string;
  exampleSyllables: string;
  promptKey: string;
}

export interface MarketItem {
  id: string;
  name: string;
  category: 'avatar' | 'adesivo' | 'tema' | 'figurinha';
  emoji: string;
  price: number;
  description: string;
  theme?: string;
  curiosity?: string;
}

export interface ReadingWord {
  word: string;
  syllables: string[];
  emoji: string;
  tip: string;
  promptKey: string;
}

export interface ReadingNotebookDay {
  id: string;
  bimester: BimesterNumber;
  cncaCycle: string;
  title: string;
  subtitle: string;
  phonicFocus: string;
  words: ReadingWord[];
}

export interface FluencyTimedTest {
  id: string;
  ownerId: string;
  parentUid: string;
  familyEmail: string;
  studentId: string;
  studentName: string;
  bankId: string;
  bankName: string;
  category: ReadingBankCategory;
  letterStyle: 'bastao' | 'imprensa' | 'cursiva';
  durationSeconds: number;
  wordsCorrect: number;
  wordsWithDifficulty: number;
  ppm: number;
  accuracyPercent: number;
  goalMet: boolean;
  difficultWords: string[];
  createdAt: string;
}

export type DiagnosticValidationStatus = 'pendente' | 'validado';

export interface DiagnosticSession {
  id: string;
  ownerId: string;
  parentUid: string;
  familyEmail: string;
  studentId: string;
  studentName: string;
  bimester: BimesterNumber;
  semanticField: string;
  targetWords: {
    polissilaba: string;
    trissilaba: string;
    dissilaba: string;
    monossilaba: string;
  };
  targetSentence: string;
  wordsWritten: {
    polissilaba: string;
    trissilaba: string;
    dissilaba: string;
    monossilaba: string;
  };
  sentenceWritten: string;
  suggestedHypothesis: DiagnosticHypothesis;
  suggestedReason: string;
  validatedHypothesis: DiagnosticHypothesis;
  validationStatus: DiagnosticValidationStatus;
  teacherNotes: string;
  bnccCodes: string[];
  createdAt: string;
  updatedAt: string;
}

export type PedagogicalPlanScope = 'anual' | 'bimestral' | 'semanal';
export type PedagogicalPlanStatus = 'planejado' | 'em_andamento' | 'concluido';

export interface PedagogicalPlan {
  id: string;
  ownerId: string;
  scope: PedagogicalPlanScope;
  title: string;
  bimester: 0 | BimesterNumber;
  periodLabel: string;
  startDate: string;
  endDate: string;
  bnccCodes: string[];
  objectives: string;
  activities: string;
  linkedBankIds: string[];
  resourcesNotes: string;
  notes: string;
  visibleToParents: boolean;
  familyGuidance: string;
  status: PedagogicalPlanStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PedagogicalPlanAttachment {
  id: string;
  ownerId: string;
  planId: string;
  scope: PedagogicalPlanScope;
  schoolYear: number;
  bimester: 0 | BimesterNumber;
  weekLabel: string;
  turma: string;
  title: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  chunkCount: number;
  bnccCodes: string[];
  internalNotes: string;
  visibleToParents: boolean;
  familyGuidance: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface SharedParentPlan {
  id: string;
  ownerId: string;
  scope: 'bimestral' | 'semanal';
  title: string;
  bimester: BimesterNumber;
  periodLabel: string;
  startDate: string;
  endDate: string;
  bnccCodes: string[];
  objectives: string;
  familyGuidance: string;
  status: PedagogicalPlanStatus;
  updatedAt: string;
}

export interface SharedParentAttachment {
  id: string;
  ownerId: string;
  planId: string;
  scope: 'bimestral' | 'semanal';
  schoolYear: number;
  bimester: BimesterNumber;
  weekLabel: string;
  turma: string;
  title: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  chunkCount: number;
  bnccCodes: string[];
  familyGuidance: string;
  version: number;
  updatedAt: string;
}

export type LockedActivityVisibility = 'locked_visible' | 'hidden';

export interface BimesterReleaseConfig {
  id: string;
  ownerId: string;
  turma: string;
  lockedVisibility: LockedActivityVisibility;
  releasedActivities: Record<string, boolean>;
  updatedAt: string;
}

export interface ClassCode {
  code: string;
  ownerId: string;
  teacherName: string;
  turma: string;
  turno: SchoolShift;
  gradeYear?: GradeYear;
  schoolYear?: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EnrollmentRequest {
  id: string;
  classCode: string;
  teacherOwnerId: string;
  teacherName: string;
  turma: string;
  turno: SchoolShift;
  gradeYear: GradeYear;
  schoolYear: number;
  parentUid: string;
  parentName: string;
  parentEmail: string;
  studentName: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedStudentId?: string;
  teacherNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WeeklyMissionAssignment {
  active: boolean;
  title: string;
  territory: TerritoryId;
  note: string;
  dueDate: string;
  updatedAt: string;
}

export type MultiYearActivityType =
  | 'jogo_interativo'
  | 'ditado_magico'
  | 'compreensao_texto'
  | 'producao_revisao'
  | 'fluencia_multifatorial'
  | 'sondagem_formativa';

export type FluencyExpressivenessLevel =
  | 'em_desenvolvimento'
  | 'adequada'
  | 'expressiva';

export interface MultiYearFluencyMetrics {
  /** Velocidade observada (apenas um dos indicadores — sem meta fixa obrigatória única) */
  ppm: number;
  accuracyPercent: number;
  expressiveness: FluencyExpressivenessLevel;
  comprehensionPercent: number;
}

export type MissionQuestionKind =
  | 'multipla_escolha'
  | 'ditado'
  | 'ordenacao'
  | 'producao_guiada'
  | 'fluencia_leitura';

export interface MissionQuestion {
  id: string;
  kind: MissionQuestionKind;
  prompt: string;
  /** Texto auxiliar opcional lido pelo TTS */
  spokenPrompt?: string;
  /** Apoio visual/dica exibida especialmente no modo adaptado */
  adaptedHint?: string;
  /** Alternativas para múltipla escolha (ou apoio no modo adaptado para ditado) */
  options?: string[];
  /** Resposta esperada (texto exato para múltipla escolha/ditado ou frase ordenada) */
  expectedAnswer?: string;
  /** Peças embaralhadas para ordenação de sílabas/palavras/frases */
  orderTokens?: string[];
  /** Texto curto para leitura fluente (quando kind === 'fluencia_leitura') */
  readingPassage?: string;
  /** Critérios observáveis de produção/revisão textual */
  writingChecklist?: string[];
  /** Explicação acolhedora da Lumi após responder */
  feedback: string;
}

export interface MultiYearMission {
  /** Código único no padrão AM-[ANO]-F[FASE]-M[NUMERO] */
  missionCode: string;
  gradeYear: GradeYear;
  phaseNumber: number;
  bimester: BimesterNumber;
  title: string;
  subtitle: string;
  activityType: MultiYearActivityType;
  bnccCodes: string[];
  saebCodes: string[];
  cncaCodes?: string[];
  /** Texto-base da atividade (para compreensão, interpretação, fluência ou revisão) */
  baseText?: {
    title: string;
    genre: string;
    body: string;
    sourceNote?: string;
  };
  estimatedMinutes: number;
  starsReward: number;
  questions: MissionQuestion[];
}

export interface MissionAttemptRecord {
  id: string;
  ownerId: string;
  parentUid: string;
  familyEmail: string;
  studentId: string;
  studentName: string;
  missionCode: string;
  gradeYear: GradeYear;
  phaseNumber: number;
  bimester: BimesterNumber;
  activityType: MultiYearActivityType;
  bnccCodes: string[];
  saebCodes: string[];
  score: number;
  totalQuestions: number;
  starsEarned: number;
  indicatorId: LearningIndicatorId;
  fluencyMetrics?: MultiYearFluencyMetrics;
  writtenResponse?: string;
  adaptedModeUsed: boolean;
  source: 'digital' | 'impresso';
  teacherNote?: string;
  createdAt: string;
}

export type RecompositionAssignmentStatus = 'ativa' | 'concluida';

/**
 * Atribuição pontual e privada de uma missão no Portal da Recomposição das Aprendizagens.
 * ID determinístico no Firestore: `${studentId}__${missionCode}`.
 * Nunca altera o gradeYear do aluno nem retira estrelas/medalhas conquistadas.
 */
export interface RecompositionAssignment {
  id: string;
  ownerId: string;
  parentUid: string;
  familyEmail: string;
  studentId: string;
  studentName: string;
  studentGradeYear: GradeYear;
  missionCode: string;
  targetGradeYear: GradeYear;
  phaseNumber: number;
  bimester: BimesterNumber;
  missionTitle: string;
  reason: string;
  source: 'diagnostico_validado' | 'recomendacao_docente';
  status: RecompositionAssignmentStatus;
  createdAt: string;
  updatedAt: string;
}

export type AdaptiveRecommendationKind = 'reforco_recomposicao' | 'novo_desafio';

export interface AdaptiveRecommendation {
  kind: AdaptiveRecommendationKind;
  missionCode: string;
  targetGradeYear: GradeYear;
  missionTitle: string;
  bnccCodes: string[];
  reason: string;
  requiresTeacherApproval: boolean;
}

/**
 * Registro privado de intervenção pedagógica da professora (por aluno ou turma).
 */
export interface PedagogicalIntervention {
  id: string;
  ownerId: string;
  scope: 'aluno' | 'turma';
  studentId?: string;
  studentName?: string;
  turma: string;
  gradeYear: GradeYear;
  date: string; // YYYY-MM-DD
  focusSkill: string;
  indicatorBefore?: LearningIndicatorId;
  notes: string;
  createdAt: string;
}

export type AppView =
  | 'mapa'
  | 'fonico'
  | 'tracado'
  | 'missao'
  | 'caderno'
  | 'fluencia'
  | 'diagnostico'
  | 'mercadinho'
  | 'familia'
  | 'professor'
  | 'impressas';
