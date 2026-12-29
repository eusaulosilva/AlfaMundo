import { useEffect, useState } from "react";
import {
  BarChart3,
  BookMarked,
  CalendarRange,
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Headphones,
  Link2,
  LockOpen,
  Mail,
  MessageCircle,
  Mic,
  Plus,
  Printer,
  Send,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import {
  buildEmptyTeacherReleaseDoc,
  type TeacherReleaseSettingsDoc,
} from "../data/activityCatalog";
import type { SheetKind } from "./PrintableStudio";
import {
  generatePedagogicalInterventions,
  PHASE_LABELS,
  TERRITORIES,
  TERRITORY_MAP,
} from "../data/curriculum";
import type { PedagogicalPlanInput } from "../lib/firestoreStore";
import { formatFriendlyError, type LetterStyle } from "../lib/literacyFormat";
import type { NeuralTtsStatus } from "../lib/speech";
import { buildFamilyWhatsAppSummary } from "../lib/whatsappSummary";
import {
  ALL_GRADE_YEARS,
} from "../data/pedagogicalCatalog";
import type {
  AttemptLog,
  AuthorizedTeacher,
  BimesterNumber,
  BnccSkill,
  ClassCode,
  DiagnosticHypothesis,
  DiagnosticSession,
  DiagnosticSurvey,
  EnrollmentRequest,
  FluencyLevel,
  FluencyRecord,
  FluencyTimedTest,
  GradeYear,
  LearningIndicatorId,
  LiteracyPhase,
  MissionAttemptRecord,
  MultiYearMission,
  PedagogicalIntervention,
  PedagogicalPlan,
  PedagogicalPlanAttachment,
  ReadingBank,
  ReadingBankCategory,
  PreEnrollment,
  ReadingBankItem,
  ReadingEntry,
  RecompositionAssignment,
  SchoolShift,
  StudentProfile,
  TerritoryId,
  VoiceClip,
} from "../types/alfamundo";
import { BimesterReleaseManager } from "./BimesterReleaseManager";
import { ClassCodeManager } from "./ClassCodeManager";
import { ClassReportPdf } from "./ClassReportPdf";
import { PedagogicalPlanner } from "./PedagogicalPlanner";
import type { PlanAttachmentUploadPayload } from "./PlanAttachmentsManager";
import { StudentReportPdf } from "./StudentReportPdf";
import { WordBankManager } from "./WordBankManager";
import { TeacherEnrollmentQueue } from "./teacher/TeacherEnrollmentQueue";
import { TeacherFluencyTab } from "./teacher/TeacherFluencyTab";
import { TeacherMultiYearOperationsPanel } from "./teacher/TeacherMultiYearOperationsPanel";
import { TeacherRecompositionPanel } from "./teacher/TeacherRecompositionPanel";
import { TeacherSaebTab } from "./teacher/TeacherSaebTab";
import { TeacherSondagemTab } from "./teacher/TeacherSondagemTab";
import { TeacherVoiceStudioTab } from "./teacher/TeacherVoiceStudioTab";

interface TeacherDashboardProps {
  isSignedIn: boolean;
  isAdmin: boolean;
  teacherName: string;
  currentUserUid?: string;
  bnccSkillsCount?: number;
  readingBanksCount?: number;
  bnccSkills: BnccSkill[];
  readingBanks: ReadingBank[];
  fluencyTimedTests: FluencyTimedTest[];
  diagnosticSessions: DiagnosticSession[];
  letterStyle: LetterStyle;
  showReadingGuides: boolean;
  onChangeLetterStyle: (style: LetterStyle) => void;
  onToggleReadingGuides: () => void;
  students: StudentProfile[];
  activeStudent: StudentProfile;
  attemptLogs: AttemptLog[];
  readingEntries: ReadingEntry[];
  surveys: DiagnosticSurvey[];
  fluencyRecords: FluencyRecord[];
  voiceClips: Record<string, VoiceClip>;
  authorizedTeachers: AuthorizedTeacher[];
  onSelectStudent: (studentId: string) => void;
  onCreateStudent: (input: {
    name: string;
    turma: string;
    turno: SchoolShift;
    gradeYear: GradeYear;
    phase: LiteracyPhase;
    familyEmail: string;
  }) => Promise<void>;
  onBatchCreateStudents?: (input: {
    rawNames: string;
    turma: string;
    turno: SchoolShift;
    gradeYear: GradeYear;
    phase: LiteracyPhase;
  }) => Promise<number>;
  onUpdatePhase: (studentId: string, phase: LiteracyPhase) => Promise<void>;
  onUpdateFamilyEmail: (studentId: string, familyEmail: string) => Promise<void>;
  onTransferStudentClass?: (
    studentId: string,
    input: { turma: string; turno: SchoolShift; gradeYear: GradeYear }
  ) => Promise<void>;
  onRemoveStudentEnrollment?: (studentId: string) => Promise<void>;
  onReactivateStudentEnrollment?: (studentId: string, gradeYear?: GradeYear) => Promise<void>;
  onDeleteStudent: (studentId: string) => Promise<void>;
  onAddAuthorizedTeacher: (input: { email: string; name: string; school: string }) => Promise<void>;
  onRemoveAuthorizedTeacher: (email: string) => Promise<void>;
  onSaveSurvey: (input: {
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
  }) => Promise<void>;
  onSaveDiagnosticSession: (input: {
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
  }) => Promise<void>;
  onValidateDiagnosticSession: (
    sessionId: string,
    input: {
      validatedHypothesis: DiagnosticHypothesis;
      teacherNotes: string;
      syncStudentId?: string;
      syncPhase?: LiteracyPhase;
    }
  ) => Promise<void>;
  onDeleteDiagnosticSession: (sessionId: string) => Promise<void>;
  onReviewFluency: (
    recordId: string,
    input: { fluencyLevel: FluencyLevel; wordsCorrect: number; teacherFeedback: string }
  ) => Promise<void>;
  onDeleteFluency: (recordId: string) => Promise<void>;
  onSaveTimedFluencyTest: (result: {
    bankId: string;
    bankName: string;
    category: ReadingBankCategory;
    letterStyle: LetterStyle;
    durationSeconds: number;
    wordsCorrect: number;
    wordsWithDifficulty: number;
    ppm: number;
    accuracyPercent: number;
    difficultWords: string[];
  }) => Promise<void>;
  onDeleteTimedFluencyTest: (testId: string) => Promise<void>;
  onCreateReadingBank: (input: {
    name: string;
    category: ReadingBankCategory;
    bnccCodes: string[];
    items: ReadingBankItem[];
    active: boolean;
  }) => Promise<void>;
  onUpdateReadingBank: (
    bankId: string,
    input: {
      name: string;
      category: ReadingBankCategory;
      bnccCodes: string[];
      items: ReadingBankItem[];
      active: boolean;
    }
  ) => Promise<void>;
  onToggleReadingBankActive: (bankId: string, active: boolean) => Promise<void>;
  onDeleteReadingBank: (bankId: string) => Promise<void>;
  pedagogicalPlans: PedagogicalPlan[];
  planAttachments: PedagogicalPlanAttachment[];
  releaseDoc: TeacherReleaseSettingsDoc | null;
  neuralTtsStatus: NeuralTtsStatus;
  controlledTab?: TeacherTabId;
  onChangeTab?: (tab: TeacherTabId) => void;
  onCreatePedagogicalPlan: (input: PedagogicalPlanInput) => Promise<void>;
  onUpdatePedagogicalPlan: (planId: string, input: PedagogicalPlanInput) => Promise<void>;
  onDeletePedagogicalPlan: (planId: string) => Promise<void>;
  onUploadPlanAttachment: (payload: PlanAttachmentUploadPayload) => Promise<void>;
  onReplacePlanAttachmentFile: (
    attachment: PedagogicalPlanAttachment,
    input: { fileName: string; mimeType: string; sizeBytes: number; chunks: string[] }
  ) => Promise<void>;
  onUpdatePlanAttachmentSharing: (
    attachment: PedagogicalPlanAttachment,
    input: { visibleToParents: boolean; familyGuidance: string }
  ) => Promise<void>;
  onDeletePlanAttachment: (attachment: PedagogicalPlanAttachment) => Promise<void>;
  onLoadPlanAttachmentChunks: (attachmentId: string, expectedChunks: number) => Promise<string[]>;
  onSaveReleaseDoc: (nextDoc: TeacherReleaseSettingsDoc) => Promise<void>;
  classCodes: ClassCode[];
  enrollmentRequests?: EnrollmentRequest[];
  missionAttempts?: MissionAttemptRecord[];
  recompositionAssignments?: RecompositionAssignment[];
  pedagogicalInterventions?: PedagogicalIntervention[];
  onRecordManualPrintAttempt?: (input: {
    student: StudentProfile;
    mission: MultiYearMission;
    indicatorId: LearningIndicatorId;
    score: number;
    starsEarned: number;
    teacherNote: string;
  }) => Promise<void>;
  onCreateIntervention?: (input: {
    scope: 'aluno' | 'turma';
    studentId?: string;
    studentName?: string;
    turma: string;
    gradeYear: GradeYear;
    date: string;
    focusSkill: string;
    indicatorBefore?: LearningIndicatorId;
    notes: string;
  }) => Promise<void>;
  onDeleteIntervention?: (id: string) => Promise<void>;
  onAssignRecompositionMission?: (
    student: StudentProfile,
    mission: MultiYearMission,
    options: { reason: string; source: 'diagnostico_validado' | 'recomendacao_docente' }
  ) => Promise<void>;
  onRemoveRecompositionAssignment?: (assignmentId: string) => Promise<void>;
  onApproveEnrollmentRequest?: (request: EnrollmentRequest) => Promise<void>;
  onRejectEnrollmentRequest?: (requestId: string, note?: string) => Promise<void>;
  preEnrollments?: PreEnrollment[];
  onCreatePreEnrollmentByEmail?: (input: {
    familyEmail: string;
    studentName?: string;
    turma: string;
    turno: SchoolShift;
    gradeYear: GradeYear;
    classCode?: string;
  }) => Promise<{ mode: 'direct_student' | 'pre_enrollment'; id: string }>;
  onRevokePreEnrollment?: (preEnrollmentId: string) => Promise<void>;
  onCreateClassCode: (input: {
    teacherName: string;
    turma: string;
    turno: SchoolShift;
    gradeYear: GradeYear;
    schoolYear: number;
  }) => Promise<string>;
  onRegenerateClassCode?: (code: ClassCode) => Promise<string>;
  onUpdateClassCodeTeacherName?: (code: string, teacherName: string) => Promise<void>;
  onToggleClassCodeActive: (code: string, active: boolean) => Promise<void>;
  onDeleteClassCode: (code: string) => Promise<void>;
  onSaveVoiceClip: (input: {
    promptKey: string;
    label: string;
    mimeType: string;
    audioDataUrl: string;
    recordedBy: string;
  }) => Promise<void>;
  onDeleteVoiceClip: (clipId: string) => Promise<void>;
  onOpenPrintables: (preset?: SheetKind) => void;
  onRequireSignIn: () => Promise<void>;
}

export type TeacherTabId =
  | 'turma'
  | 'planejamento'
  | 'bimestres'
  | 'bancos'
  | 'fluencia'
  | 'saeb'
  | 'sondagem'
  | 'voz';

export function TeacherDashboard({
  isSignedIn,
  isAdmin,
  teacherName,
  currentUserUid,
  bnccSkillsCount = 17,
  readingBanksCount = 7,
  bnccSkills,
  readingBanks,
  fluencyTimedTests,
  diagnosticSessions,
  pedagogicalPlans,
  planAttachments,
  releaseDoc,
  neuralTtsStatus,
  controlledTab,
  onChangeTab,
  letterStyle,
  showReadingGuides,
  onChangeLetterStyle,
  onToggleReadingGuides,
  students,
  activeStudent,
  attemptLogs,
  readingEntries,
  surveys,
  fluencyRecords,
  voiceClips,
  authorizedTeachers,
  onSelectStudent,
  onCreateStudent,
  onBatchCreateStudents,
  onUpdatePhase,
  onUpdateFamilyEmail,
  onTransferStudentClass,
  onRemoveStudentEnrollment,
  onReactivateStudentEnrollment,
  onDeleteStudent,
  onAddAuthorizedTeacher,
  onRemoveAuthorizedTeacher,
  onSaveSurvey,
  onSaveDiagnosticSession,
  onValidateDiagnosticSession,
  onDeleteDiagnosticSession,
  onReviewFluency,
  onDeleteFluency,
  onSaveTimedFluencyTest,
  onDeleteTimedFluencyTest,
  onCreateReadingBank,
  onUpdateReadingBank,
  onToggleReadingBankActive,
  onDeleteReadingBank,
  onCreatePedagogicalPlan,
  onUpdatePedagogicalPlan,
  onDeletePedagogicalPlan,
  onUploadPlanAttachment,
  onReplacePlanAttachmentFile,
  onUpdatePlanAttachmentSharing,
  onDeletePlanAttachment,
  onLoadPlanAttachmentChunks,
  onSaveReleaseDoc,
  classCodes,
  enrollmentRequests = [],
  missionAttempts = [],
  recompositionAssignments = [],
  pedagogicalInterventions = [],
  onRecordManualPrintAttempt,
  onCreateIntervention,
  onDeleteIntervention,
  onAssignRecompositionMission,
  onRemoveRecompositionAssignment,
  onApproveEnrollmentRequest,
  onRejectEnrollmentRequest,
  preEnrollments = [],
  onCreatePreEnrollmentByEmail,
  onRevokePreEnrollment,
  onCreateClassCode,
  onRegenerateClassCode,
  onUpdateClassCodeTeacherName,
  onToggleClassCodeActive,
  onDeleteClassCode,
  onSaveVoiceClip,
  onDeleteVoiceClip,
  onOpenPrintables,
  onRequireSignIn,
}: TeacherDashboardProps) {
  const [internalTab, setInternalTab] = useState<TeacherTabId>('turma');
  const tab = controlledTab ?? internalTab;
  const setTab = (next: TeacherTabId) => {
    setInternalTab(next);
    onChangeTab?.(next);
  };
  const [reportStudent, setReportStudent] = useState<StudentProfile | null>(null);
  const [showClassReport, setShowClassReport] = useState(false);
  const [whatsAppCopiedId, setWhatsAppCopiedId] = useState<string | null>(null);
  const [confirmDeleteStudentId, setConfirmDeleteStudentId] = useState<string | null>(null);
  const [deletingStudentId, setDeletingStudentId] = useState<string | null>(null);
  const [transferStudentId, setTransferStudentId] = useState<string | null>(null);
  const [transferGradeYear, setTransferGradeYear] = useState<GradeYear>(1);
  const [transferTurma, setTransferTurma] = useState('1º Ano A');
  const [transferTurno, setTransferTurno] = useState<SchoolShift>('Manhã');
  const [transferring, setTransferring] = useState(false);
  const [turmaFilter, setTurmaFilter] = useState<string>('todas');
  const [studentAddMode, setStudentAddMode] = useState<'single' | 'email' | 'batch'>('single');
  const [batchRawNames, setBatchRawNames] = useState('');
  const [batchNotice, setBatchNotice] = useState<string | null>(null);
  const [emailEnrollNotice, setEmailEnrollNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [newName, setNewName] = useState('');
  const [newGradeYear, setNewGradeYear] = useState<GradeYear>(1);
  const [newTurma, setNewTurma] = useState('1º Ano A');
  const [newTurno, setNewTurno] = useState<SchoolShift>('Manhã');
  const [newPhase, setNewPhase] = useState<LiteracyPhase>('silabico');
  const [newFamilyEmail, setNewFamilyEmail] = useState('');
  const [creating, setCreating] = useState(false);
  const [familyEmailDraft, setFamilyEmailDraft] = useState(activeStudent.familyEmail || '');
  const [savingEmail, setSavingEmail] = useState(false);

  // Weekly Mission ("Missão da Professora para esta Semana") editor state
  const [weeklyActive, setWeeklyActive] = useState(Boolean(releaseDoc?.weeklyMission?.active));
  const [weeklyTitle, setWeeklyTitle] = useState(
    releaseDoc?.weeklyMission?.title || 'Semana das Letras e Sílabas!'
  );
  const [weeklyTerritory, setWeeklyTerritory] = useState<TerritoryId>(
    releaseDoc?.weeklyMission?.territory || 'floresta'
  );
  const [weeklyNote, setWeeklyNote] = useState(
    releaseDoc?.weeklyMission?.note || 'Jogue 1 rodada e leia 5 palavras com a família.'
  );
  const [weeklyDueDate, setWeeklyDueDate] = useState(releaseDoc?.weeklyMission?.dueDate || '');
  const [savingWeekly, setSavingWeekly] = useState(false);
  const [weeklyNotice, setWeeklyNotice] = useState<string | null>(null);

  useEffect(() => {
    const wm = releaseDoc?.weeklyMission;
    if (!wm) return;
    setWeeklyActive(Boolean(wm.active));
    setWeeklyTitle(wm.title);
    setWeeklyTerritory(wm.territory);
    setWeeklyNote(wm.note);
    setWeeklyDueDate(wm.dueDate);
  }, [releaseDoc?.weeklyMission]);

  const handleCopyWhatsApp = async (st: StudentProfile) => {
    const summary = buildFamilyWhatsAppSummary({
      student: st,
      teacherName,
      logs: attemptLogs,
      timedTests: fluencyTimedTests,
      readingEntries,
    });
    try {
      await navigator.clipboard.writeText(summary);
      setWhatsAppCopiedId(st.id);
      window.setTimeout(() => setWhatsAppCopiedId((prev) => (prev === st.id ? null : prev)), 2500);
    } catch {
      window.prompt('Copie o resumo pronto para o WhatsApp da família:', summary);
    }
  };

  const handleSaveWeeklyMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn || !currentUserUid) {
      await onRequireSignIn();
      return;
    }
    setSavingWeekly(true);
    setWeeklyNotice(null);
    try {
      const baseDoc = releaseDoc || buildEmptyTeacherReleaseDoc(currentUserUid);
      await onSaveReleaseDoc({
        ...baseDoc,
        weeklyMission: {
          active: weeklyActive,
          title: weeklyTitle.trim().slice(0, 80) || 'Missão da Semana',
          territory: weeklyTerritory,
          note: weeklyNote.trim().slice(0, 200),
          dueDate: weeklyDueDate,
          updatedAt: new Date().toISOString(),
        },
        updatedAt: new Date().toISOString(),
      });
      setWeeklyNotice(
        weeklyActive
          ? '🌟 Missão da Semana publicada! Já aparece destacada no Mapa das crianças.'
          : 'Missão da Semana pausada.'
      );
    } finally {
      setSavingWeekly(false);
    }
  };


  const roster = students.length > 0 ? students : [activeStudent];
  const uniqueTurmas = Array.from(new Set(roster.map((s) => s.turma)));
  const filteredRoster =
    turmaFilter === "todas" ? roster : roster.filter((s) => s.turma === turmaFilter);

  const studentLogs = attemptLogs.filter((l) => l.studentId === activeStudent.id);
  const studentReadingCount = readingEntries
    .filter((e) => e.studentId === activeStudent.id)
    .reduce((acc, e) => acc + e.completedCount, 0);
  const pendingDiagnosticCount = diagnosticSessions.filter(
    (s) => s.validationStatus === "pendente"
  ).length;
  const pendingFluencyCount = fluencyRecords.filter((r) => r.fluencyLevel === "pendente").length;
  const interventions = generatePedagogicalInterventions(activeStudent, attemptLogs);

  useEffect(() => {
    setFamilyEmailDraft(activeStudent.familyEmail || '');
  }, [activeStudent.id, activeStudent.familyEmail]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      await onCreateStudent({
        name: newName.trim(),
        turma: newTurma.trim() || `${newGradeYear}º Ano A`,
        turno: newTurno,
        gradeYear: newGradeYear,
        phase: newPhase,
        familyEmail: newFamilyEmail.trim(),
      });
      setNewName('');
      setNewFamilyEmail('');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-w-0 max-w-full space-y-6">
      {/* Executive Educator Header */}
      <section className="rounded-3xl border-2 border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
              <GraduationCap className="h-3.5 w-3.5" />
              Área do Educador • Professora Kátia Valeria Rocha • 1º ao 5º Ano EF
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Gestão Pedagógica BNCC & SAEB / CNCA
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Acompanhe o domínio das trilhas do 1º ao 5º ano, registre sondagens bimestrais, ouça a
              fluência leitora dos alunos e emita o boletim pedagógico A4.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenPrintables('boletim')}
              className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-amber-600"
            >
              <Printer className="h-4 w-4" />
              Boletim Individual A4
            </button>
            <button
              type="button"
              onClick={() => onOpenPrintables('silabas')}
              className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-slate-800"
            >
              <Printer className="h-4 w-4" />
              Fichas Impressas
            </button>
          </div>
        </div>

        {/* Executive KPI Summary Strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
            <p className="text-[11px] font-bold text-slate-500">Estudantes na Turma</p>
            <p className="font-display text-2xl font-bold text-slate-900">{roster.length}</p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3.5">
            <p className="text-[11px] font-bold text-emerald-800">Missões Registradas</p>
            <p className="font-display text-2xl font-bold text-emerald-900">
              {attemptLogs.length + missionAttempts.length}
            </p>
          </div>
          <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-3.5">
            <p className="text-[11px] font-bold text-sky-800">Diagnósticos & Sondagens</p>
            <p className="font-display text-2xl font-bold text-sky-900">
              {diagnosticSessions.length + surveys.length}
            </p>
          </div>
          <div className="rounded-2xl border border-rose-100 bg-rose-50/70 p-3.5">
            <p className="text-[11px] font-bold text-rose-800">Leituras p/ Ouvir</p>
            <p className="font-display text-2xl font-bold text-rose-900">{pendingFluencyCount}</p>
          </div>
          <div className="col-span-2 rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 sm:col-span-1">
            <p className="text-[11px] font-bold text-amber-900">Base BNCC (1º–5º)</p>
            <p className="font-display text-lg font-bold text-amber-950">
              {bnccSkillsCount} hab. • {readingBanksCount} bancos
            </p>
          </div>
        </div>

        {/* 8 Clean Educator Tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {[
            { id: 'turma', label: 'Turma & Intervenções', icon: BarChart3 },
            {
              id: 'planejamento',
              label: `Planejamento BNCC (${pedagogicalPlans.length + planAttachments.length})`,
              icon: CalendarRange,
            },
            {
              id: 'bimestres',
              label: 'Liberação Bimestral',
              icon: LockOpen,
            },
            { id: 'bancos', label: `Bancos de Palavras (${readingBanks.length})`, icon: BookMarked },
            {
              id: 'fluencia',
              label: `Fluência & 60 PPM${pendingFluencyCount > 0 ? ` (${pendingFluencyCount})` : ''}`,
              icon: Headphones,
            },
            { id: 'saeb', label: 'Mapa SAEB/CNCA (H01–H11)', icon: FileSpreadsheet },
            {
              id: 'sondagem',
              label: `Diagnóstico & Sondagem${
                pendingDiagnosticCount > 0
                  ? ` (${pendingDiagnosticCount} pendente${pendingDiagnosticCount > 1 ? 's' : ''})`
                  : ''
              }`,
              icon: ClipboardCheck,
            },
            { id: 'voz', label: `Voz & Equipe Docente`, icon: Mic },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as TeacherTabId)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                  tab === item.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: TURMA & INTERVENÇÕES */}
      {tab === 'turma' && (
        <div className="grid min-w-0 gap-6 lg:grid-cols-3">
          {/* Left column: Student roster & create form */}
          <div className="min-w-0 space-y-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                  <UserPlus className="h-5 w-5 text-amber-600" />
                  Cadastrar Estudante
                </h3>
                <div className="inline-flex rounded-xl bg-slate-100 p-0.5 text-[11px] font-extrabold">
                  <button
                    type="button"
                    onClick={() => setStudentAddMode('single')}
                    className={`rounded-lg px-2.5 py-1 transition ${
                      studentAddMode === 'single'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-500'
                    }`}
                  >
                    1 aluno
                  </button>
                  {onCreatePreEnrollmentByEmail && (
                    <button
                      type="button"
                      onClick={() => {
                        setStudentAddMode('email');
                        setEmailEnrollNotice(null);
                      }}
                      className={`rounded-lg px-2.5 py-1 transition ${
                        studentAddMode === 'email'
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'text-slate-500'
                      }`}
                    >
                      Por e-mail
                    </button>
                  )}
                  {onBatchCreateStudents && (
                    <button
                      type="button"
                      onClick={() => setStudentAddMode('batch')}
                      className={`rounded-lg px-2.5 py-1 transition ${
                        studentAddMode === 'batch'
                          ? 'bg-amber-500 text-white shadow-2xs'
                          : 'text-slate-500'
                      }`}
                    >
                      Em lote
                    </button>
                  )}
                </div>
              </div>

              {studentAddMode === 'email' && onCreatePreEnrollmentByEmail ? (
                <div className="mt-3 space-y-3">
                  <p className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-[11px] font-semibold text-indigo-950">
                    <strong>Adicionar aluno por e-mail:</strong> informe o e-mail da família para
                    liberar imediatamente o acesso na turma escolhida. Se o nome ficar em branco, a
                    criança/responsável informará apenas o nome ao entrar (sem precisar de código).
                  </p>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!newFamilyEmail.trim()) return;
                      if (!isSignedIn) {
                        await onRequireSignIn();
                        return;
                      }
                      setCreating(true);
                      setEmailEnrollNotice(null);
                      try {
                        const targetTurma = newTurma.trim() || `${newGradeYear}º Ano A`;
                        const matchedCode = classCodes.find(
                          (c) => c.active && c.turma.trim().toLowerCase() === targetTurma.toLowerCase()
                        )?.code;
                        const res = await onCreatePreEnrollmentByEmail({
                          familyEmail: newFamilyEmail.trim().toLowerCase(),
                          studentName: newName.trim() || undefined,
                          turma: targetTurma,
                          turno: newTurno,
                          gradeYear: newGradeYear,
                          classCode: matchedCode,
                        });
                        setEmailEnrollNotice({
                          type: 'ok',
                          text:
                            res.mode === 'direct_student'
                              ? `✅ Matrícula direta liberada para ${newFamilyEmail.trim().toLowerCase()} em ${targetTurma} (${newGradeYear}º ano)!`
                              : `✅ Pré-matrícula criada para ${newFamilyEmail.trim().toLowerCase()} em ${targetTurma} (${newGradeYear}º ano). Assim que entrar com o e-mail verificado, o acesso será liberado!`,
                        });
                        setNewFamilyEmail('');
                        setNewName('');
                      } catch (err) {
                        setEmailEnrollNotice({
                          type: 'err',
                          text: formatFriendlyError(
                            err,
                            'Não foi possível autorizar este e-mail agora.'
                          ),
                        });
                      } finally {
                        setCreating(false);
                      }
                    }}
                    className="space-y-2.5"
                  >
                    <input
                      type="email"
                      value={newFamilyEmail}
                      onChange={(e) => setNewFamilyEmail(e.target.value)}
                      placeholder="E-mail da família / responsável *"
                      required
                      className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold focus:border-indigo-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Nome completo do estudante (opcional na pré-matrícula)"
                      maxLength={60}
                      className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold focus:border-indigo-500 focus:outline-none"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <select
                        value={newGradeYear}
                        onChange={(e) => {
                          const nextY = Number(e.target.value) as GradeYear;
                          setNewGradeYear(nextY);
                          if (/^[1-5]º Ano/i.test(newTurma.trim())) {
                            setNewTurma(newTurma.trim().replace(/^[1-5]º Ano/i, `${nextY}º Ano`));
                          }
                        }}
                        aria-label="Ano escolar"
                        className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-extrabold text-indigo-900 focus:border-indigo-500 focus:outline-none"
                      >
                        {ALL_GRADE_YEARS.map((y) => (
                          <option key={y} value={y}>
                            {y}º Ano
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={newTurma}
                        onChange={(e) => setNewTurma(e.target.value)}
                        placeholder={`Turma (${newGradeYear}º Ano A)`}
                        maxLength={40}
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold focus:border-indigo-500 focus:outline-none"
                      />
                      <select
                        value={newTurno}
                        onChange={(e) => setNewTurno(e.target.value as SchoolShift)}
                        aria-label="Turno escolar"
                        className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-semibold focus:border-indigo-500 focus:outline-none"
                      >
                        <option value="Manhã">Manhã</option>
                        <option value="Tarde">Tarde</option>
                        <option value="Integral">Integral</option>
                        <option value="">Sem turno</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      disabled={creating}
                      className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      <UserPlus className="h-4 w-4" />
                      {creating ? 'Autorizando...' : 'Adicionar aluno por e-mail'}
                    </button>
                    {emailEnrollNotice && (
                      <p
                        role={emailEnrollNotice.type === 'err' ? 'alert' : 'status'}
                        className={`rounded-xl px-3 py-2 text-[11px] font-bold ${
                          emailEnrollNotice.type === 'err'
                            ? 'bg-rose-50 text-rose-900'
                            : 'bg-emerald-50 text-emerald-900'
                        }`}
                      >
                        {emailEnrollNotice.text}
                      </p>
                    )}
                  </form>

                  {preEnrollments.filter((p) => p.status === 'pending').length > 0 && (
                    <div className="space-y-1.5 border-t border-slate-100 pt-2.5">
                      <p className="text-[11px] font-extrabold text-slate-600">
                        Pré-matrículas aguardando primeiro acesso (
                        {preEnrollments.filter((p) => p.status === 'pending').length})
                      </p>
                      {preEnrollments
                        .filter((p) => p.status === 'pending')
                        .map((pre) => (
                          <div
                            key={pre.id}
                            className="flex items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-slate-50 px-3 py-2 text-[11px]"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-extrabold text-slate-900">
                                {pre.familyEmail}
                              </p>
                              <p className="text-[10px] font-semibold text-slate-500">
                                {pre.turma} ({pre.gradeYear}º ano)
                              </p>
                            </div>
                            {onRevokePreEnrollment && (
                              <button
                                type="button"
                                onClick={() => void onRevokePreEnrollment(pre.id)}
                                className="shrink-0 rounded-lg border border-rose-200 bg-white px-2 py-1 text-[10px] font-extrabold text-rose-700 hover:bg-rose-50"
                              >
                                Revogar
                              </button>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              ) : studentAddMode === 'batch' && onBatchCreateStudents ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!batchRawNames.trim()) return;
                    if (!isSignedIn) {
                      await onRequireSignIn();
                      return;
                    }
                    setCreating(true);
                    setBatchNotice(null);
                    try {
                      const count = await onBatchCreateStudents({
                        rawNames: batchRawNames,
                        turma: newTurma.trim() || `${newGradeYear}º Ano A`,
                        turno: newTurno,
                        gradeYear: newGradeYear,
                        phase: newPhase,
                      });
                      setBatchRawNames('');
                      setBatchNotice(
                        count > 0
                          ? `✅ ${count} estudante(s) cadastrados em ${newTurma || `${newGradeYear}º Ano A`} (${newGradeYear}º ano • matrícula aprovada)!`
                          : 'Nenhum nome válido encontrado (mín. 2 letras por linha).'
                      );
                    } finally {
                      setCreating(false);
                    }
                  }}
                  className="mt-3 space-y-3"
                >
                  <textarea
                    value={batchRawNames}
                    onChange={(e) => setBatchRawNames(e.target.value)}
                    rows={4}
                    placeholder={'Cole a lista de chamada (1 nome por linha):\nAna Clara Souza\nBernardo Lima\nHelena Rocha'}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold focus:border-amber-500 focus:outline-none"
                    required
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={newGradeYear}
                      onChange={(e) => {
                        const nextY = Number(e.target.value) as GradeYear;
                        setNewGradeYear(nextY);
                        if (/^[1-5]º Ano/i.test(newTurma.trim())) {
                          setNewTurma(newTurma.trim().replace(/^[1-5]º Ano/i, `${nextY}º Ano`));
                        }
                      }}
                      aria-label="Ano escolar"
                      className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-extrabold text-indigo-900 focus:border-amber-500 focus:outline-none"
                    >
                      {ALL_GRADE_YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}º Ano
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={newTurma}
                      onChange={(e) => setNewTurma(e.target.value)}
                      placeholder={`Turma (${newGradeYear}º Ano A)`}
                      maxLength={40}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold focus:border-amber-500 focus:outline-none"
                    />
                    <select
                      value={newTurno}
                      onChange={(e) => setNewTurno(e.target.value as SchoolShift)}
                      aria-label="Turno escolar"
                      className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-semibold focus:border-amber-500 focus:outline-none"
                    >
                      <option value="Manhã">Manhã</option>
                      <option value="Tarde">Tarde</option>
                      <option value="Integral">Integral</option>
                      <option value="">Sem turno</option>
                    </select>
                  </div>
                  <select
                    value={newPhase}
                    onChange={(e) => setNewPhase(e.target.value as LiteracyPhase)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold focus:border-amber-500 focus:outline-none"
                  >
                    {Object.entries(PHASE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        Fase inicial: {v}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    disabled={creating}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-amber-600 disabled:opacity-60"
                  >
                    <Users className="h-4 w-4" />
                    {creating ? 'Importando lista...' : 'Cadastrar Lista em Lote (até 40)'}
                  </button>
                  {batchNotice && (
                    <p className="rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-900">
                      {batchNotice}
                    </p>
                  )}
                </form>
              ) : (
                <form onSubmit={(e) => void handleAddStudent(e)} className="mt-3 space-y-3">
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Nome completo do estudante (ex.: Maria Clara Silva)"
                    maxLength={60}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold focus:border-amber-500 focus:outline-none"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={newGradeYear}
                      onChange={(e) => {
                        const nextY = Number(e.target.value) as GradeYear;
                        setNewGradeYear(nextY);
                        if (/^[1-5]º Ano/i.test(newTurma.trim())) {
                          setNewTurma(newTurma.trim().replace(/^[1-5]º Ano/i, `${nextY}º Ano`));
                        }
                      }}
                      aria-label="Ano escolar"
                      className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-extrabold text-indigo-900 focus:border-amber-500 focus:outline-none"
                    >
                      {ALL_GRADE_YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}º Ano
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={newTurma}
                      onChange={(e) => setNewTurma(e.target.value)}
                      placeholder={`Turma (${newGradeYear}º Ano A)`}
                      maxLength={40}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold focus:border-amber-500 focus:outline-none"
                    />
                    <select
                      value={newTurno}
                      onChange={(e) => setNewTurno(e.target.value as SchoolShift)}
                      aria-label="Turno escolar"
                      className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-semibold focus:border-amber-500 focus:outline-none"
                    >
                      <option value="Manhã">Manhã</option>
                      <option value="Tarde">Tarde</option>
                      <option value="Integral">Integral</option>
                      <option value="">Sem turno</option>
                    </select>
                  </div>
                  <select
                    value={newPhase}
                    onChange={(e) => setNewPhase(e.target.value as LiteracyPhase)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold focus:border-amber-500 focus:outline-none"
                  >
                    {Object.entries(PHASE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        Fase: {v}
                      </option>
                    ))}
                  </select>
                  <input
                    type="email"
                    value={newFamilyEmail}
                    onChange={(e) => setNewFamilyEmail(e.target.value)}
                    placeholder="E-mail do responsável (opcional)"
                    maxLength={254}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={creating}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-amber-600 disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" />
                    {creating
                      ? 'Salvando...'
                      : isSignedIn
                        ? 'Adicionar à Turma'
                        : 'Entrar com Google e Salvar'}
                  </button>
                </form>
              )}
            </div>

            <div className="min-w-0 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Turma ({filteredRoster.length})
                </h3>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowClassReport(true)}
                    className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-extrabold text-sky-800 hover:bg-sky-100"
                    title="Abrir Mapa Consolidado da Turma em PDF (A4)"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Mapa PDF
                  </button>
                  {uniqueTurmas.length > 1 && (
                    <select
                      value={turmaFilter}
                      onChange={(e) => setTurmaFilter(e.target.value)}
                      className="max-w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-bold"
                    >
                      <option value="todas">Todas as turmas</option>
                      {uniqueTurmas.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="mt-3 space-y-2.5">
                {filteredRoster.map((st) => {
                  const selected = st.id === activeStudent.id;
                  return (
                    <div
                      key={st.id}
                      className={`flex min-w-0 flex-col gap-2 rounded-2xl border-2 px-3.5 py-2.5 transition ${
                        selected
                          ? 'border-amber-400 bg-amber-50'
                          : 'border-slate-100 bg-slate-50 hover:border-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectStudent(st.id)}
                        className="min-w-0 w-full text-left"
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="truncate text-sm font-extrabold text-slate-900">{st.name}</p>
                          <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-extrabold text-indigo-800">
                            {st.gradeYear || 1}º ano
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                              st.enrollmentStatus === 'removed' || st.enrollmentStatus === 'rejected'
                                ? 'bg-rose-100 text-rose-800'
                                : st.enrollmentStatus === 'pending'
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {st.enrollmentStatus === 'removed'
                              ? 'Vínculo removido'
                              : st.enrollmentStatus === 'rejected'
                                ? 'Recusado'
                                : st.enrollmentStatus === 'pending'
                                  ? 'Pendente'
                                  : 'Aprovado'}
                          </span>
                        </div>
                        <p className="text-[11px] font-bold text-slate-500">
                          {st.turma}
                          {st.turno ? ` (${st.turno})` : ''} • {PHASE_LABELS[st.phase]} • ⭐{' '}
                          {st.totalStarsEarned}
                        </p>
                        {st.familyEmail && (
                          <p className="mt-0.5 flex min-w-0 max-w-full items-center gap-1 text-[10px] font-bold text-emerald-700">
                            <Link2 className="h-3 w-3 shrink-0" />
                            <span className="min-w-0 truncate">{st.familyEmail}</span>
                          </p>
                        )}
                      </button>

                      {transferStudentId === st.id && onTransferStudentClass && (
                        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-2.5 space-y-2">
                          <p className="text-[11px] font-extrabold text-indigo-900">
                            Transferir {st.name} para outra turma/ano:
                          </p>
                          <div className="grid grid-cols-3 gap-1.5">
                            <select
                              value={transferGradeYear}
                              onChange={(e) => {
                                const ny = Number(e.target.value) as GradeYear;
                                setTransferGradeYear(ny);
                                if (/^[1-5]º Ano/i.test(transferTurma.trim())) {
                                  setTransferTurma(
                                    transferTurma.trim().replace(/^[1-5]º Ano/i, `${ny}º Ano`)
                                  );
                                }
                              }}
                              className="rounded-lg border border-indigo-200 bg-white px-2 py-1 text-[11px] font-extrabold text-indigo-900"
                            >
                              {ALL_GRADE_YEARS.map((y) => (
                                <option key={y} value={y}>
                                  {y}º Ano
                                </option>
                              ))}
                            </select>
                            <input
                              type="text"
                              value={transferTurma}
                              onChange={(e) => setTransferTurma(e.target.value)}
                              maxLength={40}
                              className="rounded-lg border border-indigo-200 bg-white px-2 py-1 text-[11px] font-bold text-slate-900"
                            />
                            <select
                              value={transferTurno}
                              onChange={(e) => setTransferTurno(e.target.value as SchoolShift)}
                              className="rounded-lg border border-indigo-200 bg-white px-2 py-1 text-[11px] font-bold text-slate-900"
                            >
                              <option value="Manhã">Manhã</option>
                              <option value="Tarde">Tarde</option>
                              <option value="Integral">Integral</option>
                              <option value="">—</option>
                            </select>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              disabled={transferring}
                              onClick={async () => {
                                setTransferring(true);
                                try {
                                  await onTransferStudentClass(st.id, {
                                    turma: transferTurma.trim() || `${transferGradeYear}º Ano A`,
                                    turno: transferTurno,
                                    gradeYear: transferGradeYear,
                                  });
                                  setTransferStudentId(null);
                                } finally {
                                  setTransferring(false);
                                }
                              }}
                              className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-indigo-700 disabled:opacity-50"
                            >
                              {transferring ? 'Salvando...' : 'Confirmar transferência'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setTransferStudentId(null)}
                              className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-200/70 pt-2">
                        <button
                          type="button"
                          onClick={() => void handleCopyWhatsApp(st)}
                          className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-extrabold transition ${
                            whatsAppCopiedId === st.id
                              ? 'border-emerald-400 bg-emerald-500 text-white'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          }`}
                          title="Copiar resumo acolhedor para enviar no WhatsApp da família"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          {whatsAppCopiedId === st.id ? 'Copiado!' : 'Zap'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setReportStudent(st)}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[10px] font-extrabold text-indigo-800 hover:bg-indigo-100"
                          title="Abrir Boletim Pedagógico Individual em PDF"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          PDF
                        </button>
                        {isSignedIn && students.some((s) => s.id === st.id) && onTransferStudentClass && (
                          <button
                            type="button"
                            onClick={() => {
                              setTransferStudentId(st.id);
                              setTransferGradeYear(st.gradeYear || 1);
                              setTransferTurma(st.turma || `${st.gradeYear || 1}º Ano A`);
                              setTransferTurno(st.turno || 'Manhã');
                            }}
                            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-[10px] font-extrabold text-sky-800 hover:bg-sky-100"
                            title={`Transferir ${st.name} para outra turma ou ano escolar`}
                          >
                            Transferir
                          </button>
                        )}
                        {isSignedIn &&
                          students.some((s) => s.id === st.id) &&
                          (st.enrollmentStatus === 'removed' ? (
                            onReactivateStudentEnrollment && (
                              <button
                                type="button"
                                onClick={() => void onReactivateStudentEnrollment(st.id, st.gradeYear || 1)}
                                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold text-emerald-800 hover:bg-emerald-100"
                              >
                                Reativar
                              </button>
                            )
                          ) : (
                            onRemoveStudentEnrollment && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (
                                    window.confirm(
                                      `Remover o vínculo escolar de ${st.name}? O acesso do estudante será bloqueado imediatamente até novo vínculo ou reativação.`
                                    )
                                  ) {
                                    void onRemoveStudentEnrollment(st.id);
                                  }
                                }}
                                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-extrabold text-amber-900 hover:bg-amber-100"
                                title={`Remover vínculo de turma de ${st.name} (bloqueia acesso sem apagar histórico)`}
                              >
                                Desvincular
                              </button>
                            )
                          ))}
                        {isSignedIn && students.some((s) => s.id === st.id) && (
                          confirmDeleteStudentId === st.id ? (
                            <div className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-2 py-0.5">
                              <span className="text-[10px] font-extrabold text-rose-800">
                                Excluir?
                              </span>
                              <button
                                type="button"
                                disabled={deletingStudentId === st.id}
                                onClick={async () => {
                                  setDeletingStudentId(st.id);
                                  try {
                                    await onDeleteStudent(st.id);
                                  } finally {
                                    setDeletingStudentId(null);
                                    setConfirmDeleteStudentId(null);
                                  }
                                }}
                                className="rounded-md bg-rose-600 px-2 py-1 text-[10px] font-extrabold text-white hover:bg-rose-700 disabled:opacity-60"
                              >
                                {deletingStudentId === st.id ? '...' : 'Sim'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteStudentId(null)}
                                className="rounded-md bg-white px-2 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-100"
                              >
                                Não
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteStudentId(st.id)}
                              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[10px] font-extrabold text-rose-700 hover:bg-rose-100"
                              title={`Excluir ${st.name} permanentemente`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Excluir
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 2 columns: Selected student deep analytics */}
          <div className="min-w-0 space-y-5 lg:col-span-2">
            {showClassReport && (
              <ClassReportPdf
                students={students}
                selectedTurma={turmaFilter}
                teacherName={teacherName}
                attemptLogs={attemptLogs}
                timedTests={fluencyTimedTests}
                readingEntries={readingEntries}
                surveys={surveys}
                onClose={() => setShowClassReport(false)}
              />
            )}

            {reportStudent && (
              <StudentReportPdf
                student={reportStudent}
                logs={attemptLogs}
                readingEntries={readingEntries}
                timedTests={fluencyTimedTests}
                diagnosticSessions={diagnosticSessions}
                surveys={surveys}
                bnccSkills={bnccSkills}
                teacherName={teacherName}
                onClose={() => setReportStudent(null)}
              />
            )}

            {/* Fila de Solicitações de Matrícula Pendentes (Aprovação Docente Obrigatória) */}
            {isSignedIn && onApproveEnrollmentRequest && onRejectEnrollmentRequest && (
              <TeacherEnrollmentQueue
                requests={enrollmentRequests}
                onApprove={onApproveEnrollmentRequest}
                onReject={onRejectEnrollmentRequest}
              />
            )}

            {/* Quick Class Invite Code Manager (1º ao 5º ano) */}
            {isSignedIn && (
              <ClassCodeManager
                classCodes={classCodes}
                turmaSuggestions={uniqueTurmas}
                teacherName={teacherName}
                onCreateCode={onCreateClassCode}
                onRegenerateCode={onRegenerateClassCode}
                onUpdateTeacherName={onUpdateClassCodeTeacherName}
                onToggleActive={onToggleClassCodeActive}
                onDeleteCode={onDeleteClassCode}
              />
            )}

            {/* Portal da Recomposição das Aprendizagens & Recomendações Adaptativas (Etapa 7) */}
            {isSignedIn && activeStudent && onAssignRecompositionMission && onRemoveRecompositionAssignment && (
              <TeacherRecompositionPanel
                student={activeStudent}
                missionAttempts={missionAttempts}
                recompositionAssignments={recompositionAssignments}
                onAssignMission={onAssignRecompositionMission}
                onRemoveAssignment={onRemoveRecompositionAssignment}
              />
            )}

            {/* Painel Multi-Ano (3 indicadores, CSV/PDF, Folha A4 AM-..., Registro Impresso e Intervenções — Etapa 8) */}
            {isSignedIn && activeStudent && onRecordManualPrintAttempt && onCreateIntervention && onDeleteIntervention && (
              <TeacherMultiYearOperationsPanel
                teacherName={teacherName}
                students={students}
                activeStudent={activeStudent}
                missionAttempts={missionAttempts}
                interventions={pedagogicalInterventions}
                onRecordManualPrintAttempt={onRecordManualPrintAttempt}
                onCreateIntervention={onCreateIntervention}
                onDeleteIntervention={onDeleteIntervention}
              />
            )}

            {/* Weekly Mission Homework Card ("Missão da Professora para esta Semana") */}
            {isSignedIn && (
              <form
                onSubmit={(e) => void handleSaveWeeklyMission(e)}
                className="rounded-3xl border-2 border-amber-200 bg-gradient-to-br from-amber-50/80 via-white to-orange-50/50 p-4 shadow-2xs sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="flex items-center gap-1.5 font-display text-base font-bold text-slate-900">
                      <Sparkles className="h-4 w-4 text-amber-500" />
                      Missão da Semana (Tarefa em Destaque no Mapa da Criança)
                    </h4>
                    <p className="text-xs font-semibold text-slate-600">
                      Quando ativada, aparece em destaque dourado no topo do Mapa de todos os alunos vinculados.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs font-extrabold text-amber-900">
                    <input
                      type="checkbox"
                      checked={weeklyActive}
                      onChange={(e) => setWeeklyActive(e.target.checked)}
                      className="h-4 w-4 accent-amber-500"
                    />
                    <span>{weeklyActive ? 'Ativa no Mapa' : 'Desativada'}</span>
                  </label>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <input
                    type="text"
                    value={weeklyTitle}
                    onChange={(e) => setWeeklyTitle(e.target.value)}
                    maxLength={80}
                    placeholder="Título da missão da semana"
                    className="rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs font-bold sm:col-span-2"
                  />
                  <select
                    value={weeklyTerritory}
                    onChange={(e) => setWeeklyTerritory(e.target.value as TerritoryId)}
                    className="rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs font-bold"
                  >
                    {TERRITORIES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.emoji} {t.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_auto_auto]">
                  <input
                    type="text"
                    value={weeklyNote}
                    onChange={(e) => setWeeklyNote(e.target.value)}
                    maxLength={200}
                    placeholder="Recado simples para a criança/família (ex.: Jogue 1 rodada e leia 5 palavras)"
                    className="rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs font-semibold"
                  />
                  <input
                    type="date"
                    value={weeklyDueDate}
                    onChange={(e) => setWeeklyDueDate(e.target.value)}
                    aria-label="Prazo opcional"
                    className="rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs font-bold"
                  />
                  <button
                    type="submit"
                    disabled={savingWeekly}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-white hover:bg-amber-600 disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {savingWeekly ? 'Salvando...' : 'Salvar Missão'}
                  </button>
                </div>

                {weeklyNotice && (
                  <p className="mt-2 text-xs font-extrabold text-emerald-800">{weeklyNotice}</p>
                )}
              </form>
            )}

            {/* Family Login Link Card */}
            {isSignedIn && students.length > 0 && (
              <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 shadow-2xs">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-xs">
                    <p className="flex items-center gap-1.5 font-extrabold text-sky-950">
                      <Mail className="h-4 w-4 text-sky-700" />
                      Login da Família / Estudante para {activeStudent.name}
                    </p>
                    <p className="mt-0.5 font-semibold text-sky-900/80">
                      Quando o aluno ou responsável entrar com este Gmail em "Login Estudante/Pais",
                      verá apenas o próprio perfil e ouvirá sua voz gravada!
                    </p>
                  </div>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setSavingEmail(true);
                      try {
                        await onUpdateFamilyEmail(activeStudent.id, familyEmailDraft);
                      } finally {
                        setSavingEmail(false);
                      }
                    }}
                    className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap"
                  >
                    <input
                      type="email"
                      value={familyEmailDraft}
                      onChange={(e) => setFamilyEmailDraft(e.target.value)}
                      placeholder="familia@gmail.com"
                      maxLength={254}
                      className="min-w-0 flex-1 rounded-xl border border-sky-300 bg-white px-3 py-1.5 text-xs font-semibold sm:w-52 sm:flex-none"
                    />
                    <button
                      type="submit"
                      disabled={savingEmail}
                      className="shrink-0 rounded-xl bg-sky-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-sky-700 disabled:opacity-60"
                    >
                      {savingEmail ? 'Salvando...' : 'Vincular'}
                    </button>
                  </form>
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <p className="text-xs font-bold text-slate-500">Fase de Alfabetização</p>
                <select
                  value={activeStudent.phase}
                  onChange={(e) =>
                    void onUpdatePhase(activeStudent.id, e.target.value as LiteracyPhase)
                  }
                  className="mt-1.5 w-full rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-sm font-extrabold text-amber-950"
                >
                  {Object.entries(PHASE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <p className="text-xs font-bold text-slate-500">Missões Concluídas</p>
                <p className="mt-1 font-display text-3xl font-bold text-sky-700">
                  {studentLogs.length}
                </p>
                <p className="text-[11px] font-semibold text-slate-500">
                  Nível adaptativo: {activeStudent.difficultyLevel}/3
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <p className="text-xs font-bold text-slate-500">Caderno de Leitura</p>
                <p className="mt-1 font-display text-3xl font-bold text-emerald-700">
                  {studentReadingCount}
                </p>
                <p className="text-[11px] font-semibold text-slate-500">palavras registradas</p>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Desempenho por Território — {activeStudent.name}
              </h3>
              <div className="mt-4 space-y-3">
                {TERRITORIES.map((t) => {
                  const pts = activeStudent.worldStars[t.id] || 0;
                  const pct = Math.min(100, pts * 12);
                  return (
                    <div key={t.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-800">
                          {t.emoji} {t.title}{' '}
                          <span className="font-semibold text-slate-400">
                            ({t.bnccCode} • {t.saebDescriptors})
                          </span>
                        </span>
                        <span className="text-slate-600">{pts} estrelas</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${t.accentBg}`}
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-amber-200 bg-amber-50/60 p-5 shadow-xs">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Plano de Intervenção Pedagógica — {activeStudent.name}
              </h3>
              <p className="text-xs font-semibold text-slate-600">
                Sugestões práticas conectando jogo digital, intervenção oral/concreta e ficha impressa.
              </p>
              <div className="mt-3 space-y-2.5">
                {interventions.map((item, idx) => (
                  <div
                    key={`${item.territory}-${idx}`}
                    className="rounded-2xl border border-white bg-white p-4 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-extrabold text-slate-900">{item.title}</p>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                          item.level === 'reforco'
                            ? 'bg-rose-100 text-rose-800'
                            : item.level === 'atencao'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {item.bnccCode}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-slate-600">
                      {item.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {studentLogs.length > 0 && (
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Histórico Recente de Missões
                </h3>
                <div className="mt-3 divide-y divide-slate-100">
                  {studentLogs.slice(0, 6).map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-extrabold text-slate-800">
                          {TERRITORY_MAP[log.territory].emoji} {TERRITORY_MAP[log.territory].title}
                        </p>
                        <p className="font-semibold text-slate-500">
                          {new Date(log.createdAt).toLocaleDateString('pt-BR')} • {log.bnccCode}
                          {log.missedTopics.length > 0
                            ? ` • Reforçar: ${log.missedTopics.join(', ')}`
                            : ''}
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 font-extrabold text-emerald-800">
                        {log.score}/{log.totalQuestions} de 1ª (+{log.starsEarned} ⭐)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}


      {/* TAB 2: MAPA DE CALOR SAEB/CNCA (H01-H11) & REAGRUPAMENTO PRODUTIVO */}
      {tab === "saeb" && (
        <TeacherSaebTab
          filteredRoster={filteredRoster}
          attemptLogs={attemptLogs}
          surveys={surveys}
          onSelectStudent={onSelectStudent}
          onOpenPrintables={onOpenPrintables}
        />
      )}

      {/* TAB 3: DIAGNÓSTICO BNCC (DITADO ILUSTRADO + VALIDAÇÃO DOCENTE) & SONDAGEM MANUAL */}
      {tab === "sondagem" && (
        <TeacherSondagemTab
          currentUserUid={currentUserUid}
          activeStudent={activeStudent}
          surveys={surveys}
          diagnosticSessions={diagnosticSessions}
          voiceClips={voiceClips}
          onSaveSurvey={onSaveSurvey}
          onSaveDiagnosticSession={onSaveDiagnosticSession}
          onValidateDiagnosticSession={onValidateDiagnosticSession}
          onDeleteDiagnosticSession={onDeleteDiagnosticSession}
        />
      )}

      {/* TAB 4: FLUÊNCIA LEITORA (ÁUDIOS DOS ALUNOS + TESTE CRONOMETRADO 60 PPM) */}
      {tab === "fluencia" && (
        <TeacherFluencyTab
          currentUserUid={currentUserUid}
          activeStudent={activeStudent}
          fluencyRecords={fluencyRecords}
          fluencyTimedTests={fluencyTimedTests}
          readingBanks={readingBanks}
          voiceClips={voiceClips}
          letterStyle={letterStyle}
          showReadingGuides={showReadingGuides}
          onChangeLetterStyle={onChangeLetterStyle}
          onToggleReadingGuides={onToggleReadingGuides}
          onReviewFluency={onReviewFluency}
          onDeleteFluency={onDeleteFluency}
          onSaveTimedFluencyTest={onSaveTimedFluencyTest}
          onDeleteTimedFluencyTest={onDeleteTimedFluencyTest}
        />
      )}

      {/* TAB: PLANEJAMENTO PEDAGÓGICO BNCC (Etapas 1 & 2) */}
      {tab === 'planejamento' && (
        <PedagogicalPlanner
          bnccSkills={bnccSkills}
          readingBanks={readingBanks}
          plans={pedagogicalPlans}
          attachments={planAttachments}
          availableTurmas={uniqueTurmas}
          onCreatePlan={onCreatePedagogicalPlan}
          onUpdatePlan={onUpdatePedagogicalPlan}
          onDeletePlan={onDeletePedagogicalPlan}
          onUploadAttachment={onUploadPlanAttachment}
          onReplaceAttachmentFile={onReplacePlanAttachmentFile}
          onUpdateAttachmentSharing={onUpdatePlanAttachmentSharing}
          onDeleteAttachment={onDeletePlanAttachment}
          onLoadAttachmentChunks={onLoadPlanAttachmentChunks}
        />
      )}

      {/* TAB: LIBERAÇÃO DE ATIVIDADES POR BIMESTRE (Etapa 3) */}
      {tab === 'bimestres' && currentUserUid && (
        <BimesterReleaseManager
          ownerId={currentUserUid}
          availableTurmas={uniqueTurmas}
          releaseDoc={releaseDoc}
          onSaveReleaseDoc={onSaveReleaseDoc}
        />
      )}

      {/* TAB: BANCOS DE PALAVRAS, FRASES E TEXTOS */}
      {tab === 'bancos' && (
        <WordBankManager
          isAdmin={isAdmin}
          teacherName={teacherName}
          bnccSkills={bnccSkills}
          readingBanks={readingBanks}
          voiceClips={voiceClips}
          onCreateBank={onCreateReadingBank}
          onUpdateBank={onUpdateReadingBank}
          onToggleBankActive={onToggleReadingBankActive}
          onDeleteBank={onDeleteReadingBank}
          onSaveVoiceClip={onSaveVoiceClip}
          onDeleteVoiceClip={onDeleteVoiceClip}
        />
      )}


      {/* TAB: ESTÚDIO DE VOZ DA PROFESSORA, OBSERVABILIDADE TTS & EQUIPE DOCENTE */}
      {tab === "voz" && (
        <TeacherVoiceStudioTab
          isSignedIn={isSignedIn}
          isAdmin={isAdmin}
          teacherName={teacherName}
          neuralTtsStatus={neuralTtsStatus}
          voiceClips={voiceClips}
          authorizedTeachers={authorizedTeachers}
          onAddAuthorizedTeacher={onAddAuthorizedTeacher}
          onRemoveAuthorizedTeacher={onRemoveAuthorizedTeacher}
          onSaveVoiceClip={onSaveVoiceClip}
          onDeleteVoiceClip={onDeleteVoiceClip}
          onRequireSignIn={onRequireSignIn}
        />
      )}
    </div>
  );
}
