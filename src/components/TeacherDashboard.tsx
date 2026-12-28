import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  BookMarked,
  CalendarRange,
  CheckCircle2,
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
  Play,
  Plus,
  Printer,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Upload,
  UserPlus,
  Users,
  Volume2,
} from 'lucide-react';
import {
  buildEmptyTeacherReleaseDoc,
  type TeacherReleaseSettingsDoc,
} from '../data/activityCatalog';
import type { SheetKind } from './PrintableStudio';
import {
  COURSE_PLAN_1ANO,
  generatePedagogicalInterventions,
  PHASE_LABELS,
  PHONEME_CARDS,
  READING_NOTEBOOK_DAYS,
  ROADMAP_2027,
  TERRITORIES,
  TERRITORY_MAP,
} from '../data/curriculum';
import {
  buildProductiveGroups,
  computeStudentDescriptorMastery,
  FLUENCY_LABELS,
  HYPOTHESIS_LABELS,
  SAEB_DESCRIPTORS_1ANO,
  SONDAGEM_TEMPLATES,
  type DescriptorMastery,
} from '../data/pedagogy';
import type { PedagogicalPlanInput } from '../lib/firestoreStore';
import type { LetterStyle } from '../lib/literacyFormat';
import { DIAGNOSTIC_DICTATION_DECKS } from '../lib/psychogenesisClassifier';
import { speakAsTeacher, stopSpeaking, type NeuralTtsStatus } from '../lib/speech';
import { buildFamilyWhatsAppSummary } from '../lib/whatsappSummary';
import type {
  AttemptLog,
  AuthorizedTeacher,
  BimesterNumber,
  BnccSkill,
  ClassCode,
  DiagnosticHypothesis,
  DiagnosticSession,
  DiagnosticSurvey,
  FluencyLevel,
  FluencyRecord,
  FluencyTimedTest,
  LiteracyPhase,
  PedagogicalPlan,
  PedagogicalPlanAttachment,
  ReadingBank,
  ReadingBankCategory,
  ReadingBankItem,
  ReadingEntry,
  SchoolShift,
  StudentProfile,
  TerritoryId,
  VoiceClip,
} from '../types/alfamundo';
import { BimesterReleaseManager } from './BimesterReleaseManager';
import { ClassCodeManager } from './ClassCodeManager';
import { ClassReportPdf } from './ClassReportPdf';
import { PedagogicalPlanner } from './PedagogicalPlanner';
import type { PlanAttachmentUploadPayload } from './PlanAttachmentsManager';
import { StudentReportPdf } from './StudentReportPdf';
import { TeacherDiagnosticReview } from './TeacherDiagnosticReview';
import { TimedFluencyTest } from './TimedFluencyTest';
import { WordBankManager } from './WordBankManager';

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
    phase: LiteracyPhase;
    familyEmail: string;
  }) => Promise<void>;
  onBatchCreateStudents?: (input: {
    rawNames: string;
    turma: string;
    turno: SchoolShift;
    phase: LiteracyPhase;
  }) => Promise<number>;
  onUpdatePhase: (studentId: string, phase: LiteracyPhase) => Promise<void>;
  onUpdateFamilyEmail: (studentId: string, familyEmail: string) => Promise<void>;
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
  onCreateClassCode: (input: {
    teacherName: string;
    turma: string;
    turno: SchoolShift;
  }) => Promise<string>;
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

