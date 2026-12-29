import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, KeyRound, Loader2, LogOut } from 'lucide-react';
import './data/trails';
import { AccessibilityBar } from './components/AccessibilityBar';
import {
  DailyChallengeModal,
  getDailyChallengeStorageKey,
} from './components/DailyChallengeModal';
import {
  LoginPortal,
  type EmailLoginPayload,
  type EmailSignupPayload,
} from './components/LoginPortal';
import { MobileMoreDrawer } from './components/MobileMoreDrawer';
import {
  MultiYearMissionPlayer,
  type MultiYearMissionCompletionPayload,
} from './components/MultiYearMissionPlayer';
import {
  buildParentNotifications,
  countUnreadParentNotifications,
} from './components/ParentNotificationsPanel';
import { ParentalGateModal } from './components/ParentalGateModal';
import { PaywallScreen } from './components/PaywallScreen';
import type { PlanAttachmentUploadPayload } from './components/PlanAttachmentsManager';
import type { PrintableBatchScope, SheetKind } from './components/PrintableStudio';
import { PwaInstallBanner } from './components/PwaInstallBanner';
import { RecompositionPortalModal } from './components/RecompositionPortalModal';
import { StudentPassportModal } from './components/StudentPassportModal';
import { canStudentAccessMission } from './lib/recompositionEngine';
import type { TeacherTabId } from './components/TeacherDashboard';
import { EnrollmentGateScreen } from './components/EnrollmentGateScreen';
import { GradeTrailOverview } from './components/GradeTrailOverview';
import { GradeYearSelector } from './components/GradeYearSelector';
import { WorldMap } from './components/WorldMap';
import { AppHeader } from "./components/layout/AppHeader";
import { AppStatusBanners } from "./components/layout/AppStatusBanners";
import { LockedActivityCard } from "./components/layout/LockedActivityCard";
import { MobileBottomNav } from "./components/layout/MobileBottomNav";
import {
  buildMobileDrawerItems,
  getCurrentScreenTitle,
} from "./components/layout/navigationHelpers";
import {
  fluencyCategoryToBimester,
  getEffectiveReleaseForTurma,
  isActivityReleasedForStudent,
  type TeacherReleaseSettingsDoc,
} from './data/activityCatalog';
import { createDemoStudent, MARKET_ITEMS } from './data/curriculum';
import { getFluencyBanksForGrade } from './data/multiYearActivities';
import {
  ALFAMUNDO_INSTITUTIONAL_TITLE,
  ALFAMUNDO_PEDAGOGICAL_AUTHOR,
  ALFAMUNDO_STAGE_LABEL,
} from './data/pedagogicalCatalog';
import {
  auth,
  resendVerificationEmail,
  sendPasswordReset,
  signInWithEmailPassword,
  signInWithGoogle,
  signOutUser,
  signUpWithEmailPassword,
} from './lib/firebase';
import {
  addAuthorizedTeacherInCloud,
  approveEnrollmentRequestInCloud,
  batchCreateStudentsInCloud,
  BOOTSTRAPPED_ADMIN_EMAIL,
  cancelEnrollmentRequestInCloud,
  consumePreEnrollmentInCloud,
  createClassCodeInCloud,
  createDiagnosticSessionInCloud,
  createFluencyRecordInCloud,
  createFluencyTimedTestInCloud,
  createPedagogicalPlanInCloud,
  createPlanAttachmentInCloud,
  createPreEnrollmentByEmailInCloud,
  createReadingBankInCloud,
  createStudentInCloud,
  deleteClassCodeInCloud,
  deleteDiagnosticSessionInCloud,
  deleteFluencyRecordInCloud,
  deleteFluencyTimedTestInCloud,
  deletePedagogicalPlanInCloud,
  deletePlanAttachmentInCloud,
  deleteReadingBankInCloud,
  deleteStudentInCloud,
  deleteVoiceClipInCloud,
  loadPlanAttachmentChunksFromCloud,
  normalizeEmail,
  reactivateStudentEnrollmentInCloud,
  assignRecompositionMissionInCloud,
  completeRecompositionAssignmentInCloud,
  createPedagogicalInterventionInCloud,
  deletePedagogicalInterventionInCloud,
  recordAttemptLogInCloud,
  recordMissionAttemptInCloud,
  regenerateClassCodeInCloud,
  rejectEnrollmentRequestInCloud,
  removeAuthorizedTeacherInCloud,
  removeRecompositionAssignmentInCloud,
  removeStudentEnrollmentInCloud,
  replacePlanAttachmentFileInCloud,
  requestClassEnrollmentByCodeInCloud,
  reviewFluencyRecordInCloud,
  revokePreEnrollmentInCloud,
  saveDiagnosticSurveyInCloud,
  saveReadingEntryInCloud,
  saveTeacherReleaseSettingsInCloud,
  saveVoiceClipInCloud,
  toggleClassCodeActiveInCloud,
  toggleReadingBankActiveInCloud,
  transferStudentClassInCloud,
  updateClassCodeTeacherNameInCloud,
  updatePedagogicalPlanInCloud,
  updatePlanAttachmentSharingInCloud,
  updateReadingBankInCloud,
  updateStudentFamilyEmailInCloud,
  updateStudentInCloud,
  validateDiagnosticSessionInCloud,
  type PedagogicalPlanInput,
} from './lib/firestoreStore';
import {
  getStoredLetterStyle,
  getStoredReadingGuides,
  setStoredLetterStyle,
  setStoredReadingGuides,
  type LetterStyle,
} from './lib/literacyFormat';
import {
  getSelectedVoiceURI,
  useSpeechState,
} from './lib/speech';
import { normalizeStudentName } from './lib/studentDedupe';
import {
  evaluateSubscriptionAccess,
  getDevSubscriptionOverride,
  setDevSubscriptionOverride,
  type DevSubscriptionOverride,
} from './lib/subscription';
import type {
  AccountRole,
  AppView,
  AttemptLog,
  BimesterNumber,
  ClassCode,
  DiagnosticHypothesis,
  DiagnosticSession,
  DiagnosticSurvey,
  EnrollmentRequest,
  FluencyLevel,
  FluencyRecord,
  FluencyTimedTest,
  GradeYear,
  InclusiveSettings,
  LearningIndicatorId,
  LiteracyPhase,
  MarketItem,
  MissionAttemptRecord,
  MultiYearMission,
  PedagogicalPlanAttachment,
  PreEnrollment,
  ReadingBankCategory,
  ReadingBankItem,
  ReadingEntry,
  SchoolShift,
  StudentProfile,
  TerritoryId,
  UserAreaMode,
} from './types/alfamundo';

const FamilySpace = lazy(() =>
  import('./components/FamilySpace').then((m) => ({ default: m.FamilySpace }))
);
const InteractiveDiagnostic = lazy(() =>
  import('./components/InteractiveDiagnostic').then((m) => ({ default: m.InteractiveDiagnostic }))
);
const LetterMarket = lazy(() =>
  import('./components/LetterMarket').then((m) => ({ default: m.LetterMarket }))
);
const LetterTracingBoard = lazy(() =>
  import('./components/LetterTracingBoard').then((m) => ({ default: m.LetterTracingBoard }))
);
const MissionPlayer = lazy(() =>
  import('./components/MissionPlayer').then((m) => ({ default: m.MissionPlayer }))
);
const PhonicsBoard = lazy(() =>
  import('./components/PhonicsBoard').then((m) => ({ default: m.PhonicsBoard }))
);
const PrintableStudio = lazy(() =>
  import('./components/PrintableStudio').then((m) => ({ default: m.PrintableStudio }))
);
const ReadingNotebook = lazy(() =>
  import('./components/ReadingNotebook').then((m) => ({ default: m.ReadingNotebook }))
);
const TeacherDashboard = lazy(() =>
  import('./components/TeacherDashboard').then((m) => ({ default: m.TeacherDashboard }))
);
const TimedFluencyTest = lazy(() =>
  import('./components/TimedFluencyTest').then((m) => ({ default: m.TimedFluencyTest }))
);

import { LAST_LOGIN_ROLE_KEY, useAlfaMundoCloud } from "./hooks/useAlfaMundoCloud";

function getTodayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function App() {
  const [showLoginPortal, setShowLoginPortal] = useState(false);
  const [loginBusyRole, setLoginBusyRole] = useState<AccountRole | null>(null);
  const [portalNotice, setPortalNotice] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<{
    message: string;
    showStandaloneLink: boolean;
  } | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [notifVersion, setNotifVersion] = useState(0);
  const [devSubOverride, setDevSubOverride] = useState<DevSubscriptionOverride>(() =>
    getDevSubscriptionOverride()
  );

  const [demoStudent, setDemoStudent] = useState<StudentProfile>(() => {
    const base = createDemoStudent();
    try {
      const raw = window.localStorage.getItem('alfamundo_inclusive_settings_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<InclusiveSettings>;
        return {
          ...base,
          inclusiveSettings: { ...base.inclusiveSettings, ...parsed },
        };
      }
    } catch {
      // ignora erro de leitura do localStorage
    }
    return base;
  });
  const [demoLogs, setDemoLogs] = useState<AttemptLog[]>([]);
  const [demoReading] = useState<ReadingEntry[]>([]);
  const [demoSurveys] = useState<DiagnosticSurvey[]>([]);
  const [demoDiagnosticSessions, setDemoDiagnosticSessions] = useState<DiagnosticSession[]>([]);
  const [demoFluency] = useState<FluencyRecord[]>([]);
  const [demoTimedTests, setDemoTimedTests] = useState<FluencyTimedTest[]>([]);
  const [demoMissionAttempts, setDemoMissionAttempts] = useState<MissionAttemptRecord[]>([]);
  const [activeMultiYearMission, setActiveMultiYearMission] = useState<MultiYearMission | null>(null);
  const [showPassportModal, setShowPassportModal] = useState(false);
  const [showRecompositionModal, setShowRecompositionModal] = useState(false);

  const [areaMode, setAreaMode] = useState<UserAreaMode>("estudante");
  const [view, setView] = useState<AppView>("mapa");
  const [teacherTab, setTeacherTab] = useState<TeacherTabId>("turma");
  const [familyTab, setFamilyTab] = useState<"resumo" | "acompanhamento">("resumo");
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [parentalGatePending, setParentalGatePending] = useState<{
    actionLabel: string;
    onConfirm: () => void;
  } | null>(null);
  const [printPreset, setPrintPreset] = useState<SheetKind>("boletim");
  const [printScope, setPrintScope] = useState<PrintableBatchScope>("single");
  const [activeTerritory, setActiveTerritory] = useState<TerritoryId>("ilha");
  const [selectedBimester, setSelectedBimester] = useState<BimesterNumber | null>(null);
  const [teacherSelectedGradeYear, setTeacherSelectedGradeYear] = useState<GradeYear>(1);
  const [showInclusiveBar, setShowInclusiveBar] = useState(false);
  const [showDailyChallenge, setShowDailyChallenge] = useState(false);
  const [dailyChallengeVersion, setDailyChallengeVersion] = useState(0);
  const [selectedVoiceUri, setSelectedVoiceUriState] = useState<string>(() =>
    getSelectedVoiceURI()
  );
  const [letterStyle, setLetterStyleState] = useState<LetterStyle>(() => getStoredLetterStyle());
  const [showReadingGuides, setShowReadingGuidesState] = useState<boolean>(() =>
    getStoredReadingGuides()
  );
  const speechState = useSpeechState();

  const {
    user,
    authReady,
    accountProfile,
    setAccountProfile,
    cloudStudents,
    studentsLoaded,
    attemptLogs,
    readingEntries,
    surveys,
    diagnosticSessions,
    pedagogicalPlans,
    planAttachments,
    sharedParentPlans,
    sharedParentAttachments,
    releaseDoc,
    fluencyRecords,
    fluencyTimedTests,
    voiceClips,
    classCodes,
    enrollmentRequests,
    preEnrollments,
    missionAttempts,
    recompositionAssignments,
    pedagogicalInterventions,
    authorizedTeachers,
    bnccSkills,
    readingBanks,
    selectedStudentId,
    setSelectedStudentId,
    pendingEmailChildRef,
    ptVoices,
    neuralTtsStatus,
  } = useAlfaMundoCloud({
    setAreaMode,
    setView,
    setAuthNotice,
    setErrorBanner,
  });

  const handleChangeLetterStyle = (next: LetterStyle) => {
    setLetterStyleState(next);
    setStoredLetterStyle(next);
  };

  const handleToggleReadingGuides = () => {
    setShowReadingGuidesState((prev) => {
      const next = !prev;
      setStoredReadingGuides(next);
      return next;
    });
  };

  const todayKey = useMemo(() => getTodayDateKey(), []);
  const isTeacherAccount = accountProfile?.accountRole === "teacher";
  const isAdminAccount = normalizeEmail(user?.email) === BOOTSTRAPPED_ADMIN_EMAIL;

  const subscriptionEval = useMemo(
    () => evaluateSubscriptionAccess(accountProfile, devSubOverride),
    [accountProfile, devSubOverride]
  );

  const handleSimulateSubscription = (mode: DevSubscriptionOverride) => {
    setDevSubscriptionOverride(mode);
    setDevSubOverride(mode);
  };

  const activeStudent: StudentProfile = useMemo(() => {
    if (user && cloudStudents.length > 0) {
      if (!isTeacherAccount) {
        const selected = cloudStudents.find((s) => s.id === selectedStudentId);
        if (selected && selected.ownerId !== user.uid && selected.enrollmentStatus === 'approved') {
          return selected;
        }
        const approved = cloudStudents.find(
          (s) => s.ownerId !== user.uid && s.enrollmentStatus === 'approved'
        );
        if (approved) return approved;
      }
      return cloudStudents.find((s) => s.id === selectedStudentId) || cloudStudents[0];
    }
    return demoStudent;
  }, [user, isTeacherAccount, cloudStudents, selectedStudentId, demoStudent]);

  // Sincroniza tamanho de fonte e modo de redução de estímulos no <html> para todas as telas
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const scale = activeStudent.inclusiveSettings?.fontScale || 'normal';
    const reduced = Boolean(
      activeStudent.inclusiveSettings?.reducedMotion ||
        activeStudent.inclusiveSettings?.highContrast
    );
    document.documentElement.dataset.fontScale = scale;
    document.documentElement.dataset.reducedMotion = reduced ? 'true' : 'false';
  }, [
    activeStudent.inclusiveSettings?.fontScale,
    activeStudent.inclusiveSettings?.reducedMotion,
    activeStudent.inclusiveSettings?.highContrast,
  ]);

  const effectiveMissionAttempts = user ? missionAttempts : demoMissionAttempts;

  const handleCompleteMultiYearMission = async (
    payload: MultiYearMissionCompletionPayload
  ) => {
    const now = new Date().toISOString();
    if (!auth.currentUser) {
      setDemoMissionAttempts((prev) => [
        {
          id: `demo_${Date.now()}`,
          ownerId: 'demo',
          parentUid: '',
          familyEmail: '',
          studentId: activeStudent.id,
          studentName: activeStudent.name,
          missionCode: payload.mission.missionCode,
          gradeYear: payload.mission.gradeYear,
          phaseNumber: payload.mission.phaseNumber,
          bimester: payload.mission.bimester,
          activityType: payload.mission.activityType,
          bnccCodes: payload.mission.bnccCodes,
          saebCodes: payload.mission.saebCodes,
          score: payload.score,
          totalQuestions: payload.totalQuestions,
          starsEarned: payload.starsEarned,
          indicatorId: payload.indicatorId,
          fluencyMetrics: payload.fluencyMetrics,
          writtenResponse: payload.writtenResponse,
          adaptedModeUsed: payload.adaptedModeUsed,
          source: 'digital',
          createdAt: now,
        },
        ...prev,
      ]);
      setDemoStudent((prev) => ({
        ...prev,
        stars: prev.stars + payload.starsEarned,
        totalStarsEarned: prev.totalStarsEarned + payload.starsEarned,
        updatedAt: now,
      }));
      return;
    }

    try {
      const targetStudent = approvedStudentForFamily || activeStudent;
      await recordMissionAttemptInCloud(targetStudent.ownerId, {
        parentUid: targetStudent.parentUid || '',
        familyEmail: targetStudent.familyEmail || user?.email || '',
        studentId: targetStudent.id,
        studentName: targetStudent.name,
        missionCode: payload.mission.missionCode,
        gradeYear: payload.mission.gradeYear,
        phaseNumber: payload.mission.phaseNumber,
        bimester: payload.mission.bimester,
        activityType: payload.mission.activityType,
        bnccCodes: payload.mission.bnccCodes,
        saebCodes: payload.mission.saebCodes,
        score: payload.score,
        totalQuestions: payload.totalQuestions,
        starsEarned: payload.starsEarned,
        indicatorId: payload.indicatorId,
        fluencyMetrics: payload.fluencyMetrics,
        writtenResponse: payload.writtenResponse,
        adaptedModeUsed: payload.adaptedModeUsed,
        source: 'digital',
      });
      await updateStudentInCloud(targetStudent.id, {
        stars: targetStudent.stars + payload.starsEarned,
        totalStarsEarned: targetStudent.totalStarsEarned + payload.starsEarned,
      });
      // Se esta missão estava atribuída no Portal da Recomposição, marca como concluída
      // (nunca altera gradeYear nem retira estrelas/medalhas).
      const matchingAssignment = recompositionAssignments.find(
        (a) =>
          a.studentId === targetStudent.id &&
          a.missionCode === payload.mission.missionCode &&
          a.status === 'ativa'
      );
      if (matchingAssignment) {
        await completeRecompositionAssignmentInCloud(
          targetStudent.id,
          payload.mission.missionCode
        );
      }
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Não foi possível salvar o progresso da missão.'
      );
    }
  };

  const handleStartMultiYearMission = (mission: MultiYearMission) => {
    const targetStudent = approvedStudentForFamily || activeStudent;
    if (
      !canStudentAccessMission(
        targetStudent,
        mission,
        recompositionAssignments,
        isTeacherAccount
      )
    ) {
      setErrorBanner(
        'Esta atividade pertence a outro ano escolar e só pode ser acessada quando liberada pela professora no Portal da Recomposição.'
      );
      return;
    }
    if (
      isGrade1ReleaseEnforced &&
      mission.gradeYear === 1 &&
      !(
        hasAnyNotebookReleased ||
        hasAnyFluencyReleased ||
        hasAnyDiagnosticReleased ||
        ['floresta', 'ilha', 'reino', 'trem', 'vila', 'castelo'].some((t) =>
          checkActivityReleased(`territory:${t}`)
        )
      )
    ) {
      setErrorBanner(
        'A professora ainda não liberou atividades do 1º ano para a sua turma. Peça para liberar no Controle de Liberações.'
      );
      return;
    }
    setActiveMultiYearMission(mission);
  };

  const handleAssignRecompositionMission = async (
    student: StudentProfile,
    mission: MultiYearMission,
    options: { reason: string; source: 'diagnostico_validado' | 'recomendacao_docente' }
  ) => {
    if (!auth.currentUser || !isTeacherAccount) return;
    await assignRecompositionMissionInCloud(auth.currentUser.uid, student, mission, options);
  };

  const handleRemoveRecompositionAssignment = async (assignmentId: string) => {
    if (!auth.currentUser || !isTeacherAccount) return;
    await removeRecompositionAssignmentInCloud(assignmentId);
  };

  const handleRecordManualPrintAttempt = async (input: {
    student: StudentProfile;
    mission: MultiYearMission;
    indicatorId: LearningIndicatorId;
    score: number;
    starsEarned: number;
    teacherNote: string;
  }) => {
    if (!auth.currentUser || !isTeacherAccount) return;
    await recordMissionAttemptInCloud(auth.currentUser.uid, {
      parentUid: '',
      familyEmail: input.student.familyEmail || '',
      studentId: input.student.id,
      studentName: input.student.name,
      missionCode: input.mission.missionCode,
      gradeYear: input.mission.gradeYear,
      phaseNumber: input.mission.phaseNumber,
      bimester: input.mission.bimester,
      activityType: input.mission.activityType,
      bnccCodes: input.mission.bnccCodes,
      saebCodes: input.mission.saebCodes,
      score: input.score,
      totalQuestions: input.mission.questions.length,
      starsEarned: input.starsEarned,
      indicatorId: input.indicatorId,
      adaptedModeUsed: false,
      source: 'impresso',
      teacherNote: input.teacherNote,
    });
    await updateStudentInCloud(input.student.id, {
      stars: input.student.stars + input.starsEarned,
      totalStarsEarned: input.student.totalStarsEarned + input.starsEarned,
    });
  };

  const handleCreateIntervention = async (input: {
    scope: 'aluno' | 'turma';
    studentId?: string;
    studentName?: string;
    turma: string;
    gradeYear: GradeYear;
    date: string;
    focusSkill: string;
    indicatorBefore?: LearningIndicatorId;
    notes: string;
  }) => {
    if (!auth.currentUser || !isTeacherAccount) return;
    await createPedagogicalInterventionInCloud(auth.currentUser.uid, input);
  };

  const handleDeleteIntervention = async (id: string) => {
    if (!auth.currentUser || !isTeacherAccount) return;
    await deletePedagogicalInterventionInCloud(id);
  };

  // Regra estrita de bloqueio por matrícula aprovada:
  // Contas autenticadas de Estudante/Pais só acessam trilhas quando há matrícula aprovada em uma turma docente.
  const approvedStudentForFamily = useMemo(() => {
    if (!user || isTeacherAccount) return null;
    if (
      activeStudent.ownerId !== user.uid &&
      activeStudent.enrollmentStatus === 'approved'
    ) {
      return activeStudent;
    }
    return (
      cloudStudents.find(
        (s) => s.ownerId !== user.uid && s.enrollmentStatus === 'approved'
      ) || null
    );
  }, [user, isTeacherAccount, activeStudent, cloudStudents]);

  const isEnrollmentBlocked = Boolean(
    user && !isTeacherAccount && studentsLoaded && !approvedStudentForFamily
  );

  const enrolledGradeYear: GradeYear | null = isTeacherAccount
    ? null
    : approvedStudentForFamily?.gradeYear || (user ? null : 1);

  // Alunos/Pais ficam estritamente travados no ano escolar da sua matrícula aprovada.
  const effectiveGradeYear: GradeYear = isTeacherAccount
    ? teacherSelectedGradeYear
    : enrolledGradeYear || 1;

  const handleSelectGradeYear = (year: GradeYear) => {
    if (!isTeacherAccount) return;
    setTeacherSelectedGradeYear(year);
  };

  const isClassroomLinkedStudent = Boolean(
    user &&
      !isTeacherAccount &&
      approvedStudentForFamily &&
      accountProfile?.linkedTeacherId &&
      activeStudent.ownerId !== user.uid
  );
  const isGrade1ReleaseEnforced = isClassroomLinkedStudent && effectiveGradeYear === 1;
  const effectiveReleaseConfig = useMemo(
    () => getEffectiveReleaseForTurma(releaseDoc, activeStudent.turma),
    [releaseDoc, activeStudent.turma]
  );
  const checkActivityReleased = (activityKey: string) =>
    isActivityReleasedForStudent({
      enforced: isGrade1ReleaseEnforced,
      releaseDoc,
      studentTurma: activeStudent.turma,
      activityKey,
    });
  const studentReadingBanks = useMemo(() => {
    if (!isGrade1ReleaseEnforced) return readingBanks;
    return readingBanks.filter((bank) =>
      checkActivityReleased(`fluency:${fluencyCategoryToBimester(bank.category)}`)
    );
  }, [readingBanks, isGrade1ReleaseEnforced, releaseDoc, activeStudent.turma]);

  const effectiveLogs = user ? attemptLogs : demoLogs;
  const effectiveReading = user ? readingEntries : demoReading;
  const effectiveSurveys = user ? surveys : demoSurveys;
  const effectiveDiagnosticSessions = user ? diagnosticSessions : demoDiagnosticSessions;
  const effectiveFluency = user ? fluencyRecords : demoFluency;
  const effectiveTimedTests = user ? fluencyTimedTests : demoTimedTests;

  const parentNotifications = useMemo(
    () =>
      buildParentNotifications({
        studentId: activeStudent.id,
        studentTurma: activeStudent.turma,
        sharedPlans: sharedParentPlans,
        sharedAttachments: sharedParentAttachments,
        releaseDoc,
        fluencyRecords: effectiveFluency,
        diagnosticSessions: effectiveDiagnosticSessions,
        surveys: effectiveSurveys,
      }),
    [
      activeStudent.id,
      activeStudent.turma,
      sharedParentPlans,
      sharedParentAttachments,
      releaseDoc,
      effectiveFluency,
      effectiveDiagnosticSessions,
      effectiveSurveys,
    ]
  );

  const unreadParentNotifCount = useMemo(() => {
    void notifVersion;
    return countUnreadParentNotifications(parentNotifications);
  }, [parentNotifications, notifVersion]);

  const todayReadingEntry = useMemo(
    () =>
      effectiveReading.find(
        (e) => e.studentId === activeStudent.id && e.dateKey === todayKey
      ),
    [effectiveReading, activeStudent.id, todayKey]
  );

  const handlePortalGoogleLogin = async (role: AccountRole) => {
    setLoginBusyRole(role);
    setPortalNotice(null);
    setAuthNotice(null);
    try {
      try {
        window.localStorage.setItem(LAST_LOGIN_ROLE_KEY, role);
      } catch {
        // Ignore storage errors
      }
      const res = await signInWithGoogle();
      if (!res.user) {
        if (res.errorMessage) {
          setPortalNotice(res.errorMessage);
          setAuthNotice({
            message: res.errorMessage,
            showStandaloneLink: res.needsStandaloneBrowser,
          });
        }
        return;
      }
      setShowLoginPortal(false);
    } finally {
      setLoginBusyRole(null);
    }
  };

  const handleParentEmailSignUp = async (payload: EmailSignupPayload) => {
    setLoginBusyRole('student');
    setPortalNotice(null);
    setAuthNotice(null);
    try {
      try {
        window.localStorage.setItem(LAST_LOGIN_ROLE_KEY, 'student');
      } catch {
        // Ignore
      }
      pendingEmailChildRef.current = {
        childFullName: payload.childFullName,
        turma: payload.turma,
        turno: payload.turno,
      };
      const res = await signUpWithEmailPassword({
        email: payload.email,
        password: payload.password,
        displayName: payload.parentName,
      });
      if (!res.user) {
        pendingEmailChildRef.current = null;
        if (res.errorMessage) {
          setPortalNotice(res.errorMessage);
        }
        return;
      }
      setShowLoginPortal(false);
      setAuthNotice({
        message: `Conta criada com 7 dias grátis para ${payload.childFullName}! Enviamos um e-mail de confirmação para ${payload.email}.`,
        showStandaloneLink: false,
      });
    } finally {
      setLoginBusyRole(null);
    }
  };

  const handleParentEmailSignIn = async (payload: EmailLoginPayload) => {
    setLoginBusyRole('student');
    setPortalNotice(null);
    setAuthNotice(null);
    try {
      try {
        window.localStorage.setItem(LAST_LOGIN_ROLE_KEY, 'student');
      } catch {
        // Ignore
      }
      const res = await signInWithEmailPassword(payload);
      if (!res.user) {
        if (res.errorMessage) {
          setPortalNotice(res.errorMessage);
        }
        return;
      }
      setShowLoginPortal(false);
    } finally {
      setLoginBusyRole(null);
    }
  };

  const handleResetPassword = async (email: string) => {
    const res = await sendPasswordReset(email);
    setPortalNotice(res.message);
  };

  const switchAreaMode = (nextMode: UserAreaMode) => {
    if (nextMode === 'educador' && !isTeacherAccount) {
      setPortalNotice(
        'A Área do Educador é exclusiva para contas de Professores autorizados. Entre com sua conta Google de professor abaixo.'
      );
      setShowLoginPortal(true);
      return;
    }
    setAreaMode(nextMode);
    if (nextMode === 'educador') {
      if (view !== 'professor' && view !== 'impressas') {
        setView('professor');
      }
    } else if (view === 'professor' || view === 'impressas') {
      setView('mapa');
    }
  };

  const ensureSignedInAndStudent = async (): Promise<{
    uid: string;
    ownerId: string;
    parentUid: string;
    familyEmail: string;
    studentId: string;
    studentName: string;
  } | null> => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      setShowLoginPortal(true);
      return null;
    }

    if (cloudStudents.length > 0) {
      const target =
        approvedStudentForFamily ||
        cloudStudents.find((s) => s.id === selectedStudentId) ||
        cloudStudents[0];
      return {
        uid: currentUser.uid,
        ownerId: target.ownerId,
        parentUid: target.parentUid || '',
        familyEmail: target.familyEmail || '',
        studentId: target.id,
        studentName: target.name,
      };
    }

    const firstName = currentUser.displayName?.split(' ')[0] || 'Explorador';
    const resolvedName = (
      demoStudent.name === 'Explorador(a)' ? firstName : demoStudent.name
    )
      .trim()
      .slice(0, 60);
    const verifiedFamilyEmail = currentUser.emailVerified ? normalizeEmail(currentUser.email) : '';
    const createdByRole = isTeacherAccount ? 'teacher' : 'parent';
    const parentUid = isTeacherAccount ? '' : currentUser.uid;
    const newId = await createStudentInCloud(currentUser.uid, {
      name: resolvedName,
      turma: demoStudent.turma,
      turno: demoStudent.turno,
      phase: demoStudent.phase,
      createdByRole,
      parentUid,
      familyEmail: isTeacherAccount ? '' : verifiedFamilyEmail,
      seedFrom: demoStudent,
    });
    setSelectedStudentId(newId);
    return {
      uid: currentUser.uid,
      ownerId: currentUser.uid,
      parentUid,
      familyEmail: isTeacherAccount ? '' : verifiedFamilyEmail,
      studentId: newId,
      studentName: resolvedName,
    };
  };

  const handleUpdateInclusive = async (patch: Partial<InclusiveSettings>) => {
    const nextSettings: InclusiveSettings = {
      ...activeStudent.inclusiveSettings,
      ...patch,
    };

    try {
      window.localStorage.setItem('alfamundo_inclusive_settings_v1', JSON.stringify(nextSettings));
    } catch {
      // ignora restrição de armazenamento em modo privado
    }

    if (!user || cloudStudents.length === 0) {
      setDemoStudent((prev) => ({ ...prev, inclusiveSettings: nextSettings }));
      return;
    }

    try {
      await updateStudentInCloud(activeStudent.id, {
        inclusiveSettings: nextSettings,
      });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao atualizar acessibilidade.');
    }
  };

  const handleCompleteMission = async (result: {
    territory: TerritoryId;
    bnccCode: string;
    score: number;
    totalQuestions: number;
    starsEarned: number;
    missedTopics: string[];
  }) => {
    const accuracy = result.score / Math.max(1, result.totalQuestions);
    const nextDifficulty: 1 | 2 | 3 =
      accuracy >= 0.85
        ? (Math.min(3, activeStudent.difficultyLevel + 1) as 1 | 2 | 3)
        : accuracy < 0.5
          ? (Math.max(1, activeStudent.difficultyLevel - 1) as 1 | 2 | 3)
          : activeStudent.difficultyLevel;

    const nextBadges = activeStudent.badges.includes(result.territory)
      ? activeStudent.badges
      : [...activeStudent.badges, result.territory];
    const nextWorldStars = {
      ...activeStudent.worldStars,
      [result.territory]: (activeStudent.worldStars[result.territory] || 0) + result.starsEarned,
    };

    if (!auth.currentUser) {
      setDemoStudent((prev) => ({
        ...prev,
        stars: prev.stars + result.starsEarned,
        totalStarsEarned: prev.totalStarsEarned + result.starsEarned,
        badges: nextBadges,
        worldStars: nextWorldStars,
        difficultyLevel: nextDifficulty,
        updatedAt: new Date().toISOString(),
      }));
      setDemoLogs((prev) => [
        {
          id: `demo-log-${Date.now()}`,
          ownerId: 'demo',
          parentUid: '',
          familyEmail: '',
          studentId: activeStudent.id,
          studentName: activeStudent.name,
          territory: result.territory,
          bnccCode: result.bnccCode,
          score: result.score,
          totalQuestions: result.totalQuestions,
          starsEarned: result.starsEarned,
          difficulty: activeStudent.difficultyLevel,
          missedTopics: result.missedTopics,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setAuthNotice({
        message: 'Missão concluída! Entre com a conta de Estudante/Pais para salvar suas estrelas e progresso.',
        showStandaloneLink: false,
      });
      return;
    }

    try {
      const ctx = await ensureSignedInAndStudent();
      if (!ctx) return;
      await recordAttemptLogInCloud(ctx.ownerId, {
        parentUid: ctx.parentUid,
        familyEmail: ctx.familyEmail,
        studentId: ctx.studentId,
        studentName: ctx.studentName,
        territory: result.territory,
        bnccCode: result.bnccCode,
        score: result.score,
        totalQuestions: result.totalQuestions,
        starsEarned: result.starsEarned,
        difficulty: activeStudent.difficultyLevel,
        missedTopics: result.missedTopics,
      });
      await updateStudentInCloud(ctx.studentId, {
        stars: activeStudent.stars + result.starsEarned,
        totalStarsEarned: activeStudent.totalStarsEarned + result.starsEarned,
        badges: nextBadges,
        worldStars: nextWorldStars,
        difficultyLevel: nextDifficulty,
      });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao salvar progresso da missão.');
    }
  };

  const handleToggleReadingWord = async (
    _word: string,
    nextWords: string[],
    earnedNewStar: boolean
  ) => {
    const ctx = await ensureSignedInAndStudent();
    if (!ctx) return;

    try {
      const prevStars = todayReadingEntry?.starsAwarded || 0;
      const nextAwarded = earnedNewStar ? prevStars + 1 : prevStars;
      await saveReadingEntryInCloud(ctx.ownerId, {
        parentUid: ctx.parentUid,
        familyEmail: ctx.familyEmail,
        studentId: ctx.studentId,
        dateKey: todayKey,
        completedWords: nextWords,
        starsAwarded: nextAwarded,
      });
      if (earnedNewStar) {
        await updateStudentInCloud(ctx.studentId, {
          stars: activeStudent.stars + 1,
          totalStarsEarned: activeStudent.totalStarsEarned + 1,
        });
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao salvar Caderno de Leitura.');
    }
  };

  const handleSaveFluencyRecording = async (input: {
    notebookTitle: string;
    promptText: string;
    mimeType: string;
    audioDataUrl: string;
  }) => {
    const ctx = await ensureSignedInAndStudent();
    if (!ctx) {
      throw new Error('Entre com a conta de Estudante/Pais para enviar sua leitura gravada à Professora Kátia.');
    }
    await createFluencyRecordInCloud(ctx.ownerId, {
      parentUid: ctx.parentUid,
      familyEmail: ctx.familyEmail,
      studentId: ctx.studentId,
      studentName: ctx.studentName,
      ...input,
    });
    await updateStudentInCloud(ctx.studentId, {
      stars: activeStudent.stars + 2,
      totalStarsEarned: activeStudent.totalStarsEarned + 2,
    });
  };

  const handleReviewFluency = async (
    recordId: string,
    input: { fluencyLevel: FluencyLevel; wordsCorrect: number; teacherFeedback: string }
  ) => {
    try {
      await reviewFluencyRecordInCloud(recordId, input);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao salvar avaliação de fluência.');
    }
  };

  const handleDeleteFluency = async (recordId: string) => {
    try {
      await deleteFluencyRecordInCloud(recordId);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao excluir gravação.');
      throw err;
    }
  };

  const handleSaveTimedFluencyTest = async (result: {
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
  }) => {
    const rewardStars = result.ppm >= 60 ? 2 : 1;
    if (!user) {
      const demoTest: FluencyTimedTest = {
        id: `demo_timed_${Date.now()}`,
        ownerId: 'demo',
        parentUid: '',
        familyEmail: '',
        studentId: demoStudent.id,
        studentName: demoStudent.name,
        ...result,
        goalMet: result.ppm >= 60,
        createdAt: new Date().toISOString(),
      };
      setDemoTimedTests((prev) => [demoTest, ...prev]);
      setDemoStudent((prev) => ({
        ...prev,
        stars: prev.stars + rewardStars,
        totalStarsEarned: prev.totalStarsEarned + rewardStars,
      }));
      return;
    }

    const ctx = await ensureSignedInAndStudent();
    if (!ctx) {
      throw new Error('Entre com sua conta para salvar o resultado do Teste de Fluência.');
    }
    await createFluencyTimedTestInCloud(ctx.ownerId, {
      parentUid: ctx.parentUid,
      familyEmail: ctx.familyEmail,
      studentId: ctx.studentId,
      studentName: ctx.studentName,
      ...result,
    });
    await updateStudentInCloud(ctx.studentId, {
      stars: activeStudent.stars + rewardStars,
      totalStarsEarned: activeStudent.totalStarsEarned + rewardStars,
    });
  };

  const handleDeleteTimedFluencyTest = async (testId: string) => {
    if (!user) {
      setDemoTimedTests((prev) => prev.filter((t) => t.id !== testId));
      return;
    }
    try {
      await deleteFluencyTimedTestInCloud(testId);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao excluir teste de fluência.');
    }
  };

  const handleCreateReadingBank = async (input: {
    name: string;
    category: ReadingBankCategory;
    bnccCodes: string[];
    items: ReadingBankItem[];
    active: boolean;
  }) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem criar bancos de palavras.');
    }
    await createReadingBankInCloud(user.uid, input);
  };

  const handleUpdateReadingBank = async (
    bankId: string,
    input: {
      name: string;
      category: ReadingBankCategory;
      bnccCodes: string[];
      items: ReadingBankItem[];
      active: boolean;
    }
  ) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem editar bancos de palavras.');
    }
    await updateReadingBankInCloud(bankId, input);
  };

  const handleToggleReadingBankActive = async (bankId: string, active: boolean) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem alterar o status dos bancos.');
    }
    await toggleReadingBankActiveInCloud(bankId, active);
  };

  const handleDeleteReadingBank = async (bankId: string) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem excluir bancos.');
    }
    await deleteReadingBankInCloud(bankId);
  };

  const handleCreatePedagogicalPlan = async (input: PedagogicalPlanInput) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem criar planejamentos.');
    }
    await createPedagogicalPlanInCloud(user.uid, input);
  };

  const handleUpdatePedagogicalPlan = async (planId: string, input: PedagogicalPlanInput) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem editar planejamentos.');
    }
    await updatePedagogicalPlanInCloud(user.uid, planId, input);
  };

  const handleDeletePedagogicalPlan = async (planId: string) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem excluir planejamentos.');
    }
    await deletePedagogicalPlanInCloud(planId);
  };

  const handleUploadPlanAttachment = async (payload: PlanAttachmentUploadPayload) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem enviar documentos.');
    }
    await createPlanAttachmentInCloud(user.uid, payload);
  };

  const handleReplacePlanAttachmentFile = async (
    attachment: PedagogicalPlanAttachment,
    input: { fileName: string; mimeType: string; sizeBytes: number; chunks: string[] }
  ) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem atualizar arquivos.');
    }
    await replacePlanAttachmentFileInCloud(user.uid, attachment, input);
  };

  const handleUpdatePlanAttachmentSharing = async (
    attachment: PedagogicalPlanAttachment,
    input: { visibleToParents: boolean; familyGuidance: string }
  ) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem alterar compartilhamento.');
    }
    await updatePlanAttachmentSharingInCloud(user.uid, attachment, input);
  };

  const handleDeletePlanAttachment = async (attachment: PedagogicalPlanAttachment) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem excluir arquivos.');
    }
    await deletePlanAttachmentInCloud(attachment);
  };

  const handleLoadTeacherAttachmentChunks = (attachmentId: string, expectedChunks: number) =>
    loadPlanAttachmentChunksFromCloud('pedagogicalPlanFileChunks', attachmentId, expectedChunks);

  const handleLoadSharedAttachmentChunks = (attachmentId: string, expectedChunks: number) =>
    loadPlanAttachmentChunksFromCloud('sharedParentFileChunks', attachmentId, expectedChunks);

  const handleSaveReleaseDoc = async (nextDoc: TeacherReleaseSettingsDoc) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem liberar ou bloquear bimestres.');
    }
    await saveTeacherReleaseSettingsInCloud(nextDoc);
  };

  const handleCreateClassCode = async (input: {
    teacherName: string;
    turma: string;
    turno: SchoolShift;
    gradeYear: GradeYear;
    schoolYear: number;
  }): Promise<string> => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem gerar códigos de turma.');
    }
    return createClassCodeInCloud(user.uid, input);
  };

  const handleRegenerateClassCode = async (previousCode: ClassCode): Promise<string> => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem regenerar códigos de turma.');
    }
    return regenerateClassCodeInCloud(user.uid, previousCode);
  };

  const handleToggleClassCodeActive = async (code: string, active: boolean) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem alterar códigos de turma.');
    }
    await toggleClassCodeActiveInCloud(code, active);
  };

  const handleUpdateClassCodeTeacherName = async (code: string, teacherName: string) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem editar códigos de turma.');
    }
    await updateClassCodeTeacherNameInCloud(code, teacherName);
  };

  const handleDeleteClassCode = async (code: string) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem excluir códigos de turma.');
    }
    await deleteClassCodeInCloud(code);
  };

  const handleJoinClassByCode = async (
    rawCode: string,
    childName: string
  ): Promise<{ teacherName: string; turma: string }> => {
    if (!user) {
      setShowLoginPortal(true);
      throw new Error('Entre com sua conta de responsável antes de solicitar matrícula na turma.');
    }
    const result = await requestClassEnrollmentByCodeInCloud({
      parentUid: user.uid,
      parentName: accountProfile?.displayName || user.displayName || 'Responsável',
      parentEmail: user.email || '',
      emailVerified: Boolean(user.emailVerified),
      childName,
      rawCode,
    });
    if (result.status === 'approved' && result.studentId) {
      setSelectedStudentId(result.studentId);
      setAccountProfile((prev) =>
        prev
          ? {
              ...prev,
              linkedStudentId: result.studentId || prev.linkedStudentId,
              linkedTeacherId: result.teacherOwnerId,
              childOnboardingDone: true,
            }
          : prev
      );
    }
    return {
      teacherName: result.teacherName,
      turma:
        result.status === 'pending'
          ? `${result.turma} (${result.gradeYear}º ano — aguardando aprovação da professora)`
          : result.turma,
    };
  };

  const handleApproveEnrollmentRequest = async (request: EnrollmentRequest) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem aprovar matrículas.');
    }
    const studentId = await approveEnrollmentRequestInCloud(request, user.uid);
    setSelectedStudentId(studentId);
  };

  const handleRejectEnrollmentRequest = async (requestId: string, note?: string) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem recusar solicitações.');
    }
    await rejectEnrollmentRequestInCloud(requestId, note || '');
  };

  const handleCancelEnrollmentRequest = async (requestId: string) => {
    if (!user) return;
    await cancelEnrollmentRequestInCloud(requestId);
  };

  const handleConsumePreEnrollment = async (input: {
    preEnrollment: PreEnrollment;
    childName: string;
  }) => {
    if (!user) {
      setShowLoginPortal(true);
      throw new Error('Entre com sua conta para confirmar a pré-matrícula.');
    }
    const result = await consumePreEnrollmentInCloud({
      preEnrollment: input.preEnrollment,
      parentUid: user.uid,
      parentEmail: user.email || '',
      emailVerified: Boolean(user.emailVerified),
      childName: input.childName,
    });
    if (result.studentId) {
      setSelectedStudentId(result.studentId);
      setAccountProfile((prev) =>
        prev
          ? {
              ...prev,
              linkedStudentId: result.studentId || prev.linkedStudentId,
              linkedTeacherId: result.teacherOwnerId,
              childOnboardingDone: true,
            }
          : prev
      );
    }
  };

  const handleCreatePreEnrollmentByEmail = async (input: {
    familyEmail: string;
    studentName?: string;
    turma: string;
    turno: SchoolShift;
    gradeYear: GradeYear;
    classCode?: string;
  }) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem pré-matricular por e-mail.');
    }
    const teacherName =
      authorizedTeachers.find(
        (t) => normalizeEmail(t.email) === normalizeEmail(user.email)
      )?.name ||
      (isAdminAccount
        ? 'Professora Kátia Valeria Rocha'
        : user.displayName || 'Professora Kátia Valeria Rocha');
    return createPreEnrollmentByEmailInCloud(user.uid, {
      teacherName,
      ...input,
    });
  };

  const handleRevokePreEnrollment = async (preEnrollmentId: string) => {
    if (!user || !isTeacherAccount) return;
    await revokePreEnrollmentInCloud(preEnrollmentId);
  };

  // Etapa 4: Parental Gate — guards leaving Child Area for Parent Area, settings, subscription, or logout.
  // Never shown for teachers or when moving from Parent Area back to Child Area.
  const requestAdultAction = (actionLabel: string, onConfirm: () => void) => {
    if (isTeacherAccount || view === 'familia') {
      onConfirm();
      return;
    }
    setParentalGatePending({ actionLabel, onConfirm });
  };

  const handleSaveSurvey = async (input: {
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
  }) => {
    const ctx = await ensureSignedInAndStudent();
    if (!ctx) return;

    try {
      await saveDiagnosticSurveyInCloud(ctx.ownerId, {
        ...input,
        familyEmail: ctx.familyEmail,
        studentId: ctx.studentId,
        studentName: ctx.studentName,
      });
      const mappedPhase: LiteracyPhase =
        input.hypothesis === 'pre_silabico'
          ? 'pre_silabico'
          : input.hypothesis === 'silabico_alfabetico'
            ? 'silabico_alfabetico'
            : input.hypothesis === 'alfabetico'
              ? 'alfabetico'
              : 'silabico';
      await updateStudentInCloud(ctx.studentId, { phase: mappedPhase });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao salvar sondagem bimestral.');
    }
  };

  const handleSaveDiagnosticSession = async (input: {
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
  }) => {
    const rewardStars = 2;
    if (!user) {
      const now = new Date().toISOString();
      const demoItem: DiagnosticSession = {
        id: `demo_diag_${Date.now()}`,
        ownerId: 'demo',
        parentUid: '',
        familyEmail: '',
        studentId: demoStudent.id,
        studentName: demoStudent.name,
        ...input,
        validatedHypothesis: input.suggestedHypothesis,
        validationStatus: 'pendente',
        teacherNotes: '',
        bnccCodes: ['EF01LP02', 'EF01LP05', 'EF01LP06', 'EF01LP07', 'EF01LP08'],
        createdAt: now,
        updatedAt: now,
      };
      setDemoDiagnosticSessions((prev) => [demoItem, ...prev]);
      setDemoStudent((prev) => ({
        ...prev,
        stars: prev.stars + rewardStars,
        totalStarsEarned: prev.totalStarsEarned + rewardStars,
      }));
      return;
    }

    const ctx = await ensureSignedInAndStudent();
    if (!ctx) {
      throw new Error('Entre com sua conta para salvar o Ditado Diagnóstico na nuvem.');
    }
    await createDiagnosticSessionInCloud(ctx.ownerId, {
      parentUid: ctx.parentUid,
      familyEmail: ctx.familyEmail,
      studentId: ctx.studentId,
      studentName: ctx.studentName,
      ...input,
    });
    await updateStudentInCloud(ctx.studentId, {
      stars: activeStudent.stars + rewardStars,
      totalStarsEarned: activeStudent.totalStarsEarned + rewardStars,
    });
  };

  const handleValidateDiagnosticSession = async (
    sessionId: string,
    input: {
      validatedHypothesis: DiagnosticHypothesis;
      teacherNotes: string;
      syncStudentId?: string;
      syncPhase?: LiteracyPhase;
    }
  ) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem validar diagnósticos.');
    }
    await validateDiagnosticSessionInCloud(sessionId, {
      validatedHypothesis: input.validatedHypothesis,
      teacherNotes: input.teacherNotes,
      validationStatus: 'validado',
    });
    if (input.syncStudentId && input.syncPhase) {
      await updateStudentInCloud(input.syncStudentId, { phase: input.syncPhase });
    }
  };

  const handleDeleteDiagnosticSession = async (sessionId: string) => {
    if (!user) {
      setDemoDiagnosticSessions((prev) => prev.filter((s) => s.id !== sessionId));
      return;
    }
    try {
      await deleteDiagnosticSessionInCloud(sessionId);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Erro ao excluir registro do ditado diagnóstico.'
      );
      throw err;
    }
  };

  const handleBuyOrEquipMarket = async (item: MarketItem) => {
    const ctx = await ensureSignedInAndStudent();
    if (!ctx) return;

    const alreadyOwned = activeStudent.ownedItems.includes(item.id);
    if (!alreadyOwned && activeStudent.stars < item.price) return;

    try {
      const nextOwned = alreadyOwned
        ? activeStudent.ownedItems
        : [...activeStudent.ownedItems, item.id];
      const nextStars = alreadyOwned ? activeStudent.stars : activeStudent.stars - item.price;
      await updateStudentInCloud(ctx.studentId, {
        stars: nextStars,
        ownedItems: nextOwned,
        avatarId: item.category === 'avatar' ? item.id : activeStudent.avatarId,
      });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao atualizar Mercadinho.');
    }
  };

  const handleCreateStudent = async (input: {
    name: string;
    turma: string;
    turno: SchoolShift;
    gradeYear: GradeYear;
    phase: LiteracyPhase;
    familyEmail: string;
  }) => {
    if (!auth.currentUser || !isTeacherAccount) {
      setShowLoginPortal(true);
      return;
    }

    try {
      const targetName = normalizeStudentName(input.name);
      const targetEmail = normalizeEmail(input.familyEmail);
      const existingMatch =
        targetName && targetEmail
          ? cloudStudents.find(
              (s) =>
                s.ownerId === auth.currentUser?.uid &&
                normalizeStudentName(s.name) === targetName &&
                normalizeEmail(s.familyEmail) === targetEmail
            )
          : undefined;

      if (existingMatch) {
        await updateStudentInCloud(existingMatch.id, {
          name: input.name.trim().slice(0, 60),
          turma: input.turma.trim().slice(0, 40) || existingMatch.turma,
          turno: input.turno,
          gradeYear: input.gradeYear,
          enrollmentStatus: 'approved',
          enrollmentReviewedAt: new Date().toISOString(),
          phase: input.phase,
        });
        setSelectedStudentId(existingMatch.id);
        return;
      }

      const newId = await createStudentInCloud(auth.currentUser.uid, {
        ...input,
        enrollmentStatus: 'approved',
        createdByRole: 'teacher',
        parentUid: '',
      });
      setSelectedStudentId(newId);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao cadastrar estudante.');
    }
  };

  const handleBatchCreateStudents = async (input: {
    rawNames: string;
    turma: string;
    turno: SchoolShift;
    gradeYear: GradeYear;
    phase: LiteracyPhase;
  }): Promise<number> => {
    if (!auth.currentUser || !isTeacherAccount) {
      setShowLoginPortal(true);
      return 0;
    }
    try {
      const ids = await batchCreateStudentsInCloud(auth.currentUser.uid, input);
      if (ids.length > 0) setSelectedStudentId(ids[0]);
      return ids.length;
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao cadastrar lista em lote.');
      return 0;
    }
  };

  const handleTransferStudentClass = async (
    studentId: string,
    input: { turma: string; turno: SchoolShift; gradeYear: GradeYear }
  ) => {
    if (!auth.currentUser || !isTeacherAccount) return;
    try {
      await transferStudentClassInCloud(studentId, input);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao transferir estudante de turma.');
    }
  };

  const handleRemoveStudentEnrollment = async (studentId: string) => {
    if (!auth.currentUser || !isTeacherAccount) return;
    try {
      await removeStudentEnrollmentInCloud(studentId);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao remover vínculo do estudante.');
    }
  };

  const handleReactivateStudentEnrollment = async (studentId: string, gradeYear?: GradeYear) => {
    if (!auth.currentUser || !isTeacherAccount) return;
    try {
      await reactivateStudentEnrollmentInCloud(studentId, gradeYear);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao reativar matrícula do estudante.');
    }
  };

  const isDailyChallengeDoneToday = useMemo(() => {
    void dailyChallengeVersion;
    try {
      return window.localStorage.getItem(getDailyChallengeStorageKey(activeStudent.id, todayKey)) === '1';
    } catch {
      return false;
    }
  }, [activeStudent.id, todayKey, dailyChallengeVersion]);

  const handleCompleteDailyChallenge = async (bonusStars: number) => {
    const alreadyRewarded = isDailyChallengeDoneToday;
    setDailyChallengeVersion((v) => v + 1);
    if (alreadyRewarded) return;

    if (!auth.currentUser) {
      setDemoStudent((prev) => ({
        ...prev,
        stars: prev.stars + bonusStars,
        totalStarsEarned: prev.totalStarsEarned + bonusStars,
        updatedAt: new Date().toISOString(),
      }));
      return;
    }

    // For 1st-grade classroom-linked students, only persist bonus stars if at least one activity is released
    const canAwardBonus =
      !isGrade1ReleaseEnforced ||
      hasAnyNotebookReleased ||
      hasAnyFluencyReleased ||
      hasAnyDiagnosticReleased;
    if (!canAwardBonus) return;

    try {
      const ctx = await ensureSignedInAndStudent();
      if (!ctx) return;
      await updateStudentInCloud(ctx.studentId, {
        stars: activeStudent.stars + bonusStars,
        totalStarsEarned: activeStudent.totalStarsEarned + bonusStars,
      });
    } catch {
      // Non-blocking bonus celebration
    }
  };

  const handleUpdatePhase = async (studentId: string, phase: LiteracyPhase) => {
    if (!auth.currentUser || cloudStudents.length === 0) {
      setDemoStudent((prev) => ({ ...prev, phase }));
      return;
    }
    try {
      await updateStudentInCloud(studentId, { phase });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao atualizar fase.');
    }
  };

  const handleUpdateFamilyEmail = async (studentId: string, familyEmail: string) => {
    if (!auth.currentUser || !isTeacherAccount) return;
    try {
      await updateStudentFamilyEmailInCloud(auth.currentUser.uid, studentId, familyEmail);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao vincular e-mail da família.');
    }
  };

  const handleDeleteStudent = async (studentId: string) => {
    if (!auth.currentUser) return;
    const target = cloudStudents.find((s) => s.id === studentId);
    const ownerId = target?.ownerId || auth.currentUser.uid;
    const createdByRole = target?.createdByRole || (isTeacherAccount ? 'teacher' : 'parent');
    try {
      await deleteStudentInCloud(ownerId, studentId, createdByRole);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao remover estudante.');
    }
  };

  const handleAddAuthorizedTeacher = async (input: {
    email: string;
    name: string;
    school: string;
  }) => {
    if (!user?.email) return;
    try {
      await addAuthorizedTeacherInCloud({
        ...input,
        addedBy: user.email,
      });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao autorizar professor.');
    }
  };

  const handleRemoveAuthorizedTeacher = async (email: string) => {
    try {
      await removeAuthorizedTeacherInCloud(email);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao remover autorização docente.');
    }
  };

  const handleSaveVoiceClip = async (input: {
    promptKey: string;
    label: string;
    mimeType: string;
    audioDataUrl: string;
    recordedBy: string;
  }) => {
    if (!auth.currentUser || !isTeacherAccount) {
      setShowLoginPortal(true);
      return;
    }
    await saveVoiceClipInCloud(auth.currentUser.uid, input);
  };

  const handleDeleteVoiceClip = async (clipId: string) => {
    try {
      await deleteVoiceClipInCloud(clipId);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao remover áudio.');
    }
  };

  const avatar = MARKET_ITEMS.find((i) => i.id === activeStudent.avatarId) || MARKET_ITEMS[0];

  const isAdultPanelView = view === 'professor' || view === 'impressas' || view === 'familia';
  const isChildSubScreen =
    view === 'missao' ||
    view === 'fonico' ||
    view === 'caderno' ||
    view === 'fluencia' ||
    view === 'diagnostico' ||
    view === 'mercadinho';
  const isActiveChildActivity =
    view === 'missao' || view === 'fluencia' || view === 'diagnostico';

  const currentScreenTitle = getCurrentScreenTitle(
    view,
    teacherTab,
    familyTab,
    effectiveGradeYear
  );
  const effectiveFluencyBanks = useMemo(
    () => getFluencyBanksForGrade(effectiveGradeYear, studentReadingBanks),
    [effectiveGradeYear, studentReadingBanks]
  );

  const rootClasses = [
    'app-shell-root transition-colors',
    isAdultPanelView ? 'bg-slate-50' : 'bg-[#FFFBF2]',
    activeStudent.inclusiveSettings.uppercaseOnly ? 'inclusive-uppercase' : '',
    activeStudent.inclusiveSettings.highContrast ? 'inclusive-contrast' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const openParentView = (targetTab: 'resumo' | 'acompanhamento' = 'resumo') => {
    requestAdultAction(
      targetTab === 'acompanhamento' ? 'Acompanhamento Escolar' : 'Área dos Pais',
      () => {
        setFamilyTab(targetTab);
        setView('familia');
      }
    );
  };

  const openTeacherSection = (tabId: TeacherTabId) => {
    setAreaMode('educador');
    setTeacherTab(tabId);
    setView('professor');
  };

  const mobileDrawerItems = buildMobileDrawerItems({
    isTeacherAccount,
    areaMode,
    view,
    teacherTab,
    familyTab,
    showInclusiveBar,
    plansAndAttachmentsCount: pedagogicalPlans.length + planAttachments.length,
    readingBanksCount: readingBanks.length,
    sharedParentItemsCount: sharedParentPlans.length + sharedParentAttachments.length,
    studentStars: activeStudent.stars,
    onOpenTeacherSection: openTeacherSection,
    onOpenPrintables: () => {
      setAreaMode("educador");
      setView("impressas");
    },
    onSwitchAreaMode: switchAreaMode,
    onOpenParentView: openParentView,
    onSelectView: setView,
    onToggleInclusiveBar: () =>
      requestAdultAction("Configurações de Voz e Acessibilidade", () =>
        setShowInclusiveBar((v) => !v)
      ),
  });

  // Etapa 3: Helper to render playful locked card when a linked classroom student hits a locked route
  const renderLockedActivityCard = (activityLabel: string) => (
    <LockedActivityCard
      activityLabel={activityLabel}
      turma={activeStudent.turma}
      onBackToMap={() => setView("mapa")}
      onOpenPhonics={() => setView("fonico")}
    />
  );

  const hasAnyNotebookReleased = [1, 2, 3, 4].some((b) => checkActivityReleased(`notebook:${b}`));
  const hasAnyFluencyReleased = [1, 2, 3, 4].some((b) => checkActivityReleased(`fluency:${b}`));
  const hasAnyDiagnosticReleased = [1, 2, 3, 4].some((b) => checkActivityReleased(`diagnostic:${b}`));

  return (
    <div className={rootClasses}>
      {/* Separate Teacher vs Student/Parents Login Modal */}
      {showLoginPortal && (
        <LoginPortal
          busyRole={loginBusyRole}
          notice={portalNotice}
          onSelectGoogleLogin={handlePortalGoogleLogin}
          onParentEmailSignUp={handleParentEmailSignUp}
          onParentEmailSignIn={handleParentEmailSignIn}
          onResetPassword={handleResetPassword}
          onClose={() => {
            setShowLoginPortal(false);
            setPortalNotice(null);
          }}
        />
      )}

      {/* Etapa 4: Parental Gate Modal (Child Area -> Parent Area / Settings / Subscription / Logout) */}
      {parentalGatePending && (
        <ParentalGateModal
          actionLabel={parentalGatePending.actionLabel}
          onUnlock={() => {
            const action = parentalGatePending.onConfirm;
            setParentalGatePending(null);
            action();
          }}
          onCancel={() => setParentalGatePending(null)}
        />
      )}

      {/* Etapa 4: Mobile / Tablet "Mais" Bottom Sheet Drawer */}
      {!isEnrollmentBlocked && (
        <MobileMoreDrawer
          open={mobileMoreOpen}
          title={isTeacherAccount && areaMode === 'educador' ? 'Seções da Professora' : 'Mais Opções'}
          items={mobileDrawerItems}
          onClose={() => setMobileMoreOpen(false)}
        />
      )}

      {/* Adaptive Sticky Header: Clean enrollment-only header when blocked (ZERO student UI leakage) */}
      {isEnrollmentBlocked ? (
        <header className="no-print sticky top-0 z-30 border-b border-indigo-200/80 bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src="/icon-192.png?v=3"
                alt="AlfaMundo — Mascote Lumi"
                className="h-10 w-10 shrink-0 rounded-xl object-cover shadow-xs ring-1 ring-lime-400/70"
              />
              <div className="min-w-0">
                <p className="truncate font-display text-base font-bold leading-tight text-slate-900 sm:text-lg">
                  AlfaMundo
                </p>
                <p className="truncate text-[10px] font-bold text-indigo-800">
                  {view === 'familia'
                    ? 'Área dos Pais • Conta & Assinatura'
                    : 'Acesso Protegido por Matrícula Escolar'}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {view === 'familia' ? (
                <button
                  type="button"
                  onClick={() => setView('mapa')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Matrícula</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setView('familia')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Área dos Pais</span>
                  <span className="sm:hidden">Pais</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
                title={`Conectado como ${user?.email || user?.displayName}`}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sair</span>
              </button>
            </div>
          </div>
        </header>
      ) : (
        <AppHeader
          authReady={authReady}
          user={user}
          isAdultPanelView={isAdultPanelView}
          isChildSubScreen={isChildSubScreen}
          isTeacherAccount={isTeacherAccount}
          areaMode={areaMode}
          view={view}
          gradeYear={effectiveGradeYear}
          teacherTab={teacherTab}
          familyTab={familyTab}
          currentScreenTitle={currentScreenTitle}
          cloudStudents={cloudStudents}
          activeStudent={activeStudent}
          allowSelectAllStudents={isTeacherAccount && view === 'impressas'}
          allStudentsSelected={printScope === 'all'}
          avatar={avatar}
          speechState={speechState}
          showInclusiveBar={showInclusiveBar}
          neuralTtsStatus={neuralTtsStatus}
          ptVoices={ptVoices}
          selectedVoiceUri={selectedVoiceUri}
          unreadParentNotifCount={unreadParentNotifCount}
          onSelectView={setView}
          onSwitchAreaMode={switchAreaMode}
          onOpenTeacherSection={openTeacherSection}
          onOpenParentView={openParentView}
          onSelectStudentId={(id) => {
            setSelectedStudentId(id);
            if (printScope !== 'single') setPrintScope('single');
          }}
          onSelectAllStudents={() => setPrintScope('all')}
          onToggleInclusiveBar={() =>
            requestAdultAction("Configurações de Voz e Acessibilidade", () =>
              setShowInclusiveBar((v) => !v)
            )
          }
          onUpdateInclusive={handleUpdateInclusive}
          onChangeSelectedVoiceUri={setSelectedVoiceUriState}
          onRequestSignOut={() =>
            requestAdultAction("Sair da Conta", () => {
              void signOutUser();
            })
          }
          onOpenLoginPortal={() => {
            setPortalNotice(null);
            setShowLoginPortal(true);
          }}
        />
      )}

      {/* Main Content — Comfortable centered container on Desktop, edge-safe on Mobile/Tablet */}
      <main className="mx-auto w-full min-w-0 max-w-6xl space-y-4 overflow-x-clip px-3 py-4 sm:space-y-5 sm:px-4 sm:py-6">
        {!isEnrollmentBlocked && (
          <AppStatusBanners
            authReady={authReady}
            user={user}
            isTeacherAccount={isTeacherAccount}
            cloudStudents={cloudStudents}
            activeStudent={activeStudent}
            allowSelectAllStudents={isTeacherAccount && view === 'impressas'}
            allStudentsSelected={printScope === 'all'}
            authNotice={authNotice}
            errorBanner={errorBanner}
            subscriptionEval={subscriptionEval}
            onSelectStudentId={(id) => {
              setSelectedStudentId(id);
              if (printScope !== 'single') setPrintScope('single');
            }}
            onSelectAllStudents={() => setPrintScope('all')}
            onOpenLoginPortal={() => setShowLoginPortal(true)}
            onGoogleLogin={handlePortalGoogleLogin}
            onDismissAuthNotice={() => setAuthNotice(null)}
            onDismissErrorBanner={() => setErrorBanner(null)}
            onOpenParentSummary={() => openParentView("resumo")}
          />
        )}

        {/* Paywall gate ONLY for expired/canceled Parent accounts (Teachers/Admins are NEVER blocked) */}
        {user && accountProfile && !isTeacherAccount && !subscriptionEval.hasAccess ? (
          <PaywallScreen
            profile={accountProfile}
            student={activeStudent}
            simulatedMode={devSubOverride}
            onSimulateState={handleSimulateSubscription}
            onSignOut={signOutUser}
          />
        ) : isEnrollmentBlocked && view !== 'familia' ? (
          <EnrollmentGateScreen
            student={cloudStudents[0] || null}
            parentName={accountProfile?.displayName || user?.displayName || 'Responsável'}
            parentEmail={user?.email || ''}
            emailVerified={Boolean(user?.emailVerified)}
            enrollmentRequests={enrollmentRequests}
            preEnrollments={preEnrollments}
            onSubmitClassCode={async ({ childName, rawCode }) => {
              await handleJoinClassByCode(rawCode, childName);
            }}
            onConsumePreEnrollment={handleConsumePreEnrollment}
            onCancelRequest={handleCancelEnrollmentRequest}
            onOpenFamilySpace={() => setView('familia')}
            onResendVerification={resendVerificationEmail}
            onSignOut={signOutUser}
          />
        ) : (
          <Suspense
            fallback={
              <div className="flex min-h-[240px] items-center justify-center rounded-3xl border border-amber-200 bg-white/90 p-8 text-sm font-extrabold text-slate-600 shadow-2xs">
                <Loader2 className="mr-2.5 h-5 w-5 animate-spin text-amber-500" />
                Carregando atividade...
              </div>
            }
          >
            {!isAdultPanelView && (
              <AccessibilityBar
                settings={activeStudent.inclusiveSettings}
                onUpdate={handleUpdateInclusive}
                onOpenPassport={() => setShowPassportModal(true)}
                onOpenRecomposition={() => setShowRecompositionModal(true)}
                activeRecompositionCount={
                  recompositionAssignments.filter(
                    (a) =>
                      a.studentId === (approvedStudentForFamily || activeStudent).id &&
                      a.status === 'ativa'
                  ).length
                }
              />
            )}

            {/* Allow teachers to switch grade year directly inside other activity modes */}
            {isTeacherAccount &&
              (view === 'fonico' ||
                view === 'tracado' ||
                view === 'caderno' ||
                view === 'fluencia' ||
                view === 'diagnostico') && (
                <GradeYearSelector
                  selectedGradeYear={effectiveGradeYear}
                  enrolledGradeYear={enrolledGradeYear}
                  isTeacherOrAdmin={isTeacherAccount}
                  studentTurma={approvedStudentForFamily?.turma || activeStudent.turma}
                  onSelectGradeYear={handleSelectGradeYear}
                />
              )}

            {view === 'mapa' && (
              activeMultiYearMission ? (
                <MultiYearMissionPlayer
                  mission={activeMultiYearMission}
                  student={approvedStudentForFamily || activeStudent}
                  onComplete={handleCompleteMultiYearMission}
                  onExit={() => setActiveMultiYearMission(null)}
                />
              ) : (
                <div className="space-y-4">
                  <GradeYearSelector
                    selectedGradeYear={effectiveGradeYear}
                    enrolledGradeYear={enrolledGradeYear}
                    isTeacherOrAdmin={isTeacherAccount}
                    studentTurma={approvedStudentForFamily?.turma || activeStudent.turma}
                    onSelectGradeYear={handleSelectGradeYear}
                  />

                  {effectiveGradeYear === 1 ? (
                    <WorldMap
                      student={activeStudent}
                      voiceClips={voiceClips}
                      selectedBimester={selectedBimester}
                      letterStyle={letterStyle}
                      showReadingGuides={showReadingGuides}
                      releaseEnforced={isClassroomLinkedStudent}
                      lockedVisibility={effectiveReleaseConfig.lockedVisibility}
                      isActivityReleased={checkActivityReleased}
                      weeklyMission={releaseDoc?.weeklyMission || null}
                      dailyChallengeDone={isDailyChallengeDoneToday}
                      readingEntries={effectiveReading}
                      attemptLogs={effectiveLogs}
                      timedTests={effectiveTimedTests}
                      diagnosticSessions={effectiveDiagnosticSessions}
                      missionAttempts={effectiveMissionAttempts}
                      onChangeLetterStyle={handleChangeLetterStyle}
                      onToggleReadingGuides={handleToggleReadingGuides}
                      onSelectBimester={setSelectedBimester}
                      onStartMission={(territory) => {
                        if (!checkActivityReleased(`territory:${territory}`)) return;
                        setActiveTerritory(territory);
                        setView('missao');
                      }}
                      onStartMultiYearMission={handleStartMultiYearMission}
                      onOpenPhonics={() => setView('fonico')}
                      onOpenTracing={() => setView('tracado')}
                      onOpenDailyChallenge={() => setShowDailyChallenge(true)}
                      onOpenCaderno={() => setView('caderno')}
                      onOpenTimedFluency={() => setView('fluencia')}
                      onOpenDiagnostic={() => setView('diagnostico')}
                      onOpenMercadinho={() => setView('mercadinho')}
                    />
                  ) : (
                    <GradeTrailOverview
                      gradeYear={effectiveGradeYear}
                      student={approvedStudentForFamily || activeStudent}
                      isTeacherOrAdmin={isTeacherAccount}
                      missionAttempts={effectiveMissionAttempts}
                      dailyChallengeDone={isDailyChallengeDoneToday}
                      onStartMission={handleStartMultiYearMission}
                      onOpenDailyChallenge={() => setShowDailyChallenge(true)}
                      onOpenPhonics={() => setView('fonico')}
                      onOpenTracing={() => setView('tracado')}
                      onOpenCaderno={() => setView('caderno')}
                      onOpenTimedFluency={() => setView('fluencia')}
                      onOpenDiagnostic={() => setView('diagnostico')}
                      onOpenMercadinho={() => setView('mercadinho')}
                    />
                  )}
                </div>
              )
            )}

            {view === 'fonico' && (
              <PhonicsBoard
                student={activeStudent}
                gradeYear={effectiveGradeYear}
                voiceClips={voiceClips}
                letterStyle={letterStyle}
                onChangeLetterStyle={handleChangeLetterStyle}
                onPracticeTerritory={(territory, bimester) => {
                  setSelectedBimester(bimester);
                  setActiveTerritory(territory);
                  setView('missao');
                }}
                onOpenGradeTrail={() => setView('mapa')}
              />
            )}

            {view === 'tracado' && (
              <LetterTracingBoard
                student={activeStudent}
                gradeYear={effectiveGradeYear}
                voiceClips={voiceClips}
                letterStyle={letterStyle}
                onExit={() => setView('mapa')}
              />
            )}

            {view === 'missao' &&
              (checkActivityReleased(`territory:${activeTerritory}`) ? (
                <MissionPlayer
                  territory={activeTerritory}
                  bimesterFilter={selectedBimester}
                  student={activeStudent}
                  recentLogs={effectiveLogs.filter((l) => l.studentId === activeStudent.id)}
                  voiceClips={voiceClips}
                  letterStyle={letterStyle}
                  showReadingGuides={showReadingGuides}
                  onChangeLetterStyle={handleChangeLetterStyle}
                  onToggleReadingGuides={handleToggleReadingGuides}
                  onCompleteMission={handleCompleteMission}
                  onExit={() => setView('mapa')}
                />
              ) : (
                renderLockedActivityCard('Esta missão da trilha')
              ))}

            {view === 'caderno' &&
              (effectiveGradeYear >= 2 || hasAnyNotebookReleased ? (
                <ReadingNotebook
                  student={activeStudent}
                  gradeYear={effectiveGradeYear}
                  todayKey={todayKey}
                  todayEntry={todayReadingEntry}
                  allEntries={effectiveReading}
                  fluencyRecords={effectiveFluency}
                  voiceClips={voiceClips}
                  currentUserUid={user?.uid}
                  letterStyle={letterStyle}
                  showReadingGuides={showReadingGuides}
                  onChangeLetterStyle={handleChangeLetterStyle}
                  onToggleReadingGuides={handleToggleReadingGuides}
                  onToggleWord={handleToggleReadingWord}
                  onSaveFluencyRecording={handleSaveFluencyRecording}
                  onDeleteFluencyRecording={handleDeleteFluency}
                  onOpenTimedFluency={() => setView('fluencia')}
                />
              ) : (
                renderLockedActivityCard('O Caderno de Leitura')
              ))}

            {view === 'fluencia' &&
              ((effectiveGradeYear >= 2 || hasAnyFluencyReleased) && effectiveFluencyBanks.length > 0 ? (
                <TimedFluencyTest
                  student={activeStudent}
                  gradeYear={effectiveGradeYear}
                  readingBanks={effectiveFluencyBanks}
                  voiceClips={voiceClips}
                  timedTests={effectiveTimedTests}
                  currentUserUid={user?.uid}
                  letterStyle={letterStyle}
                  showReadingGuides={showReadingGuides}
                  onChangeLetterStyle={handleChangeLetterStyle}
                  onToggleReadingGuides={handleToggleReadingGuides}
                  onSaveTimedTest={handleSaveTimedFluencyTest}
                  onDeleteTimedTest={handleDeleteTimedFluencyTest}
                />
              ) : (
                renderLockedActivityCard(
                  effectiveGradeYear === 1 ? 'O Desafio de Fluência 60 PPM' : 'A Oficina de Fluência Leitora'
                )
              ))}

            {view === 'diagnostico' &&
              (effectiveGradeYear >= 2 || hasAnyDiagnosticReleased ? (
                <InteractiveDiagnostic
                  student={activeStudent}
                  gradeYear={effectiveGradeYear}
                  voiceClips={voiceClips}
                  sessions={effectiveDiagnosticSessions}
                  currentUserUid={user?.uid}
                  isTeacherMode={isTeacherAccount}
                  onSaveSession={handleSaveDiagnosticSession}
                  onDeleteSession={handleDeleteDiagnosticSession}
                  onExit={() => setView('mapa')}
                />
              ) : (
                renderLockedActivityCard('O Ditado Mágico Diagnóstico')
              ))}

            {view === 'mercadinho' && (
              <LetterMarket
                student={activeStudent}
                voiceClips={voiceClips}
                letterStyle={letterStyle}
                onBuyOrEquip={handleBuyOrEquipMarket}
              />
            )}

            {view === 'familia' && (
              <FamilySpace
                student={activeStudent}
                parentEmail={user?.email}
                emailVerified={Boolean(user?.emailVerified)}
                isLinkedToTeacher={Boolean(accountProfile?.linkedTeacherId)}
                restrictedAccountOnly={isEnrollmentBlocked}
                subscription={subscriptionEval}
                isSignedIn={Boolean(user)}
                bnccSkills={bnccSkills}
                attemptLogs={effectiveLogs}
                missionAttempts={effectiveMissionAttempts}
                readingEntries={effectiveReading}
                surveys={effectiveSurveys}
                diagnosticSessions={effectiveDiagnosticSessions}
                fluencyRecords={effectiveFluency}
                timedTests={effectiveTimedTests}
                sharedPlans={sharedParentPlans}
                sharedAttachments={sharedParentAttachments}
                notifications={parentNotifications}
                onNotificationsSeen={() => setNotifVersion((v) => v + 1)}
                onJoinClassByCode={handleJoinClassByCode}
                controlledTab={familyTab}
                onChangeTab={setFamilyTab}
                onLoadSharedAttachmentChunks={handleLoadSharedAttachmentChunks}
                onSimulateSubscription={handleSimulateSubscription}
                onResendVerification={resendVerificationEmail}
                onOpenMapa={() => setView('mapa')}
                onOpenPhonics={() => setView('fonico')}
                onOpenCaderno={() => setView('caderno')}
                onOpenDiagnostic={() => setView('diagnostico')}
                onOpenMercadinho={() => setView('mercadinho')}
              />
            )}
          </Suspense>
        )}

        {/* STRICT GUARD: Educator Dashboard and Print Studio render ONLY for verified Teacher accounts */}
        {(view === 'professor' || view === 'impressas') && isTeacherAccount && (
          <Suspense
            fallback={
              <div className="flex min-h-[240px] items-center justify-center rounded-3xl border border-slate-200 bg-white p-8 text-sm font-extrabold text-slate-600 shadow-2xs">
                <Loader2 className="mr-2.5 h-5 w-5 animate-spin text-indigo-500" />
                Carregando painel docente...
              </div>
            }
          >
            {view === 'professor' && (
              <TeacherDashboard
                isSignedIn={Boolean(user)}
                isAdmin={isAdminAccount}
                teacherName={
                  authorizedTeachers.find(
                    (t) => normalizeEmail(t.email) === normalizeEmail(user?.email)
                  )?.name ||
                  (isAdminAccount
                    ? 'Professora Kátia Valeria Rocha'
                    : user?.displayName || 'Professora Kátia Valeria Rocha')
                }
                currentUserUid={user?.uid}
                bnccSkillsCount={bnccSkills.length}
                readingBanksCount={readingBanks.length}
                bnccSkills={bnccSkills}
                readingBanks={readingBanks}
                fluencyTimedTests={effectiveTimedTests}
                diagnosticSessions={effectiveDiagnosticSessions}
                pedagogicalPlans={pedagogicalPlans}
                planAttachments={planAttachments}
                releaseDoc={releaseDoc}
                neuralTtsStatus={neuralTtsStatus}
                controlledTab={teacherTab}
                onChangeTab={setTeacherTab}
                letterStyle={letterStyle}
                showReadingGuides={showReadingGuides}
                onChangeLetterStyle={handleChangeLetterStyle}
                onToggleReadingGuides={handleToggleReadingGuides}
                students={cloudStudents}
                activeStudent={activeStudent}
                attemptLogs={effectiveLogs}
                readingEntries={effectiveReading}
                surveys={effectiveSurveys}
                fluencyRecords={effectiveFluency}
                voiceClips={voiceClips}
                authorizedTeachers={authorizedTeachers}
                classCodes={classCodes}
                enrollmentRequests={enrollmentRequests}
                missionAttempts={effectiveMissionAttempts}
                recompositionAssignments={recompositionAssignments}
                pedagogicalInterventions={pedagogicalInterventions}
                onRecordManualPrintAttempt={handleRecordManualPrintAttempt}
                onCreateIntervention={handleCreateIntervention}
                onDeleteIntervention={handleDeleteIntervention}
                onAssignRecompositionMission={handleAssignRecompositionMission}
                onRemoveRecompositionAssignment={handleRemoveRecompositionAssignment}
                onApproveEnrollmentRequest={handleApproveEnrollmentRequest}
                onRejectEnrollmentRequest={handleRejectEnrollmentRequest}
                preEnrollments={preEnrollments}
                onCreatePreEnrollmentByEmail={handleCreatePreEnrollmentByEmail}
                onRevokePreEnrollment={handleRevokePreEnrollment}
                onSelectStudent={setSelectedStudentId}
                onCreateStudent={handleCreateStudent}
                onBatchCreateStudents={handleBatchCreateStudents}
                onUpdatePhase={handleUpdatePhase}
                onUpdateFamilyEmail={handleUpdateFamilyEmail}
                onTransferStudentClass={handleTransferStudentClass}
                onRemoveStudentEnrollment={handleRemoveStudentEnrollment}
                onReactivateStudentEnrollment={handleReactivateStudentEnrollment}
                onDeleteStudent={handleDeleteStudent}
                onAddAuthorizedTeacher={handleAddAuthorizedTeacher}
                onRemoveAuthorizedTeacher={handleRemoveAuthorizedTeacher}
                onSaveSurvey={handleSaveSurvey}
                onSaveDiagnosticSession={handleSaveDiagnosticSession}
                onValidateDiagnosticSession={handleValidateDiagnosticSession}
                onDeleteDiagnosticSession={handleDeleteDiagnosticSession}
                onReviewFluency={handleReviewFluency}
                onDeleteFluency={handleDeleteFluency}
                onSaveTimedFluencyTest={handleSaveTimedFluencyTest}
                onDeleteTimedFluencyTest={handleDeleteTimedFluencyTest}
                onCreateReadingBank={handleCreateReadingBank}
                onUpdateReadingBank={handleUpdateReadingBank}
                onToggleReadingBankActive={handleToggleReadingBankActive}
                onDeleteReadingBank={handleDeleteReadingBank}
                onCreatePedagogicalPlan={handleCreatePedagogicalPlan}
                onUpdatePedagogicalPlan={handleUpdatePedagogicalPlan}
                onDeletePedagogicalPlan={handleDeletePedagogicalPlan}
                onUploadPlanAttachment={handleUploadPlanAttachment}
                onReplacePlanAttachmentFile={handleReplacePlanAttachmentFile}
                onUpdatePlanAttachmentSharing={handleUpdatePlanAttachmentSharing}
                onDeletePlanAttachment={handleDeletePlanAttachment}
                onLoadPlanAttachmentChunks={handleLoadTeacherAttachmentChunks}
                onSaveReleaseDoc={handleSaveReleaseDoc}
                onCreateClassCode={handleCreateClassCode}
                onRegenerateClassCode={handleRegenerateClassCode}
                onUpdateClassCodeTeacherName={handleUpdateClassCodeTeacherName}
                onToggleClassCodeActive={handleToggleClassCodeActive}
                onDeleteClassCode={handleDeleteClassCode}
                onSaveVoiceClip={handleSaveVoiceClip}
                onDeleteVoiceClip={handleDeleteVoiceClip}
                onOpenPrintables={(preset) => {
                  setPrintPreset(preset || 'boletim');
                  setAreaMode('educador');
                  setView('impressas');
                }}
                onRequireSignIn={async () => setShowLoginPortal(true)}
              />
            )}

            {view === 'impressas' && (
              <PrintableStudio
                student={activeStudent}
                students={cloudStudents}
                teacherName={
                  authorizedTeachers.find(
                    (t) => normalizeEmail(t.email) === normalizeEmail(user?.email)
                  )?.name ||
                  (isAdminAccount
                    ? 'Professora Kátia Valeria Rocha'
                    : user?.displayName || 'Professora Kátia Valeria Rocha')
                }
                attemptLogs={effectiveLogs}
                readingEntries={effectiveReading}
                surveys={effectiveSurveys}
                diagnosticSessions={effectiveDiagnosticSessions}
                fluencyRecords={effectiveFluency}
                timedTests={effectiveTimedTests}
                initialSheet={printPreset}
                printScope={printScope}
                onChangePrintScope={setPrintScope}
              />
            )}
          </Suspense>
        )}

        <footer className="mt-8 rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 text-center text-[11px] font-semibold text-slate-600 shadow-2xs">
          <p className="font-display font-extrabold text-slate-800">
            {ALFAMUNDO_INSTITUTIONAL_TITLE}
          </p>
          <p className="mt-0.5">
            Autoria pedagógica: <strong className="text-indigo-800">{ALFAMUNDO_PEDAGOGICAL_AUTHOR}</strong> •{' '}
            {ALFAMUNDO_STAGE_LABEL}
          </p>
        </footer>
      </main>

      {/* Etapa 4: PWA Install Banner — Strictly Mobile/Tablet (<1024px), hidden when blocked or in active child activities */}
      {!isEnrollmentBlocked && <PwaInstallBanner hiddenDuringActivity={isActiveChildActivity} />}

      {!isEnrollmentBlocked && (
        <MobileBottomNav
          isAdultPanelView={isAdultPanelView}
          isTeacherAccount={isTeacherAccount}
          areaMode={areaMode}
          view={view}
          gradeYear={effectiveGradeYear}
          teacherTab={teacherTab}
          unreadParentNotifCount={unreadParentNotifCount}
          onOpenTeacherSection={openTeacherSection}
          onSelectView={setView}
          onOpenMore={() => setMobileMoreOpen(true)}
        />
      )}
      {/* Lumi Daily 3-Minute Mini-Challenge Modal */}
      {showDailyChallenge && (
        <DailyChallengeModal
          student={activeStudent}
          gradeYear={effectiveGradeYear}
          todayKey={todayKey}
          voiceClips={voiceClips}
          letterStyle={letterStyle}
          onCompleteDaily={handleCompleteDailyChallenge}
          onClose={() => setShowDailyChallenge(false)}
        />
      )}

      {/* Digital Student Passport Modal (1º ao 5º ano) */}
      {showPassportModal && (
        <StudentPassportModal
          student={approvedStudentForFamily || activeStudent}
          gradeYear={effectiveGradeYear}
          missionAttempts={effectiveMissionAttempts}
          onOpenMarket={() => {
            setShowPassportModal(false);
            setView('mercadinho');
          }}
          onClose={() => setShowPassportModal(false)}
        />
      )}

      {/* Portal da Recomposição das Aprendizagens (Etapa 7) */}
      {showRecompositionModal && (
        <RecompositionPortalModal
          student={approvedStudentForFamily || activeStudent}
          missionAttempts={effectiveMissionAttempts}
          recompositionAssignments={recompositionAssignments}
          onStartMission={(mission) => {
            setView('mapa');
            handleStartMultiYearMission(mission);
          }}
          onClose={() => setShowRecompositionModal(false)}
        />
      )}
    </div>
  );
}

export default App;