const MASTERY_STYLE: Record<DescriptorMastery, { bg: string; label: string; dot: string }> = {
  consolidado: { bg: 'bg-emerald-100 text-emerald-900 border-emerald-300', label: 'Consolidado', dot: '🟢' },
  desenvolvimento: { bg: 'bg-amber-100 text-amber-950 border-amber-300', label: 'Em Desenv.', dot: '🟡' },
  atencao: { bg: 'bg-rose-100 text-rose-900 border-rose-300', label: 'Intervenção', dot: '🔴' },
  pendente: { bg: 'bg-slate-100 text-slate-500 border-slate-200', label: 'Pendente', dot: '⚪' },
};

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
  onCreateClassCode,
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
  const [turmaFilter, setTurmaFilter] = useState<string>('todas');
  const [studentAddMode, setStudentAddMode] = useState<'single' | 'batch'>('single');
  const [batchRawNames, setBatchRawNames] = useState('');
  const [batchNotice, setBatchNotice] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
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

  // Authorized teachers management (coordinator/admin only)
  const [authTeacherEmail, setAuthTeacherEmail] = useState('');
  const [authTeacherName, setAuthTeacherName] = useState('');
  const [authTeacherSchool, setAuthTeacherSchool] = useState('Escola Municipal');
  const [savingTeacher, setSavingTeacher] = useState(false);

  // Sondagem Bimestral form state
  const [surveyBimester, setSurveyBimester] = useState<BimesterNumber>(1);
  const [surveyHypothesis, setSurveyHypothesis] = useState<DiagnosticHypothesis>('silabico_com_valor');
  const [semanticField, setSemanticField] = useState('Animais');
  const [wPoli, setWPoli] = useState('');
  const [wTri, setWTri] = useState('');
  const [wDi, setWDi] = useState('');
  const [wMono, setWMono] = useState('');
  const [sentenceWritten, setSentenceWritten] = useState('');
  const [surveyNotes, setSurveyNotes] = useState('');
  const [savingSurvey, setSavingSurvey] = useState(false);
  const [surveyNotice, setSurveyNotice] = useState<string | null>(null);

  // Fluency review drafts keyed by recordId
  const [reviewDrafts, setReviewDrafts] = useState<
    Record<string, { level: FluencyLevel; wordsCorrect: number; feedback: string }>
  >({});
  const [savingReviewId, setSavingReviewId] = useState<string | null>(null);

  // Voice studio recorder & upload state
  const [recordingKey, setRecordingKey] = useState<string | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<string | null>(null);
  const [voiceCategory, setVoiceCategory] = useState<'fonemas' | 'caderno' | 'ditado' | 'gravados'>('fonemas');
  const [voiceNotebookBim, setVoiceNotebookBim] = useState<BimesterNumber>(1);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const roster = students.length > 0 ? students : [activeStudent];
  const uniqueTurmas = Array.from(new Set(roster.map((s) => s.turma)));
  const filteredRoster =
    turmaFilter === 'todas' ? roster : roster.filter((s) => s.turma === turmaFilter);

  const studentLogs = attemptLogs.filter((l) => l.studentId === activeStudent.id);
  const studentReadingCount = readingEntries
    .filter((e) => e.studentId === activeStudent.id)
    .reduce((acc, e) => acc + e.completedCount, 0);
  const studentSurveys = surveys.filter((s) => s.studentId === activeStudent.id);
  const pendingDiagnosticCount = diagnosticSessions.filter(
    (s) => s.validationStatus === 'pendente'
  ).length;
  const pendingFluencyCount = fluencyRecords.filter((r) => r.fluencyLevel === 'pendente').length;
  const interventions = generatePedagogicalInterventions(activeStudent, attemptLogs);
  const productiveGroups = buildProductiveGroups(filteredRoster, attemptLogs, surveys);

  const bimesterTemplate =
    SONDAGEM_TEMPLATES.find((t) => t.bimester === surveyBimester) || SONDAGEM_TEMPLATES[0];

  // Hydrate sondagem form when changing activeStudent or surveyBimester
  useEffect(() => {
    const existing = surveys.find(
      (s) => s.studentId === activeStudent.id && s.bimester === surveyBimester
    );
    if (existing) {
      setSurveyHypothesis(existing.hypothesis);
      setSemanticField(existing.semanticField);
      setWPoli(existing.wordsWritten.polissilaba);
      setWTri(existing.wordsWritten.trissilaba);
      setWDi(existing.wordsWritten.dissilaba);
      setWMono(existing.wordsWritten.monossilaba);
      setSentenceWritten(existing.sentenceWritten);
      setSurveyNotes(existing.notes);
    } else {
      const tpl = SONDAGEM_TEMPLATES.find((t) => t.bimester === surveyBimester) || SONDAGEM_TEMPLATES[0];
      setSemanticField(tpl.semanticField);
      setWPoli('');
      setWTri('');
      setWDi('');
      setWMono('');
      setSentenceWritten('');
      setSurveyNotes('');
    }
    setSurveyNotice(null);
  }, [activeStudent.id, surveyBimester, surveys]);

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
        turma: newTurma.trim(),
        turno: newTurno,
        phase: newPhase,
        familyEmail: newFamilyEmail.trim(),
      });
      setNewName('');
      setNewFamilyEmail('');
    } finally {
      setCreating(false);
    }
  };

  const handleSaveSurveySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSurvey(true);
    setSurveyNotice(null);
    try {
      await onSaveSurvey({
        studentId: activeStudent.id,
        studentName: activeStudent.name,
        bimester: surveyBimester,
        hypothesis: surveyHypothesis,
        semanticField,
        wordsWritten: {
          polissilaba: wPoli,
          trissilaba: wTri,
          dissilaba: wDi,
          monossilaba: wMono,
        },
        sentenceWritten,
        notes: surveyNotes,
      });
      setSurveyNotice(`Sondagem do ${surveyBimester}º Bimestre salva para ${activeStudent.name}!`);
    } finally {
      setSavingSurvey(false);
    }
  };

  const startRecording = async (promptKey: string, label: string) => {
    if (!isSignedIn) {
      await onRequireSignIn();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVoiceStatus('Seu navegador não suporta gravação de áudio direta pelo microfone.');
      return;
    }

    try {
      setVoiceStatus('Gravando... fale o som do fonema ou palavra com clareza (até 10 segundos).');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/mp4';

      const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 24000 });
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          if (!dataUrl || dataUrl.length > 350000) {
            setVoiceStatus('Áudio muito longo. Tente gravar uma frase curta de até 10 segundos.');
            return;
          }
          try {
            await onSaveVoiceClip({
              promptKey,
              label,
              mimeType,
              audioDataUrl: dataUrl,
              recordedBy: teacherName || 'Professora Kátia Valeria Rocha',
            });
            setVoiceStatus(`Voz salva com sucesso para "${label}"!`);
          } catch (err) {
            setVoiceStatus(err instanceof Error ? err.message : 'Erro ao salvar gravação.');
          }
        };
        reader.readAsDataURL(blob);
      };

      recorderRef.current = recorder;
      setRecordingKey(promptKey);
      recorder.start();

      window.setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
          setRecordingKey(null);
        }
      }, 10000);
    } catch {
      setVoiceStatus('Não foi possível acessar o microfone. Verifique a permissão do navegador.');
      setRecordingKey(null);
    }
  };

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop();
    }
    setRecordingKey(null);
  };

  const handleAudioFileUpload = async (
    promptKey: string,
    label: string,
    file: File | undefined
  ) => {
    if (!file) return;
    if (!isSignedIn) {
      await onRequireSignIn();
      return;
    }

    if (file.size > 255 * 1024) {
      setVoiceStatus(
        'Arquivo muito grande (máximo 255 KB — cerca de 12 a 15 segundos de áudio). Envie um clipe curto do celular ou use o botão Gravar.'
      );
      return;
    }

    const rawMime = file.type && file.type.startsWith('audio/') ? file.type : 'audio/mpeg';
    setUploadingKey(promptKey);
    setVoiceStatus(`Enviando áudio para "${label}"...`);

    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        let dataUrl = typeof reader.result === 'string' ? reader.result : '';
        if (dataUrl.startsWith('data:application/octet-stream;base64,')) {
          dataUrl = dataUrl.replace('data:application/octet-stream;', `data:${rawMime};`);
        }
        if (!dataUrl.startsWith('data:audio/') || dataUrl.length > 350000) {
          setVoiceStatus(
            'Formato de áudio inválido ou arquivo acima do limite. Use .mp3, .m4a, .ogg ou .wav curtos.'
          );
          return;
        }
        await onSaveVoiceClip({
          promptKey,
          label,
          mimeType: rawMime,
          audioDataUrl: dataUrl,
          recordedBy: teacherName || 'Professora Kátia Valeria Rocha',
        });
        setVoiceStatus(`Áudio enviado e salvo com sucesso para "${label}"!`);
      } catch (err) {
        setVoiceStatus(err instanceof Error ? err.message : 'Erro ao salvar arquivo de áudio.');
      } finally {
        setUploadingKey(null);
      }
    };
    reader.onerror = () => {
      setVoiceStatus('Não foi possível ler o arquivo selecionado.');
      setUploadingKey(null);
    };
    reader.readAsDataURL(file);
  };

  const getReviewDraft = (rec: FluencyRecord) =>
    reviewDrafts[rec.id] || {
      level: rec.fluencyLevel === 'pendente' ? 'leitor_iniciante' : rec.fluencyLevel,
      wordsCorrect: rec.wordsCorrect || 5,
      feedback: rec.teacherFeedback || 'Parabéns pela sua leitura! Continue praticando com alegria!',
    };

  return (
    <div className="space-y-6">
      {/* Executive Educator Header */}
      <section className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
              <GraduationCap className="h-3.5 w-3.5" />
              Área do Educador • Professora Kátia Valeria Rocha • 1º Ano EF
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Gestão Pedagógica BNCC & SAEB / CNCA
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Acompanhe o domínio dos 11 descritores, registre sondagens bimestrais, ouça a fluência
              leitora dos alunos e emita o boletim pedagógico A4.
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
            <p className="font-display text-2xl font-bold text-emerald-900">{attemptLogs.length}</p>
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
            <p className="text-[11px] font-bold text-amber-900">Base BNCC 1º Ano</p>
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
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left column: Student roster & create form */}
          <div className="space-y-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                  <UserPlus className="h-5 w-5 text-amber-600" />
                  Cadastrar Estudante
                </h3>
                {onBatchCreateStudents && (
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
                  </div>
                )}
              </div>

              {studentAddMode === 'batch' && onBatchCreateStudents ? (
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
                        turma: newTurma.trim() || '1º Ano A',
                        turno: newTurno,
                        phase: newPhase,
                      });
                      setBatchRawNames('');
                      setBatchNotice(
                        count > 0
                          ? `✅ ${count} estudante(s) cadastrados em ${newTurma || '1º Ano A'}! Envie o Código da Turma no WhatsApp dos pais.`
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
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newTurma}
                      onChange={(e) => setNewTurma(e.target.value)}
                      placeholder="Turma (1º Ano A)"
                      maxLength={40}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold focus:border-amber-500 focus:outline-none"
                    />
                    <select
                      value={newTurno}
                      onChange={(e) => setNewTurno(e.target.value as SchoolShift)}
                      aria-label="Turno escolar"
                      className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-semibold focus:border-amber-500 focus:outline-none"
                    >
                      <option value="Manhã">Turno: Manhã</option>
                      <option value="Tarde">Turno: Tarde</option>
                      <option value="Integral">Turno: Integral</option>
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
                    placeholder="Nome completo da criança (ex.: Maria Clara Silva)"
                    maxLength={60}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold focus:border-amber-500 focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newTurma}
                      onChange={(e) => setNewTurma(e.target.value)}
                      placeholder="Turma (1º Ano A)"
                      maxLength={40}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold focus:border-amber-500 focus:outline-none"
                    />
                    <select
                      value={newTurno}
                      onChange={(e) => setNewTurno(e.target.value as SchoolShift)}
                      aria-label="Turno escolar"
                      className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-semibold focus:border-amber-500 focus:outline-none"
                    >
                      <option value="Manhã">Turno: Manhã</option>
                      <option value="Tarde">Turno: Tarde</option>
                      <option value="Integral">Turno: Integral</option>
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

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Turma ({filteredRoster.length})
                </h3>
                <div className="flex items-center gap-1.5">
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
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-bold"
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

              <div className="mt-3 space-y-2">
                {filteredRoster.map((st) => {
                  const selected = st.id === activeStudent.id;
                  return (
                    <div
                      key={st.id}
                      className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-3.5 py-2.5 transition ${
                        selected
                          ? 'border-amber-400 bg-amber-50'
                          : 'border-slate-100 bg-slate-50 hover:border-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectStudent(st.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="truncate text-sm font-extrabold text-slate-900">{st.name}</p>
                        <p className="text-[11px] font-bold text-slate-500">
                          {st.turma}
                          {st.turno ? ` (${st.turno})` : ''} • {PHASE_LABELS[st.phase]} • ⭐{' '}
                          {st.totalStarsEarned}
                        </p>
                        {st.familyEmail && (
                          <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                            <Link2 className="h-3 w-3" />
                            {st.familyEmail}
                          </p>
                        )}
                      </button>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void handleCopyWhatsApp(st)}
                          className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-extrabold transition ${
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
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-1 text-[10px] font-extrabold text-indigo-800 hover:bg-indigo-100"
                          title="Abrir Boletim Pedagógico Individual em PDF"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          PDF
                        </button>
                        {isSignedIn && students.length > 1 && (
                          <button
                            type="button"
                            onClick={() => void onDeleteStudent(st.id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Remover aluno"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 2 columns: Selected student deep analytics */}
          <div className="space-y-5 lg:col-span-2">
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

            {/* Quick Class Invite Code Manager */}
            {isSignedIn && (
              <ClassCodeManager
                classCodes={classCodes}
                turmaSuggestions={uniqueTurmas}
                teacherName={teacherName}
                onCreateCode={onCreateClassCode}
                onToggleActive={onToggleClassCodeActive}
                onDeleteCode={onDeleteClassCode}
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
                    className="flex shrink-0 items-center gap-2"
                  >
                    <input
                      type="email"
                      value={familyEmailDraft}
                      onChange={(e) => setFamilyEmailDraft(e.target.value)}
                      placeholder="familia@gmail.com"
                      maxLength={254}
                      className="w-52 rounded-xl border border-sky-300 bg-white px-3 py-1.5 text-xs font-semibold"
                    />
                    <button
                      type="submit"
                      disabled={savingEmail}
                      className="rounded-xl bg-sky-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-sky-700 disabled:opacity-60"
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
      {tab === 'saeb' && (
        <div className="space-y-6">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Mapa de Domínio por Descritor SAEB / CNCA (1º Ano)
                </h3>
                <p className="text-xs font-semibold text-slate-600">
                  Acompanhamento contínuo dos 11 descritores essenciais (`H01` a `H11`) para preparar
                  toda a turma ao ciclo de alfabetização.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px] font-extrabold">
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-900">🟢 Consolidado</span>
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-950">🟡 Em Desenv.</span>
                <span className="rounded-full bg-rose-100 px-2.5 py-1 text-rose-900">🔴 Intervenção</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">⚪ Pendente</span>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b-2 border-slate-200 bg-slate-50">
                    <th className="px-3 py-2.5 font-extrabold text-slate-800">Estudante</th>
                    {SAEB_DESCRIPTORS_1ANO.map((d) => (
                      <th
                        key={d.code}
                        title={`${d.code} (${d.bncc}): ${d.description}`}
                        className="px-2 py-2.5 text-center font-extrabold text-slate-700"
                      >
                        <span className="block">{d.code}</span>
                        <span className="block text-[9px] font-semibold text-slate-400">
                          {d.bimester}ºB
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRoster.map((st) => {
                    const mastery = computeStudentDescriptorMastery(st, attemptLogs, surveys);
                    return (
                      <tr key={st.id} className="hover:bg-amber-50/40">
                        <td className="px-3 py-2.5">
                          <button
                            type="button"
                            onClick={() => onSelectStudent(st.id)}
                            className="text-left font-extrabold text-slate-900 hover:text-amber-700"
                          >
                            {st.name}
                            <span className="block text-[10px] font-semibold text-slate-400">
                              {st.turma} • {PHASE_LABELS[st.phase]}
                            </span>
                          </button>
                        </td>
                        {SAEB_DESCRIPTORS_1ANO.map((d) => {
                          const status = mastery[d.code];
                          const style = MASTERY_STYLE[status];
                          return (
                            <td key={d.code} className="px-1.5 py-2 text-center">
                              <span
                                title={`${st.name} • ${d.code} (${d.shortTitle}): ${style.label}`}
                                className={`inline-flex items-center justify-center rounded-lg border px-2 py-1 text-[11px] font-extrabold ${style.bg}`}
                              >
                                {style.dot}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Productive Grouping Suggestions */}
          <section className="rounded-3xl border border-amber-200 bg-amber-50/50 p-5 shadow-xs">
            <h3 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900">
              <Users className="h-5 w-5 text-amber-600" />
              Reagrupamento Produtivo Sugerido (Sala de Aula)
            </h3>
            <p className="text-xs font-semibold text-slate-600">
              Agrupamento automático dos estudantes por proximidade de aprendizagem para oficinas
              dirigidas em sala.
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {productiveGroups.map((group) => (
                <div
                  key={group.id}
                  className="flex flex-col justify-between rounded-2xl border-2 border-white bg-white p-4 shadow-xs"
                >
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        group.tone === 'rose'
                          ? 'bg-rose-100 text-rose-800'
                          : group.tone === 'amber'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {group.focusDescriptors}
                    </span>
                    <h4 className="mt-2 font-display text-base font-bold text-slate-900">
                      {group.title}
                    </h4>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {group.students.length > 0 ? (
                        group.students.map((st) => (
                          <span
                            key={st.id}
                            className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800"
                          >
                            {st.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs italic text-slate-400">
                          Nenhum estudante neste grupo no momento.
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs font-semibold text-slate-600">
                    🎯 <strong>Oficina sugerida:</strong> {group.activityIdea}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Legend of all 11 Descriptors */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Guia Rápido dos Descritores SAEB / CNCA (1º Ano)
                </h3>
                <p className="text-xs font-semibold text-slate-600">
                  Cada descritor tem ficha imprimível A4 própria e um Simulado SAEB/CNCA completo com gabarito.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onOpenPrintables('simulado_saeb')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-indigo-700"
                >
                  🎯 Imprimir Simulado SAEB/CNCA (H01–H11)
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPrintables('letras')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border-2 border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-extrabold text-indigo-900 hover:bg-indigo-100"
                >
                  🔤 Ficha Letras (H01–H03)
                </button>
              </div>
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {SAEB_DESCRIPTORS_1ANO.map((d) => (
                <div key={d.code} className="flex flex-col justify-between rounded-2xl border border-slate-100 bg-slate-50 p-3 text-xs">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-slate-900">
                        {d.code} — {d.shortTitle}
                      </span>
                      <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-sky-800">
                        {d.bncc}
                      </span>
                    </div>
                    <p className="mt-1 font-semibold text-slate-600">{d.description}</p>
                    <p className="mt-1 text-[11px] font-bold text-emerald-800">
                      Sala de aula: {d.classroomActivity}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenPrintables(d.printableKey as SheetKind)}
                    className="mt-2.5 self-start rounded-lg border border-sky-200 bg-white px-2.5 py-1 text-[11px] font-extrabold text-sky-900 hover:bg-sky-50"
                  >
                    🖨️ Imprimir ficha ({d.code})
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: DIAGNÓSTICO BNCC (DITADO ILUSTRADO + VALIDAÇÃO DOCENTE) & SONDAGEM MANUAL */}
      {tab === 'sondagem' && (
        <div className="space-y-6">
          <TeacherDiagnosticReview
            activeStudent={activeStudent}
            sessions={diagnosticSessions}
            voiceClips={voiceClips}
            currentUserUid={currentUserUid}
            onSaveSession={onSaveDiagnosticSession}
            onValidateSession={onValidateDiagnosticSession}
            onDeleteSession={onDeleteDiagnosticSession}
          />

          <div className="grid gap-6 lg:grid-cols-3">
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    Registro Manual Bimestral (Papel/Caderno) — {activeStudent.name}
                  </h3>
                  <p className="text-xs font-semibold text-slate-600">
                    Para sondagens feitas no papel em sala: digite as 4 palavras (polissílaba → monossílaba) + 1 frase.
                  </p>
                </div>
                <div className="flex gap-1.5">
                  {([1, 2, 3, 4] as BimesterNumber[]).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setSurveyBimester(b)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                      surveyBimester === b
                        ? 'bg-amber-500 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {b}º Bim
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs">
              <p className="font-extrabold text-sky-950">
                Sugestão de ditado ({surveyBimester}º Bimestre • Campo: {bimesterTemplate.semanticField}):
              </p>
              <p className="mt-1 font-bold text-slate-700">
                1) {bimesterTemplate.polissilaba} • 2) {bimesterTemplate.trissilaba} • 3){' '}
                {bimesterTemplate.dissilaba} • 4) {bimesterTemplate.monossilaba} | Frase:{' '}
                <em>"{bimesterTemplate.sentence}"</em>
              </p>
            </div>

            <form onSubmit={(e) => void handleSaveSurveySubmit(e)} className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700">
                    Hipótese de Escrita Identificada
                  </label>
                  <select
                    value={surveyHypothesis}
                    onChange={(e) => setSurveyHypothesis(e.target.value as DiagnosticHypothesis)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
                  >
                    {Object.entries(HYPOTHESIS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-700">
                    Campo Semântico Utilizado
                  </label>
                  <input
                    type="text"
                    value={semanticField}
                    onChange={(e) => setSemanticField(e.target.value)}
                    maxLength={60}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600">
                    Polissílaba (ex.: {bimesterTemplate.polissilaba}) — Como o aluno escreveu:
                  </label>
                  <input
                    type="text"
                    value={wPoli}
                    onChange={(e) => setWPoli(e.target.value)}
                    placeholder="Ex.: EFTE ou ELEFANTE"
                    maxLength={40}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600">
                    Trissílaba (ex.: {bimesterTemplate.trissilaba}) — Como escreveu:
                  </label>
                  <input
                    type="text"
                    value={wTri}
                    onChange={(e) => setWTri(e.target.value)}
                    placeholder="Ex.: MAKO ou MACACO"
                    maxLength={40}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600">
                    Dissílaba (ex.: {bimesterTemplate.dissilaba}) — Como escreveu:
                  </label>
                  <input
                    type="text"
                    value={wDi}
                    onChange={(e) => setWDi(e.target.value)}
                    placeholder="Ex.: AO ou SAPO"
                    maxLength={40}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600">
                    Monossílaba (ex.: {bimesterTemplate.monossilaba}) — Como escreveu:
                  </label>
                  <input
                    type="text"
                    value={wMono}
                    onChange={(e) => setWMono(e.target.value)}
                    placeholder="Ex.: A ou RÃ"
                    maxLength={40}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700">
                  Frase escrita pelo estudante
                </label>
                <input
                  type="text"
                  value={sentenceWritten}
                  onChange={(e) => setSentenceWritten(e.target.value)}
                  placeholder={`Ex.: ${bimesterTemplate.sentence}`}
                  maxLength={120}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700">
                  Observações pedagógicas (aparece também de forma carinhosa no Boletim e Família)
                </label>
                <textarea
                  rows={3}
                  value={surveyNotes}
                  onChange={(e) => setSurveyNotes(e.target.value)}
                  placeholder="Ex.: Já reconhece todas as vogais e consoantes contínuas (F, V, S, M). Vamos fortalecer pares P/B no próximo mês."
                  maxLength={500}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                />
              </div>

              {surveyNotice && (
                <div className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-900">
                  ✅ {surveyNotice}
                </div>
              )}

              <button
                type="submit"
                disabled={savingSurvey}
                className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-amber-600 disabled:opacity-60"
              >
                <ClipboardCheck className="h-4 w-4" />
                {savingSurvey
                  ? 'Salvando Sondagem...'
                  : `Salvar Sondagem do ${surveyBimester}º Bimestre`}
              </button>
            </form>
          </section>

          {/* Timeline of Evolution (1st -> 4th Bimester) */}
          <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Linha do Tempo — {activeStudent.name}
            </h3>
            <p className="text-xs font-semibold text-slate-500">
              Evolução das hipóteses de escrita ao longo do 1º ano:
            </p>
            <div className="mt-4 space-y-3">
              {([1, 2, 3, 4] as BimesterNumber[]).map((b) => {
                const found = studentSurveys.find((s) => s.bimester === b);
                return (
                  <div
                    key={b}
                    className={`rounded-2xl border-2 p-3.5 text-xs ${
                      found
                        ? 'border-emerald-200 bg-emerald-50/60'
                        : 'border-dashed border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-slate-800">{b}º Bimestre</span>
                      <span className="text-[10px] font-bold text-slate-500">
                        {found ? new Date(found.updatedAt).toLocaleDateString('pt-BR') : 'Sem registro'}
                      </span>
                    </div>
                    {found ? (
                      <>
                        <p className="mt-1 font-display text-sm font-bold text-emerald-900">
                          {HYPOTHESIS_LABELS[found.hypothesis]}
                        </p>
                        {found.sentenceWritten && (
                          <p className="mt-1 text-[11px] font-semibold text-slate-700">
                            Frase: "{found.sentenceWritten}"
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="mt-1 text-[11px] text-slate-400">
                        Clique em "{b}º Bim" ao lado para registrar.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
          </div>
        </div>
      )}

      {/* TAB 4: FLUÊNCIA LEITORA (ÁUDIOS DOS ALUNOS) */}
      {tab === 'fluencia' && (
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="font-display text-xl font-bold text-slate-900">
            Caixa de Fluência Leitora (Leituras Gravadas pelos Alunos)
          </h3>
          <p className="mt-1 text-xs font-semibold text-slate-600">
            Ouça as gravações feitas no Caderno de Leitura, classifique o nível de fluência
            (CNCA/PARC) e envie um recadinho carinhoso que aparece direto na Área da Família!
          </p>

          {fluencyRecords.length === 0 ? (
            <div className="mt-5 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-8 text-center">
              <p className="text-3xl">🎙️</p>
              <p className="mt-2 font-display text-base font-bold text-slate-800">
                Nenhuma leitura gravada ainda
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-500">
                Convide o aluno ou a família a abrir o <strong>Caderno de Leitura</strong> e clicar
                em <strong>"Gravar Minha Leitura"</strong> para o áudio chegar aqui!
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {fluencyRecords.map((rec) => {
                const draft = getReviewDraft(rec);
                return (
                  <div
                    key={rec.id}
                    className="rounded-2xl border-2 border-slate-100 bg-slate-50/70 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-display text-base font-bold text-slate-900">
                          {rec.studentName} •{' '}
                          <span className="text-sky-800">{rec.notebookTitle}</span>
                        </p>
                        <p className="text-[11px] font-semibold text-slate-500">
                          {new Date(rec.createdAt).toLocaleString('pt-BR')} • Palavras:{' '}
                          <strong>{rec.promptText}</strong>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const audio = new Audio(rec.audioDataUrl);
                            void audio.play().catch(() => undefined);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-sky-700"
                        >
                          <Play className="h-3.5 w-3.5 fill-white" />
                          Ouvir Leitura
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteFluency(rec.id)}
                          className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Excluir gravação"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      <select
                        value={draft.level}
                        onChange={(e) =>
                          setReviewDrafts((prev) => ({
                            ...prev,
                            [rec.id]: { ...draft, level: e.target.value as FluencyLevel },
                          }))
                        }
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
                      >
                        {Object.entries(FLUENCY_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        max={10}
                        value={draft.wordsCorrect}
                        onChange={(e) =>
                          setReviewDrafts((prev) => ({
                            ...prev,
                            [rec.id]: { ...draft, wordsCorrect: Number(e.target.value) || 0 },
                          }))
                        }
                        placeholder="Palavras lidas (0-10)"
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
                      />
                      <button
                        type="button"
                        disabled={savingReviewId === rec.id}
                        onClick={async () => {
                          setSavingReviewId(rec.id);
                          try {
                            await onReviewFluency(rec.id, {
                              fluencyLevel: draft.level,
                              wordsCorrect: draft.wordsCorrect,
                              teacherFeedback: draft.feedback,
                            });
                          } finally {
                            setSavingReviewId(null);
                          }
                        }}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5" />
                        {savingReviewId === rec.id ? 'Salvando...' : 'Salvar e Enviar Recado'}
                      </button>
                    </div>

                    <input
                      type="text"
                      value={draft.feedback}
                      onChange={(e) =>
                        setReviewDrafts((prev) => ({
                          ...prev,
                          [rec.id]: { ...draft, feedback: e.target.value },
                        }))
                      }
                      maxLength={300}
                      placeholder="Escreva um recadinho carinhoso para o estudante e a família..."
                      className="mt-2.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </section>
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

      {/* TAB: TESTE CRONOMETRADO 60 PPM DENTRO DE FLUÊNCIA LEITORA */}
      {tab === 'fluencia' && (
        <div className="mt-6">
          <TimedFluencyTest
            student={activeStudent}
            readingBanks={readingBanks}
            voiceClips={voiceClips}
            timedTests={fluencyTimedTests}
            currentUserUid={currentUserUid}
            letterStyle={letterStyle}
            showReadingGuides={showReadingGuides}
            onChangeLetterStyle={onChangeLetterStyle}
            onToggleReadingGuides={onToggleReadingGuides}
            onSaveTimedTest={onSaveTimedFluencyTest}
            onDeleteTimedTest={onDeleteTimedFluencyTest}
          />
        </div>
      )}

      {/* TAB: ESTÚDIO DE VOZ DA PROFESSORA, OBSERVABILIDADE TTS & EQUIPE DOCENTE */}
      {tab === 'voz' && (
        <div className="space-y-6">
          {/* Etapa 5: Discrete Voice / TTS Provider Observability Card */}
          <section className="rounded-3xl border border-sky-200 bg-sky-50/60 p-4 shadow-xs sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold ${
                      neuralTtsStatus.neuralAvailable
                        ? 'bg-emerald-100 text-emerald-950'
                        : 'bg-white text-sky-900 shadow-2xs'
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    {neuralTtsStatus.neuralAvailable
                      ? `Voz Neural Ativa: ${neuralTtsStatus.provider.toUpperCase()} (${neuralTtsStatus.voice || 'pt-BR'})`
                      : 'Modo Fallback Inteligente: Voz Natural pt-BR do Navegador'}
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 shadow-2xs">
                    Cache servidor: {neuralTtsStatus.cachedItems || 0} áudios
                    {typeof neuralTtsStatus.cacheHits === 'number'
                      ? ` (${neuralTtsStatus.cacheHits} hits)`
                      : ''}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-700">
                  Prioridade automática: <strong>1) Áudio gravado pela professora (sempre vence!)</strong> →{' '}
                  <strong>2) Voz Humana da IA Offline (Chirp3-HD • fluida e sem gasto de cota)</strong> →{' '}
                  <strong>3) Web Speech pt-BR natural</strong> (apenas para palavras novas inéditas).
                </p>
                {neuralTtsStatus.lastError && (
                  <p className="text-[11px] font-bold text-amber-900">
                    Último fallback automático registrado: {neuralTtsStatus.lastError}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    speakAsTeacher('BOLA, CASA, RÃ, MAÇÃ E SOL! Vamos ler juntinhos sem pressa.', {
                      slow: false,
                    })
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-sky-700"
                >
                  <Play className="h-3.5 w-3.5 fill-white" />
                  Testar Pronúncia
                </button>
                <button
                  type="button"
                  onClick={() => stopSpeaking()}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
                >
                  <Square className="h-3 w-3" />
                  Parar
                </button>
              </div>
            </div>
          </section>

          {isAdmin && (
            <section className="rounded-3xl border-2 border-slate-300 bg-white p-6 shadow-xs">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    Equipe Docente — Professores Autorizados ({authorizedTeachers.length})
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-slate-600">
                    Adicione aqui o e-mail Google da <strong>Professora Kátia Valeria Rocha</strong>{' '}
                    (e de outros professores da escola) para liberar o acesso ao{' '}
                    <strong>Login de Professor(a)</strong>. Contas fora desta lista entram apenas
                    como Estudante/Pais.
                  </p>
                </div>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!authTeacherEmail.trim()) return;
                  setSavingTeacher(true);
                  try {
                    await onAddAuthorizedTeacher({
                      email: authTeacherEmail.trim(),
                      name: authTeacherName.trim() || 'Professora',
                      school: authTeacherSchool.trim() || 'Escola Municipal',
                    });
                    setAuthTeacherEmail('');
                    setAuthTeacherName('');
                  } finally {
                    setSavingTeacher(false);
                  }
                }}
                className="mt-4 grid gap-2.5 sm:grid-cols-4"
              >
                <input
                  type="email"
                  required
                  value={authTeacherEmail}
                  onChange={(e) => setAuthTeacherEmail(e.target.value)}
                  placeholder="E-mail Google da professora"
                  maxLength={254}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                />
                <input
                  type="text"
                  required
                  value={authTeacherName}
                  onChange={(e) => setAuthTeacherName(e.target.value)}
                  placeholder="Nome (ex.: Profª Kátia Rocha)"
                  maxLength={80}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                />
                <input
                  type="text"
                  value={authTeacherSchool}
                  onChange={(e) => setAuthTeacherSchool(e.target.value)}
                  placeholder="Escola"
                  maxLength={100}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                />
                <button
                  type="submit"
                  disabled={savingTeacher}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-extrabold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  <UserPlus className="h-4 w-4" />
                  {savingTeacher ? 'Autorizando...' : 'Autorizar Professor(a)'}
                </button>
              </form>

              {authorizedTeachers.length > 0 && (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {authorizedTeachers.map((t) => (
                    <div
                      key={t.email}
                      className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-extrabold text-slate-900">{t.name}</p>
                        <p className="font-semibold text-slate-500">
                          {t.email} • {t.school}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onRemoveAuthorizedTeacher(t.email)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Revogar acesso docente"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            {(() => {
              const greetingPrompts = [
                {
                  key: 'welcome',
                  label: 'Boas-vindas do AlfaMundo',
                  tag: 'Saudação',
                  sampleText: 'Olá, explorador! Que alegria ver você no AlfaMundo hoje!',
                },
                {
                  key: 'praise_correct',
                  label: 'Elogio ao acertar',
                  tag: 'Incentivo',
                  sampleText: 'Muito bem! Você acertou e ganhou uma estrela!',
                },
              ];

              const phonemePrompts = PHONEME_CARDS.map((p) => ({
                key: p.promptKey,
                label: `Fonema ${p.grapheme} (${p.phonemeNotation}) — ${p.exampleWord}`,
                tag: `${p.block}º Bim`,
                sampleText: p.spokenSound,
              }));

              const allNotebookPrompts = READING_NOTEBOOK_DAYS.flatMap((day) =>
                day.words.map((w) => ({
                  key: w.promptKey,
                  bimester: day.bimester,
                  label: `${w.emoji} Palavra: ${w.word}`,
                  tag: `${day.bimester}º Bim • ${w.syllables.join('-')}`,
                  sampleText: `${w.word.toLowerCase()}. Em sílabas: ${w.syllables.join(', ')}. ${w.word.toLowerCase()}.`,
                }))
              );

              const allDiagnosticPrompts = DIAGNOSTIC_DICTATION_DECKS.flatMap((deck) => [
                ...deck.words.map((w) => ({
                  key: w.promptKey,
                  label: `${w.emoji} Ditado: ${w.word}`,
                  tag: `${deck.bimester}º Bim • ${deck.semanticField} • ${w.slotLabel}`,
                  sampleText: w.spokenPrompt,
                })),
                {
                  key: deck.sentence.promptKey,
                  label: `${deck.sentence.emoji} Frase: ${deck.sentence.text}`,
                  tag: `${deck.bimester}º Bim • ${deck.semanticField} • Frase`,
                  sampleText: deck.sentence.spokenPrompt,
                },
              ]);

              const allCombined = [
                ...greetingPrompts,
                ...phonemePrompts,
                ...allNotebookPrompts,
                ...allDiagnosticPrompts,
              ];
              const visiblePrompts =
                voiceCategory === 'fonemas'
                  ? [...greetingPrompts, ...phonemePrompts]
                  : voiceCategory === 'caderno'
                    ? allNotebookPrompts.filter((w) => w.bimester === voiceNotebookBim)
                    : voiceCategory === 'ditado'
                      ? allDiagnosticPrompts
                      : allCombined.filter((item) => Boolean(voiceClips[item.key]));

              return (
                <>
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h3 className="font-display text-xl font-bold text-slate-900">
                        Estúdio de Voz — Fonemas, Caderno & Ditado ({Object.keys(voiceClips).length} gravados)
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-slate-600">
                        <strong>Grave direto pelo microfone</strong> ou{' '}
                        <strong>envie um áudio gravado no celular/WhatsApp</strong> (.mp3, .m4a,
                        .ogg, .wav até 255 KB). Onde houver gravação, o AlfaMundo usa a voz real da
                        Professora Kátia!
                      </p>
                    </div>
                  </div>

                  {/* Category Tabs */}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setVoiceCategory('fonemas')}
                      className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                        voiceCategory === 'fonemas'
                          ? 'bg-teal-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      🗣️ Saudações & 20 Fonemas ({greetingPrompts.length + phonemePrompts.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setVoiceCategory('caderno')}
                      className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                        voiceCategory === 'caderno'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      📓 Caderno de Leitura (40 Palavras)
                    </button>
                    <button
                      type="button"
                      onClick={() => setVoiceCategory('ditado')}
                      className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                        voiceCategory === 'ditado'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      ✏️ Ditado Diagnóstico ({allDiagnosticPrompts.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setVoiceCategory('gravados')}
                      className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                        voiceCategory === 'gravados'
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      ✅ Já Gravados ({Object.keys(voiceClips).length})
                    </button>
                  </div>

                  {voiceCategory === 'caderno' && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {READING_NOTEBOOK_DAYS.map((day) => (
                        <button
                          key={day.id}
                          type="button"
                          onClick={() => setVoiceNotebookBim(day.bimester)}
                          className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                            voiceNotebookBim === day.bimester
                              ? 'bg-emerald-100 text-emerald-950 ring-2 ring-emerald-400'
                              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {day.title}
                        </button>
                      ))}
                    </div>
                  )}

                  {voiceStatus && (
                    <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-900">
                      {voiceStatus}
                    </div>
                  )}

                  {visiblePrompts.length === 0 ? (
                    <div className="mt-4 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs font-semibold text-slate-500">
                      Nenhum áudio gravado ainda. Escolha um fonema ou palavra nas abas acima para
                      gravar ou enviar!
                    </div>
                  ) : (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {visiblePrompts.map((item) => {
                        const savedClip = voiceClips[item.key];
                        const isRecordingThis = recordingKey === item.key;
                        const isUploadingThis = uploadingKey === item.key;

                        return (
                          <div
                            key={item.key}
                            className="flex flex-col justify-between rounded-2xl border-2 border-slate-100 bg-slate-50/70 p-4"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <span className="text-[10px] font-extrabold uppercase text-slate-400">
                                    {item.tag}
                                  </span>
                                  <h4 className="font-display text-sm font-bold text-slate-900">
                                    {item.label}
                                  </h4>
                                </div>
                                {savedClip ? (
                                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                                    <CheckCircle2 className="h-3 w-3" />
                                    Gravada
                                  </span>
                                ) : (
                                  <span className="shrink-0 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                                    Padrão
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-[11px] italic text-slate-600">
                                "{item.sampleText}"
                              </p>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-1.5">
                              {isRecordingThis ? (
                                <button
                                  type="button"
                                  onClick={stopRecording}
                                  className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-rose-700"
                                >
                                  <Square className="h-3 w-3 fill-white" />
                                  Parar
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={recordingKey !== null || isUploadingThis}
                                  onClick={() => void startRecording(item.key, item.label)}
                                  className="inline-flex items-center gap-1 rounded-xl bg-amber-500 px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-amber-600 disabled:opacity-50"
                                >
                                  <Mic className="h-3 w-3" />
                                  {savedClip ? 'Regravar' : 'Gravar'}
                                </button>
                              )}

                              <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-sky-300 bg-sky-50 px-2.5 py-1.5 text-[11px] font-extrabold text-sky-900 hover:bg-sky-100">
                                <Upload className="h-3 w-3" />
                                <span>{isUploadingThis ? 'Enviando...' : 'Enviar'}</span>
                                <input
                                  type="file"
                                  accept="audio/*,.mp3,.m4a,.ogg,.wav,.webm"
                                  disabled={recordingKey !== null || isUploadingThis}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    e.target.value = '';
                                    void handleAudioFileUpload(item.key, item.label, file);
                                  }}
                                  className="hidden"
                                />
                              </label>

                              <button
                                type="button"
                                onClick={() =>
                                  speakAsTeacher(item.sampleText, {
                                    promptKey: item.key,
                                    voiceClips,
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                              >
                                {savedClip ? (
                                  <Play className="h-3 w-3" />
                                ) : (
                                  <Volume2 className="h-3 w-3" />
                                )}
                                Ouvir
                              </button>

                              {savedClip && (
                                <button
                                  type="button"
                                  onClick={() => void onDeleteVoiceClip(savedClip.id)}
                                  className="ml-auto rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                  title="Remover gravação"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              );
            })()}
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Plano de Curso 1º Ano (4 Bimestres • Método Fônico)
              </h3>
              <div className="mt-3 space-y-2.5">
                {COURSE_PLAN_1ANO.map((b) => (
                  <div key={b.bimester} className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-slate-900">
                        {b.label} ({b.cncaCycle}) — {b.title}
                      </span>
                      <span className="rounded bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold text-sky-900">
                        {b.saebDescriptors.join(', ')}
                      </span>
                    </div>
                    <p className="mt-1 font-bold text-teal-800">{b.phonicSequence}</p>
                    <p className="mt-0.5 font-semibold text-slate-600">{b.goal}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Cronograma 2027 — Projeto Autoral SME
              </h3>
              <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-amber-50 text-amber-950">
                    <tr>
                      <th className="px-3 py-2 font-extrabold">Etapa</th>
                      <th className="px-3 py-2 font-extrabold">Desenvolvimento</th>
                      <th className="px-3 py-2 font-extrabold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ROADMAP_2027.map((row) => (
                      <tr key={row.etapa}>
                        <td className="px-3 py-2 font-extrabold text-slate-800">{row.etapa}</td>
                        <td className="px-3 py-2 font-semibold text-slate-600">
                          {row.desenvolvimento}
                        </td>
                        <td className="px-3 py-2">
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
