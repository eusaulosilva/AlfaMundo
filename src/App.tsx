import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Accessibility,
  ArrowLeft,
  AudioLines,
  BarChart3,
  BookMarked,
  BookOpen,
  CalendarClock,
  CalendarRange,
  ClipboardCheck,
  Compass,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  GraduationCap,
  Headphones,
  Heart,
  Loader2,
  LockOpen,
  LogIn,
  LogOut,
  Mic,
  MoreHorizontal,
  Printer,
  School,
  ShoppingBag,
  Square,
  Star,
  Timer,
  Volume2,
} from 'lucide-react';
import { ChildOnboardingModal } from './components/ChildOnboardingModal';
import {
  DailyChallengeModal,
  getDailyChallengeStorageKey,
} from './components/DailyChallengeModal';
import {
  LoginPortal,
  type EmailLoginPayload,
  type EmailSignupPayload,
} from './components/LoginPortal';
import { MobileMoreDrawer, type MobileDrawerItem } from './components/MobileMoreDrawer';
import {
  buildParentNotifications,
  countUnreadParentNotifications,
} from './components/ParentNotificationsPanel';
import { ParentalGateModal } from './components/ParentalGateModal';
import { PaywallScreen } from './components/PaywallScreen';
import type { PlanAttachmentUploadPayload } from './components/PlanAttachmentsManager';
import type { SheetKind } from './components/PrintableStudio';
import { PwaInstallBanner } from './components/PwaInstallBanner';
import type { TeacherTabId } from './components/TeacherDashboard';
import { WorldMap } from './components/WorldMap';
import {
  fluencyCategoryToBimester,
  getEffectiveReleaseForTurma,
  isActivityReleasedForStudent,
  type TeacherReleaseSettingsDoc,
} from './data/activityCatalog';
import { BNCC_SKILLS_1ANO_SEED } from './data/bnccCatalog';
import { createDemoStudent, MARKET_ITEMS } from './data/curriculum';
import { READING_BANKS_SEED } from './data/readingBanksSeed';
import {
  auth,
  getStandaloneUrl,
  resendVerificationEmail,
  sendPasswordReset,
  signInWithEmailPassword,
  signInWithGoogle,
  signOutUser,
  signUpWithEmailPassword,
} from './lib/firebase';
import {
  addAuthorizedTeacherInCloud,
  batchCreateStudentsInCloud,
  BOOTSTRAPPED_ADMIN_EMAIL,
  completeChildOnboardingInCloud,
  createClassCodeInCloud,
  createDiagnosticSessionInCloud,
  createFluencyRecordInCloud,
  createFluencyTimedTestInCloud,
  createPedagogicalPlanInCloud,
  createPlanAttachmentInCloud,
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
  ensureSystemSeedsInCloud,
  ensureUserAccountProfile,
  findExistingFamilyStudentsByEmail,
  joinClassByCodeInCloud,
  linkStudentAccountToTeacher,
  loadPlanAttachmentChunksFromCloud,
  normalizeEmail,
  recordAttemptLogInCloud,
  removeAuthorizedTeacherInCloud,
  replacePlanAttachmentFileInCloud,
  reviewFluencyRecordInCloud,
  saveDiagnosticSurveyInCloud,
  saveReadingEntryInCloud,
  saveTeacherReleaseSettingsInCloud,
  saveVoiceClipInCloud,
  subscribeAttemptLogs,
  subscribeAuthorizedTeachers,
  subscribeBnccSkills,
  subscribeDiagnosticSessions,
  subscribeDiagnosticSurveys,
  subscribeFamilyStudents,
  subscribeFluencyRecords,
  subscribeFluencyTimedTests,
  subscribePedagogicalPlans,
  subscribePlanAttachments,
  subscribeReadingBanks,
  subscribeReadingEntries,
  subscribeSharedParentAttachments,
  subscribeSharedParentPlans,
  subscribeTeacherClassCodes,
  subscribeTeacherReleaseSettings,
  subscribeTeacherStudents,
  subscribeVoiceClips,
  toggleClassCodeActiveInCloud,
  toggleReadingBankActiveInCloud,
  updatePedagogicalPlanInCloud,
  updatePlanAttachmentSharingInCloud,
  updateReadingBankInCloud,
  updateStudentFamilyEmailInCloud,
  updateStudentInCloud,
  validateDiagnosticSessionInCloud,
  type PedagogicalPlanInput,
} from './lib/firestoreStore';
import {
  formatFriendlyError,
  getStoredLetterStyle,
  getStoredReadingGuides,
  setStoredLetterStyle,
  setStoredReadingGuides,
  type LetterStyle,
} from './lib/literacyFormat';
import { loadOfflineSnapshot, saveOfflineSnapshot } from './lib/offlineCache';
import {
  checkNeuralTtsStatus,
  getAvailablePortugueseVoices,
  getSelectedVoiceURI,
  setSelectedVoiceURI,
  speakAsTeacher,
  stopSpeaking,
  useSpeechState,
  type NeuralTtsStatus,
  type PortugueseVoiceOption,
} from './lib/speech';
import {
  findMatchingClassroomStudent,
  normalizeStudentName,
} from './lib/studentDedupe';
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
  InclusiveSettings,
  LiteracyPhase,
  MarketItem,
  PedagogicalPlan,
  PedagogicalPlanAttachment,
  ReadingBank,
  ReadingBankCategory,
  ReadingBankItem,
  ReadingEntry,
  SchoolShift,
  SharedParentAttachment,
  SharedParentPlan,
  StudentProfile,
  TerritoryId,
  UserAccountProfile,
  UserAreaMode,
  VoiceClip,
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

const LAST_LOGIN_ROLE_KEY = 'alfamundo_last_login_role';

function getTodayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getStoredDesiredRole(): AccountRole {
  try {
    return window.localStorage.getItem(LAST_LOGIN_ROLE_KEY) === 'teacher' ? 'teacher' : 'student';
  } catch {
    return 'student';
  }
}

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [accountProfile, setAccountProfile] = useState<UserAccountProfile | null>(null);
  const [showLoginPortal, setShowLoginPortal] = useState(false);
  const [loginBusyRole, setLoginBusyRole] = useState<AccountRole | null>(null);
  const [portalNotice, setPortalNotice] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<{
    message: string;
    showStandaloneLink: boolean;
  } | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [cloudStudents, setCloudStudents] = useState<StudentProfile[]>([]);
  const [studentsLoaded, setStudentsLoaded] = useState(false);
  const [attemptLogs, setAttemptLogs] = useState<AttemptLog[]>([]);
  const [readingEntries, setReadingEntries] = useState<ReadingEntry[]>([]);
  const [surveys, setSurveys] = useState<DiagnosticSurvey[]>([]);
  const [diagnosticSessions, setDiagnosticSessions] = useState<DiagnosticSession[]>([]);
  const [pedagogicalPlans, setPedagogicalPlans] = useState<PedagogicalPlan[]>([]);
  const [planAttachments, setPlanAttachments] = useState<PedagogicalPlanAttachment[]>([]);
  const [sharedParentPlans, setSharedParentPlans] = useState<SharedParentPlan[]>([]);
  const [sharedParentAttachments, setSharedParentAttachments] = useState<SharedParentAttachment[]>([]);
  const [releaseDoc, setReleaseDoc] = useState<TeacherReleaseSettingsDoc | null>(null);
  const [fluencyRecords, setFluencyRecords] = useState<FluencyRecord[]>([]);
  const [fluencyTimedTests, setFluencyTimedTests] = useState<FluencyTimedTest[]>([]);
  const [voiceClips, setVoiceClips] = useState<Record<string, VoiceClip>>({});
  const [classCodes, setClassCodes] = useState<ClassCode[]>([]);
  const [notifVersion, setNotifVersion] = useState(0);
  const [authorizedTeachers, setAuthorizedTeachers] = useState<AuthorizedTeacher[]>([]);
  const [bnccSkills, setBnccSkills] = useState<BnccSkill[]>(BNCC_SKILLS_1ANO_SEED);
  const [readingBanks, setReadingBanks] = useState<ReadingBank[]>(READING_BANKS_SEED);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [savingOnboarding, setSavingOnboarding] = useState(false);
  const [devSubOverride, setDevSubOverride] = useState<DevSubscriptionOverride>(() =>
    getDevSubscriptionOverride()
  );

  // Holds child details filled during Email/Password registration so onboarding completes immediately
  const pendingEmailChildRef = useRef<{
    childFullName: string;
    turma: string;
    turno: SchoolShift;
  } | null>(null);
  const cleanedHomeIdsRef = useRef<Set<string>>(new Set());

  const [demoStudent, setDemoStudent] = useState<StudentProfile>(() => createDemoStudent());
  const [demoLogs, setDemoLogs] = useState<AttemptLog[]>([]);
  const [demoReading] = useState<ReadingEntry[]>([]);
  const [demoSurveys] = useState<DiagnosticSurvey[]>([]);
  const [demoDiagnosticSessions, setDemoDiagnosticSessions] = useState<DiagnosticSession[]>([]);
  const [demoFluency] = useState<FluencyRecord[]>([]);
  const [demoTimedTests, setDemoTimedTests] = useState<FluencyTimedTest[]>([]);

  const [areaMode, setAreaMode] = useState<UserAreaMode>('estudante');
  const [view, setView] = useState<AppView>('mapa');
  const [teacherTab, setTeacherTab] = useState<TeacherTabId>('turma');
  const [familyTab, setFamilyTab] = useState<'resumo' | 'acompanhamento'>('resumo');
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [parentalGatePending, setParentalGatePending] = useState<{
    actionLabel: string;
    onConfirm: () => void;
  } | null>(null);
  const [printPreset, setPrintPreset] = useState<SheetKind>('boletim');
  const [activeTerritory, setActiveTerritory] = useState<TerritoryId>('ilha');
  const [selectedBimester, setSelectedBimester] = useState<BimesterNumber | null>(null);
  const [showInclusiveBar, setShowInclusiveBar] = useState(false);
  const [showDailyChallenge, setShowDailyChallenge] = useState(false);
  const [dailyChallengeVersion, setDailyChallengeVersion] = useState(0);
  const [ptVoices, setPtVoices] = useState<PortugueseVoiceOption[]>(() =>
    getAvailablePortugueseVoices()
  );
  const [selectedVoiceUri, setSelectedVoiceUriState] = useState<string>(() =>
    getSelectedVoiceURI()
  );
  const [letterStyle, setLetterStyleState] = useState<LetterStyle>(() => getStoredLetterStyle());
  const [showReadingGuides, setShowReadingGuidesState] = useState<boolean>(() =>
    getStoredReadingGuides()
  );
  const [neuralTtsStatus, setNeuralTtsStatus] = useState<NeuralTtsStatus>({
    checked: false,
    neuralAvailable: false,
    provider: 'browser_fallback',
  });
  const speechState = useSpeechState();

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
  const isTeacherAccount = accountProfile?.accountRole === 'teacher';
  const isAdminAccount = normalizeEmail(user?.email) === BOOTSTRAPPED_ADMIN_EMAIL;

  const subscriptionEval = useMemo(
    () => evaluateSubscriptionAccess(accountProfile, devSubOverride),
    [accountProfile, devSubOverride]
  );

  const handleSimulateSubscription = (mode: DevSubscriptionOverride) => {
    setDevSubscriptionOverride(mode);
    setDevSubOverride(mode);
  };

  useEffect(() => {
    const syncVoices = () => setPtVoices(getAvailablePortugueseVoices());
    syncVoices();
    void checkNeuralTtsStatus().then(setNeuralTtsStatus);

    // Hydrate offline PWA cache immediately for instant low-bandwidth / offline availability
    let active = true;
    void Promise.all([
      loadOfflineSnapshot<BnccSkill[]>('bnccSkills'),
      loadOfflineSnapshot<ReadingBank[]>('readingBanks'),
      loadOfflineSnapshot<Record<string, VoiceClip>>('voiceClips'),
    ]).then(([cachedSkills, cachedBanks, cachedClips]) => {
      if (!active) return;
      if (Array.isArray(cachedSkills) && cachedSkills.length > 0) {
        setBnccSkills((prev) => (prev === BNCC_SKILLS_1ANO_SEED ? cachedSkills : prev));
      }
      if (Array.isArray(cachedBanks) && cachedBanks.length > 0) {
        setReadingBanks((prev) => (prev === READING_BANKS_SEED ? cachedBanks : prev));
      }
      if (cachedClips && Object.keys(cachedClips).length > 0) {
        setVoiceClips((prev) => (Object.keys(prev).length === 0 ? cachedClips : prev));
      }
    });

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
      return () => {
        active = false;
        window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
      };
    }
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (bnccSkills.length > 0) {
      void saveOfflineSnapshot('bnccSkills', bnccSkills);
    }
  }, [bnccSkills]);

  useEffect(() => {
    if (readingBanks.length > 0) {
      void saveOfflineSnapshot('readingBanks', readingBanks);
    }
  }, [readingBanks]);

  useEffect(() => {
    if (Object.keys(voiceClips).length > 0) {
      void saveOfflineSnapshot('voiceClips', voiceClips);
    }
  }, [voiceClips]);

  // Auth listener: resolves strictly separated AccountRole (teacher vs student) + 7-day trial
  useEffect(() => {
    let cancelled = false;
    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setAccountProfile(null);
        setCloudStudents([]);
        setStudentsLoaded(false);
        setAttemptLogs([]);
        setReadingEntries([]);
        setSurveys([]);
        setDiagnosticSessions([]);
        setPedagogicalPlans([]);
        setPlanAttachments([]);
        setSharedParentPlans([]);
        setSharedParentAttachments([]);
        setReleaseDoc(null);
        setFluencyRecords([]);
        setFluencyTimedTests([]);
        setVoiceClips({});
        setClassCodes([]);
        setAuthorizedTeachers([]);
        setSelectedStudentId(null);
        setAreaMode('estudante');
        setView((prev) => (prev === 'professor' || prev === 'impressas' ? 'mapa' : prev));
        return;
      }

      try {
        const desiredRole = getStoredDesiredRole();
        const pendingChild = pendingEmailChildRef.current;
        const { profile, teacherDenied } = await ensureUserAccountProfile({
          uid: nextUser.uid,
          email: nextUser.email || '',
          emailVerified: nextUser.emailVerified,
          displayName: nextUser.displayName || 'Usuário AlfaMundo',
          desiredRole,
          initialOnboardingDone: Boolean(pendingChild),
        });

        if (cancelled) return;

        // If parent signed up via Email/Password with child info already filled in, create child profile immediately
        // unless a teacher already pre-registered this child with this verified family email.
        if (pendingChild && profile.accountRole === 'student') {
          pendingEmailChildRef.current = null;
          try {
            const existingByEmail = await findExistingFamilyStudentsByEmail(
              nextUser.email || '',
              Boolean(nextUser.emailVerified)
            );
            const matchedClassroom = findMatchingClassroomStudent(
              existingByEmail.filter((s) => s.ownerId !== nextUser.uid),
              pendingChild.childFullName
            );
            if (matchedClassroom) {
              setSelectedStudentId(matchedClassroom.id);
            } else {
              const createdId = await createStudentInCloud(nextUser.uid, {
                name: pendingChild.childFullName,
                turma: pendingChild.turma,
                turno: pendingChild.turno,
                phase: 'silabico',
                createdByRole: 'parent',
                parentUid: nextUser.uid,
                familyEmail: nextUser.emailVerified ? normalizeEmail(nextUser.email) : '',
              });
              setSelectedStudentId(createdId);
            }
          } catch (childErr) {
            setErrorBanner(
              childErr instanceof Error
                ? childErr.message
                : 'Conta criada, mas não foi possível salvar o perfil da criança.'
            );
          }
        }

        setAccountProfile(profile);

        if (profile.accountRole === 'teacher') {
          setAreaMode('educador');
          setView('professor');
          setAuthNotice(null);
          // Populate global BNCC catalog & 7 reading banks idempotently when bootstrapped admin signs in
          if (
            nextUser.emailVerified &&
            normalizeEmail(nextUser.email) === BOOTSTRAPPED_ADMIN_EMAIL
          ) {
            void ensureSystemSeedsInCloud();
          }
        } else {
          setAreaMode('estudante');
          setView((prev) => (prev === 'professor' || prev === 'impressas' ? 'mapa' : prev));
          if (teacherDenied) {
            setAuthNotice({
              message: `O e-mail ${nextUser.email} entrou na Área do Estudante & Pais porque ainda não está cadastrado na Equipe Docente da escola. Peça à coordenação para autorizar este e-mail no Painel do Educador.`,
              showStandaloneLink: false,
            });
          } else {
            setAuthNotice(null);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setErrorBanner(
            err instanceof Error ? err.message : 'Não foi possível carregar o perfil da conta.'
          );
        }
      }
    });

    return () => {
      cancelled = true;
      unsubAuth();
    };
  }, []);

  const activeStudent: StudentProfile = useMemo(() => {
    if (user && cloudStudents.length > 0) {
      return cloudStudents.find((s) => s.id === selectedStudentId) || cloudStudents[0];
    }
    return demoStudent;
  }, [user, cloudStudents, selectedStudentId, demoStudent]);

  // Scoped Firestore listeners separated by AccountRole (teacher vs student/family)
  const accountRole = accountProfile?.accountRole ?? null;
  useEffect(() => {
    if (!user || !accountRole) return undefined;

    setStudentsLoaded(false);
    let unsubStudents: (() => void) | null = null;
    let unsubTeachers: (() => void) | null = null;

    if (accountRole === 'teacher') {
      unsubStudents = subscribeTeacherStudents(user.uid, (list) => {
        setCloudStudents(list);
        setStudentsLoaded(true);
        setSelectedStudentId((prev) => {
          if (prev && list.some((s) => s.id === prev)) return prev;
          return list[0]?.id ?? null;
        });
      });

      if (normalizeEmail(user.email) === BOOTSTRAPPED_ADMIN_EMAIL && user.emailVerified) {
        unsubTeachers = subscribeAuthorizedTeachers(setAuthorizedTeachers);
      }
    } else {
      cleanedHomeIdsRef.current.clear();
      unsubStudents = subscribeFamilyStudents(
        user.uid,
        user.email || '',
        Boolean(user.emailVerified),
        (list) => {
          setCloudStudents(list);
          setStudentsLoaded(true);
          setSelectedStudentId((prev) => {
            if (prev && list.some((s) => s.id === prev)) return prev;
            return list[0]?.id ?? null;
          });
        },
        (redundantHomeIds) => {
          redundantHomeIds.forEach((redundantId) => {
            if (cleanedHomeIdsRef.current.has(redundantId)) return;
            cleanedHomeIdsRef.current.add(redundantId);
            void deleteStudentInCloud(user.uid, redundantId, 'parent').catch(() => {
              // Ignore cleanup failure; deduplicateFamilyStudents already hides the duplicate locally
            });
          });
        }
      );
    }

    return () => {
      unsubStudents?.();
      unsubTeachers?.();
    };
  }, [user, accountRole]);

  // Subscribe to BNCC catalog & Reading Banks when signed in
  useEffect(() => {
    if (!user || !accountProfile) {
      setBnccSkills(BNCC_SKILLS_1ANO_SEED);
      setReadingBanks(READING_BANKS_SEED);
      return undefined;
    }
    const unsubBncc = subscribeBnccSkills(setBnccSkills);
    const teacherOwnerForBanks =
      accountProfile.accountRole === 'teacher'
        ? user.uid
        : accountProfile.linkedTeacherId || null;
    const unsubBanks = subscribeReadingBanks(teacherOwnerForBanks, setReadingBanks);
    return () => {
      unsubBncc();
      unsubBanks();
    };
  }, [user, accountProfile?.accountRole, accountProfile?.linkedTeacherId]);

  // Auto-mark onboarding done if a parent already has a linked/existing student record
  useEffect(() => {
    if (
      !user ||
      !accountProfile ||
      accountProfile.accountRole !== 'student' ||
      !studentsLoaded ||
      accountProfile.childOnboardingDone
    ) {
      return;
    }
    if (cloudStudents.length > 0) {
      void completeChildOnboardingInCloud(user.uid)
        .then(() => {
          setAccountProfile((prev) => (prev ? { ...prev, childOnboardingDone: true } : prev));
        })
        .catch(() => {});
    }
  }, [user, accountProfile, studentsLoaded, cloudStudents.length]);

  const [blockedVoiceTeacherIds, setBlockedVoiceTeacherIds] = useState<string[]>([]);

  // Reset blockedVoiceTeacherIds on user change
  useEffect(() => {
    setBlockedVoiceTeacherIds([]);
  }, [user?.uid]);

  // Keep student's userProfile synced with their active linked teacher (and clear stale links on unlink/revocation)
  useEffect(() => {
    if (!user || !accountProfile || accountProfile.accountRole !== 'student' || !studentsLoaded) {
      return;
    }
    const teacherLinked = user.emailVerified
      ? cloudStudents.find(
          (s) => s.ownerId !== user.uid && !blockedVoiceTeacherIds.includes(s.ownerId)
        )
      : undefined;
    const desiredStudentId = teacherLinked ? teacherLinked.id : '';
    const desiredTeacherId = teacherLinked ? teacherLinked.ownerId : '';

    if (
      accountProfile.linkedStudentId !== desiredStudentId ||
      accountProfile.linkedTeacherId !== desiredTeacherId
    ) {
      void linkStudentAccountToTeacher(user.uid, desiredStudentId, desiredTeacherId)
        .then(() => {
          setAccountProfile((prev) =>
            prev
              ? {
                  ...prev,
                  linkedStudentId: desiredStudentId,
                  linkedTeacherId: desiredTeacherId,
                }
              : prev
          );
        })
        .catch(() => {
          if (desiredTeacherId) {
            setBlockedVoiceTeacherIds((prev) =>
              prev.includes(desiredTeacherId) ? prev : [...prev, desiredTeacherId]
            );
          }
          if (accountProfile.linkedStudentId || accountProfile.linkedTeacherId) {
            void linkStudentAccountToTeacher(user.uid, '', '')
              .then(() => {
                setAccountProfile((prev) =>
                  prev ? { ...prev, linkedStudentId: '', linkedTeacherId: '' } : prev
                );
              })
              .catch(() => {});
          }
        });
    }
  }, [user, accountProfile, cloudStudents, studentsLoaded, blockedVoiceTeacherIds]);

  // Scoped data collections (attemptLogs, readingEntries, sondagens, fluencyRecords)
  const linkedTeacherIdForScope = accountProfile?.linkedTeacherId || '';
  useEffect(() => {
    if (!user || !accountRole) return undefined;

    const isTeacher = accountRole === 'teacher';
    const userEmail = normalizeEmail(user.email);

    if (isTeacher) {
      const unsubLogs = subscribeAttemptLogs('ownerId', user.uid, setAttemptLogs);
      const unsubReading = subscribeReadingEntries('ownerId', user.uid, setReadingEntries);
      const unsubSurveys = subscribeDiagnosticSurveys('ownerId', user.uid, setSurveys);
      const unsubDiagnostics = subscribeDiagnosticSessions('ownerId', user.uid, setDiagnosticSessions);
      const unsubPlans = subscribePedagogicalPlans(user.uid, setPedagogicalPlans);
      const unsubAttachments = subscribePlanAttachments(user.uid, setPlanAttachments);
      const unsubReleases = subscribeTeacherReleaseSettings(user.uid, setReleaseDoc);
      const unsubFluency = subscribeFluencyRecords('ownerId', user.uid, setFluencyRecords);
      const unsubTimed = subscribeFluencyTimedTests('ownerId', user.uid, setFluencyTimedTests);
      const unsubClassCodes = subscribeTeacherClassCodes(user.uid, setClassCodes);
      return () => {
        unsubLogs();
        unsubReading();
        unsubSurveys();
        unsubDiagnostics();
        unsubPlans();
        unsubAttachments();
        unsubReleases();
        unsubFluency();
        unsubTimed();
        unsubClassCodes();
      };
    }
    setPedagogicalPlans([]);
    setPlanAttachments([]);
    setClassCodes([]);

    // Verified parent merges parentUid (home records) + familyEmail (school-linked and legacy pre-Etapa-1 home records)
    if (user.emailVerified && userEmail) {
      let logsByParent: AttemptLog[] = [];
      let logsByEmail: AttemptLog[] = [];
      const emitLogs = () => {
        const map = new Map<string, AttemptLog>();
        logsByEmail.forEach((item) => map.set(item.id, item));
        logsByParent.forEach((item) => map.set(item.id, item));
        setAttemptLogs(
          Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        );
      };

      let readingByParent: ReadingEntry[] = [];
      let readingByEmail: ReadingEntry[] = [];
      const emitReading = () => {
        const map = new Map<string, ReadingEntry>();
        readingByEmail.forEach((item) => map.set(item.id, item));
        readingByParent.forEach((item) => map.set(item.id, item));
        setReadingEntries(
          Array.from(map.values()).sort((a, b) => b.dateKey.localeCompare(a.dateKey))
        );
      };

      let fluencyByParent: FluencyRecord[] = [];
      let fluencyByEmail: FluencyRecord[] = [];
      const emitFluency = () => {
        const map = new Map<string, FluencyRecord>();
        fluencyByEmail.forEach((item) => map.set(item.id, item));
        fluencyByParent.forEach((item) => map.set(item.id, item));
        setFluencyRecords(
          Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        );
      };

      let timedByParent: FluencyTimedTest[] = [];
      let timedByEmail: FluencyTimedTest[] = [];
      const emitTimed = () => {
        const map = new Map<string, FluencyTimedTest>();
        timedByEmail.forEach((item) => map.set(item.id, item));
        timedByParent.forEach((item) => map.set(item.id, item));
        setFluencyTimedTests(
          Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        );
      };

      let diagByParent: DiagnosticSession[] = [];
      let diagByEmail: DiagnosticSession[] = [];
      const emitDiag = () => {
        const map = new Map<string, DiagnosticSession>();
        diagByEmail.forEach((item) => map.set(item.id, item));
        diagByParent.forEach((item) => map.set(item.id, item));
        setDiagnosticSessions(
          Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        );
      };

      const unsubLogsParent = subscribeAttemptLogs('parentUid', user.uid, (items) => {
        logsByParent = items;
        emitLogs();
      });
      const unsubLogsEmail = subscribeAttemptLogs('familyEmail', userEmail, (items) => {
        logsByEmail = items;
        emitLogs();
      });
      const unsubReadingParent = subscribeReadingEntries('parentUid', user.uid, (items) => {
        readingByParent = items;
        emitReading();
      });
      const unsubReadingEmail = subscribeReadingEntries('familyEmail', userEmail, (items) => {
        readingByEmail = items;
        emitReading();
      });
      const unsubSurveys = subscribeDiagnosticSurveys('familyEmail', userEmail, setSurveys);
      const unsubFluencyParent = subscribeFluencyRecords('parentUid', user.uid, (items) => {
        fluencyByParent = items;
        emitFluency();
      });
      const unsubFluencyEmail = subscribeFluencyRecords('familyEmail', userEmail, (items) => {
        fluencyByEmail = items;
        emitFluency();
      });
      const unsubTimedParent = subscribeFluencyTimedTests('parentUid', user.uid, (items) => {
        timedByParent = items;
        emitTimed();
      });
      const unsubTimedEmail = subscribeFluencyTimedTests('familyEmail', userEmail, (items) => {
        timedByEmail = items;
        emitTimed();
      });
      const unsubDiagParent = subscribeDiagnosticSessions('parentUid', user.uid, (items) => {
        diagByParent = items;
        emitDiag();
      });
      const unsubDiagEmail = subscribeDiagnosticSessions('familyEmail', userEmail, (items) => {
        diagByEmail = items;
        emitDiag();
      });
      return () => {
        unsubLogsParent();
        unsubLogsEmail();
        unsubReadingParent();
        unsubReadingEmail();
        unsubSurveys();
        unsubFluencyParent();
        unsubFluencyEmail();
        unsubTimedParent();
        unsubTimedEmail();
        unsubDiagParent();
        unsubDiagEmail();
      };
    }

    // Parent home-only account (Google OR unverified Email/Password) queries strictly by parentUid
    const unsubLogs = subscribeAttemptLogs('parentUid', user.uid, setAttemptLogs);
    const unsubReading = subscribeReadingEntries('parentUid', user.uid, setReadingEntries);
    const unsubFluency = subscribeFluencyRecords('parentUid', user.uid, setFluencyRecords);
    const unsubTimed = subscribeFluencyTimedTests('parentUid', user.uid, setFluencyTimedTests);
    const unsubDiag = subscribeDiagnosticSessions('parentUid', user.uid, setDiagnosticSessions);
    setSurveys([]);
    return () => {
      unsubLogs();
      unsubReading();
      unsubFluency();
      unsubTimed();
      unsubDiag();
    };
  }, [user, accountRole, linkedTeacherIdForScope]);

  // Teacher-linked resources (voiceClips, sharedParentPlans, sharedParentAttachments, bimesterReleases):
  // attach ONLY after studentsLoaded and link reconciliation match
  useEffect(() => {
    if (!user || !accountProfile) {
      setVoiceClips({});
      setSharedParentPlans([]);
      setSharedParentAttachments([]);
      return undefined;
    }

    if (accountProfile.accountRole === 'teacher') {
      setSharedParentPlans([]);
      setSharedParentAttachments([]);
      return subscribeVoiceClips(user.uid, setVoiceClips);
    }

    if (!studentsLoaded || !user.emailVerified) {
      setSharedParentPlans([]);
      setSharedParentAttachments([]);
      setReleaseDoc(null);
      return undefined;
    }

    const teacherLinked = cloudStudents.find(
      (s) => s.ownerId !== user.uid && !blockedVoiceTeacherIds.includes(s.ownerId)
    );
    const isLinkReconciled =
      Boolean(teacherLinked) &&
      accountProfile.linkedStudentId === teacherLinked?.id &&
      accountProfile.linkedTeacherId === teacherLinked?.ownerId;

    if (!isLinkReconciled || !teacherLinked) {
      setVoiceClips({});
      setSharedParentPlans([]);
      setSharedParentAttachments([]);
      setReleaseDoc(null);
      return undefined;
    }

    const targetTeacherId = teacherLinked.ownerId;
    const unsubVoice = subscribeVoiceClips(targetTeacherId, setVoiceClips, () => {
      setVoiceClips({});
      setBlockedVoiceTeacherIds((prev) =>
        prev.includes(targetTeacherId) ? prev : [...prev, targetTeacherId]
      );
      void linkStudentAccountToTeacher(user.uid, '', '')
        .then(() => {
          setAccountProfile((prev) =>
            prev ? { ...prev, linkedStudentId: '', linkedTeacherId: '' } : prev
          );
        })
        .catch(() => {});
    });
    const unsubSharedPlans = subscribeSharedParentPlans(targetTeacherId, setSharedParentPlans);
    const unsubSharedAtts = subscribeSharedParentAttachments(
      targetTeacherId,
      setSharedParentAttachments
    );
    const unsubReleases = subscribeTeacherReleaseSettings(targetTeacherId, setReleaseDoc);
    return () => {
      unsubVoice();
      unsubSharedPlans();
      unsubSharedAtts();
      unsubReleases();
    };
  }, [user, accountProfile, cloudStudents, studentsLoaded, blockedVoiceTeacherIds]);

  const isClassroomLinkedStudent = Boolean(
    user &&
      !isTeacherAccount &&
      accountProfile?.linkedTeacherId &&
      activeStudent.ownerId !== user.uid
  );
  const effectiveReleaseConfig = useMemo(
    () => getEffectiveReleaseForTurma(releaseDoc, activeStudent.turma),
    [releaseDoc, activeStudent.turma]
  );
  const checkActivityReleased = (activityKey: string) =>
    isActivityReleasedForStudent({
      enforced: isClassroomLinkedStudent,
      releaseDoc,
      studentTurma: activeStudent.turma,
      activityKey,
    });
  const studentReadingBanks = useMemo(() => {
    if (!isClassroomLinkedStudent) return readingBanks;
    return readingBanks.filter((bank) =>
      checkActivityReleased(`fluency:${fluencyCategoryToBimester(bank.category)}`)
    );
  }, [readingBanks, isClassroomLinkedStudent, releaseDoc, activeStudent.turma]);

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

  const needsChildOnboarding = Boolean(
    user &&
      accountProfile &&
      accountProfile.accountRole === 'student' &&
      studentsLoaded &&
      !accountProfile.childOnboardingDone &&
      cloudStudents.length === 0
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

  const handleCompleteChildOnboarding = async (input: {
    childFullName: string;
    turma: string;
    turno: SchoolShift;
  }) => {
    if (!auth.currentUser) return;
    setSavingOnboarding(true);
    try {
      const existingByEmail = await findExistingFamilyStudentsByEmail(
        auth.currentUser.email || '',
        Boolean(auth.currentUser.emailVerified)
      );
      const matchedClassroom = findMatchingClassroomStudent(
        [...cloudStudents, ...existingByEmail].filter((s) => s.ownerId !== auth.currentUser?.uid),
        input.childFullName
      );
      const resolvedId = matchedClassroom
        ? matchedClassroom.id
        : await createStudentInCloud(auth.currentUser.uid, {
            name: input.childFullName,
            turma: input.turma,
            turno: input.turno,
            phase: 'silabico',
            createdByRole: 'parent',
            parentUid: auth.currentUser.uid,
            familyEmail: auth.currentUser.emailVerified
              ? normalizeEmail(auth.currentUser.email)
              : '',
            seedFrom: demoStudent,
          });
      await completeChildOnboardingInCloud(auth.currentUser.uid);
      setSelectedStudentId(resolvedId);
      setAccountProfile((prev) => (prev ? { ...prev, childOnboardingDone: true } : prev));
    } finally {
      setSavingOnboarding(false);
    }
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
        cloudStudents.find((s) => s.id === selectedStudentId) || cloudStudents[0];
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
  }): Promise<string> => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem gerar códigos de turma.');
    }
    return createClassCodeInCloud(user.uid, input);
  };

  const handleToggleClassCodeActive = async (code: string, active: boolean) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem alterar códigos de turma.');
    }
    await toggleClassCodeActiveInCloud(code, active);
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
      throw new Error('Entre com sua conta de responsável antes de vincular a criança à turma.');
    }
    const result = await joinClassByCodeInCloud({
      parentUid: user.uid,
      parentEmail: user.email || '',
      emailVerified: Boolean(user.emailVerified),
      childName,
      rawCode,
    });
    setSelectedStudentId(result.studentId);
    setAccountProfile((prev) =>
      prev
        ? {
            ...prev,
            linkedStudentId: result.studentId,
            linkedTeacherId: result.teacherOwnerId,
            childOnboardingDone: true,
          }
        : prev
    );
    return { teacherName: result.teacherName, turma: result.turma };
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
          phase: input.phase,
        });
        setSelectedStudentId(existingMatch.id);
        return;
      }

      const newId = await createStudentInCloud(auth.currentUser.uid, {
        ...input,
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

    // For classroom-linked students, only persist non-territory bonus stars if at least one non-territory activity is released
    const canAwardBonus =
      !isClassroomLinkedStudent ||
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

  const currentScreenTitle =
    view === 'professor'
      ? teacherTab === 'planejamento'
        ? 'Planejamento BNCC'
        : teacherTab === 'bimestres'
          ? 'Liberação Bimestral'
          : teacherTab === 'bancos'
            ? 'Bancos de Palavras'
            : teacherTab === 'fluencia'
              ? 'Fluência & 60 PPM'
              : teacherTab === 'sondagem'
                ? 'Diagnóstico BNCC'
                : teacherTab === 'saeb'
                  ? 'Mapa SAEB/CNCA'
                  : teacherTab === 'voz'
                    ? 'Voz & Equipe'
                    : 'Painel Docente'
      : view === 'impressas'
        ? 'Fichas A4'
        : view === 'familia'
          ? familyTab === 'acompanhamento'
            ? 'Acompanhamento Escolar'
            : 'Área dos Pais'
          : view === 'fonico'
            ? 'Quadro Fônico'
            : view === 'tracado'
              ? 'Traçado A–Z'
              : view === 'caderno'
              ? 'Caderno de Leitura'
              : view === 'fluencia'
                ? 'Fluência 60 PPM'
                : view === 'diagnostico'
                  ? 'Ditado Mágico'
                  : view === 'mercadinho'
                    ? 'Mercadinho'
                    : view === 'missao'
                      ? 'Missão em Andamento'
                      : 'Trilha do 1º Ano';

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

  const mobileDrawerItems: MobileDrawerItem[] =
    isTeacherAccount && areaMode === 'educador'
      ? [
          {
            id: 'turma',
            label: 'Turma & Intervenções',
            description: 'Alunos, fases e agrupamentos',
            icon: BarChart3,
            active: view === 'professor' && teacherTab === 'turma',
            onSelect: () => openTeacherSection('turma'),
          },
          {
            id: 'planejamento',
            label: 'Planejamento BNCC',
            description: 'Anual, bimestral, semanal e arquivos',
            icon: CalendarRange,
            badge: String(pedagogicalPlans.length + planAttachments.length),
            active: view === 'professor' && teacherTab === 'planejamento',
            onSelect: () => openTeacherSection('planejamento'),
          },
          {
            id: 'bimestres',
            label: 'Liberação Bimestral',
            description: 'Liberar ou bloquear fases por turma',
            icon: LockOpen,
            active: view === 'professor' && teacherTab === 'bimestres',
            onSelect: () => openTeacherSection('bimestres'),
          },
          {
            id: 'bancos',
            label: 'Bancos de Palavras',
            description: 'Criar e gerenciar listas de leitura',
            icon: BookMarked,
            badge: String(readingBanks.length),
            active: view === 'professor' && teacherTab === 'bancos',
            onSelect: () => openTeacherSection('bancos'),
          },
          {
            id: 'fluencia',
            label: 'Fluência & 60 PPM',
            description: 'Ouvir áudios e aplicar teste 60 PPM',
            icon: Headphones,
            active: view === 'professor' && teacherTab === 'fluencia',
            onSelect: () => openTeacherSection('fluencia'),
          },
          {
            id: 'sondagem',
            label: 'Diagnóstico BNCC',
            description: 'Validar ditados e evolução anual',
            icon: ClipboardCheck,
            active: view === 'professor' && teacherTab === 'sondagem',
            onSelect: () => openTeacherSection('sondagem'),
          },
          {
            id: 'saeb',
            label: 'Mapa SAEB / CNCA',
            description: 'Descritores H01–H11',
            icon: FileSpreadsheet,
            active: view === 'professor' && teacherTab === 'saeb',
            onSelect: () => openTeacherSection('saeb'),
          },
          {
            id: 'voz',
            label: 'Estúdio de Voz & Equipe',
            description: 'Gravar voz real e status TTS',
            icon: Mic,
            active: view === 'professor' && teacherTab === 'voz',
            onSelect: () => openTeacherSection('voz'),
          },
          {
            id: 'impressas',
            label: 'Fichas Impressas A4',
            description: 'Boletim e fichas para imprimir',
            icon: Printer,
            active: view === 'impressas',
            onSelect: () => {
              setAreaMode('educador');
              setView('impressas');
            },
          },
          {
            id: 'aluno_preview',
            label: 'Visualizar como Aluno',
            description: 'Testar trilha e atividades',
            icon: Eye,
            onSelect: () => switchAreaMode('estudante'),
          },
        ]
      : [
          {
            id: 'resumo',
            label: 'Conquistas & Plano',
            description: 'Estrelas, recados e teste de 7 dias',
            icon: Heart,
            active: view === 'familia' && familyTab === 'resumo',
            onSelect: () => openParentView('resumo'),
          },
          {
            id: 'acompanhamento',
            label: 'Acompanhamento Escolar',
            description: 'Planejamento compartilhado pela profª',
            icon: School,
            badge:
              sharedParentPlans.length + sharedParentAttachments.length > 0
                ? String(sharedParentPlans.length + sharedParentAttachments.length)
                : undefined,
            active: view === 'familia' && familyTab === 'acompanhamento',
            onSelect: () => openParentView('acompanhamento'),
          },
          {
            id: 'diagnostico_menu',
            label: 'Ditado Mágico',
            description: 'Sondagem ilustrada BNCC',
            icon: ClipboardCheck,
            active: view === 'diagnostico',
            onSelect: () => setView('diagnostico'),
          },
          {
            id: 'mercadinho_menu',
            label: 'Mercadinho de Estrelas',
            description: `${activeStudent.stars} ⭐ disponíveis`,
            icon: ShoppingBag,
            active: view === 'mercadinho',
            onSelect: () => setView('mercadinho'),
          },
          {
            id: 'inclusao_menu',
            label: 'Voz & Acessibilidade',
            description: 'Letra bastão, voz pausada e modo calmo',
            icon: Accessibility,
            active: showInclusiveBar,
            onSelect: () =>
              requestAdultAction('Configurações de Voz e Acessibilidade', () =>
                setShowInclusiveBar((v) => !v)
              ),
          },
        ];

  // Etapa 3: Helper to render playful locked card when a linked classroom student hits a locked route
  const renderLockedActivityCard = (activityLabel: string) => (
    <section className="mx-auto max-w-xl rounded-[2rem] border-2 border-dashed border-amber-300 bg-white p-7 text-center shadow-sm">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-100 text-4xl shadow-inner">
        🧰🔒
      </div>
      <h2 className="mt-4 font-display text-2xl font-bold uppercase text-amber-950">
        A PROFESSORA AINDA VAI ABRIR ESTA FASE!
      </h2>
      <p className="mt-2 text-sm font-bold text-slate-600">
        {activityLabel} ainda está fechadinha para a turma <strong>{activeStudent.turma}</strong>.
        Assim que a professora liberar no painel, ela abre automaticamente aqui!
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => setView('mapa')}
          className="btn-playful inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-6 py-3 text-sm font-extrabold text-white hover:bg-amber-600"
        >
          <Compass className="h-5 w-5" />
          Voltar para o Mapa
        </button>
        <button
          type="button"
          onClick={() => setView('fonico')}
          className="btn-playful inline-flex items-center gap-2 rounded-2xl border-2 border-teal-300 bg-teal-50 px-5 py-3 text-sm font-extrabold text-teal-900 hover:bg-teal-100"
        >
          <AudioLines className="h-5 w-5" />
          Quadro dos Sons
        </button>
      </div>
    </section>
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
      <MobileMoreDrawer
        open={mobileMoreOpen}
        title={isTeacherAccount && areaMode === 'educador' ? 'Seções da Professora' : 'Mais Opções'}
        items={mobileDrawerItems}
        onClose={() => setMobileMoreOpen(false)}
      />

      {/* Mandatory Child Identification Onboarding Modal for first-time Parent logins */}
      {needsChildOnboarding && user && (
        <ChildOnboardingModal
          parentEmail={user.email || ''}
          initialChildName={demoStudent.name}
          initialTurma={demoStudent.turma}
          initialTurno={demoStudent.turno}
          saving={savingOnboarding}
          onComplete={handleCompleteChildOnboarding}
          onSignOut={signOutUser}
        />
      )}

      {/* Adaptive Sticky Header: Slim Web App Header (<1024px) + Full Site Top Navbar (>=1024px) */}
      <header
        className={`no-print sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
          isAdultPanelView
            ? 'border-slate-200 bg-white/95'
            : 'border-amber-200/90 bg-[#FFFBF2]/95'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
          {/* Left: Mobile Back Button (on sub-screens) + Brand / Current Screen Title */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            {(isChildSubScreen || view === 'impressas') && (
              <button
                type="button"
                onClick={() => setView(view === 'impressas' ? 'professor' : 'mapa')}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-white text-slate-700 shadow-2xs active:scale-95 lg:hidden"
                aria-label="Voltar"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (isTeacherAccount && areaMode === 'educador') {
                  setView('professor');
                } else {
                  setView('mapa');
                }
              }}
              className="flex min-w-0 items-center gap-2 text-left"
            >
              <img
                src="/icon-192.png?v=3"
                alt="AlfaMundo — Mascote Lumi"
                className="h-10 w-10 shrink-0 rounded-xl object-cover shadow-xs ring-1 ring-lime-400/70"
              />
              <div className="min-w-0">
                <h1 className="truncate font-display text-base font-bold leading-tight text-slate-900 sm:text-lg">
                  <span className="lg:hidden">{currentScreenTitle}</span>
                  <span className="hidden lg:inline">AlfaMundo</span>
                </h1>
                <p className="hidden text-[10px] font-bold text-amber-800 sm:block">
                  {isAdultPanelView
                    ? isTeacherAccount
                      ? 'Painel da Professora • 1º Ano'
                      : 'Área dos Pais • Acompanhamento'
                    : 'Área da Criança • 1º Ano BNCC'}
                </p>
              </div>
            </button>

            {/* STRICT ROLE SEPARATION: Only authorized Teacher accounts can switch between Educator Panel and Student Preview */}
            {isTeacherAccount && (
              <div className="hidden shrink-0 rounded-2xl border border-amber-200 bg-white p-0.5 shadow-2xs sm:inline-flex">
                <button
                  type="button"
                  onClick={() => switchAreaMode('educador')}
                  className={`rounded-xl px-2 py-1 text-[11px] font-extrabold transition ${
                    areaMode === 'educador'
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  👩‍🏫 Educador
                </button>
                <button
                  type="button"
                  onClick={() => switchAreaMode('estudante')}
                  className={`rounded-xl px-2 py-1 text-[11px] font-extrabold transition ${
                    areaMode === 'estudante'
                      ? 'bg-amber-500 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  👁️ Aluno
                </button>
              </div>
            )}
          </div>

          {/* DESKTOP (>=1024px) Top Navigation Bar — Completely replaces Bottom Nav on Desktop */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegação principal">
            {isTeacherAccount && areaMode === 'educador' ? (
              <>
                <button
                  type="button"
                  onClick={() => openTeacherSection('turma')}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-extrabold transition ${
                    view === 'professor' && teacherTab === 'turma'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <GraduationCap className="h-4 w-4" />
                  Turma
                </button>
                <button
                  type="button"
                  onClick={() => openTeacherSection('planejamento')}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-extrabold transition ${
                    view === 'professor' && teacherTab === 'planejamento'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <CalendarRange className="h-4 w-4" />
                  Planejamento
                </button>
                <button
                  type="button"
                  onClick={() => openTeacherSection('bimestres')}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-extrabold transition ${
                    view === 'professor' && teacherTab === 'bimestres'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <LockOpen className="h-4 w-4" />
                  Bimestres
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAreaMode('educador');
                    setView('impressas');
                  }}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-extrabold transition ${
                    view === 'impressas'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Printer className="h-4 w-4" />
                  Fichas A4
                </button>
                <button
                  type="button"
                  onClick={() => switchAreaMode('estudante')}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-extrabold text-amber-800 hover:bg-amber-100/70"
                >
                  <Eye className="h-4 w-4" />
                  Visão Aluno
                </button>
              </>
            ) : (
              <>
                {(
                  [
                    { id: 'mapa', label: 'Mapa', icon: Compass },
                    { id: 'fonico', label: 'Sons', icon: AudioLines },
                    { id: 'caderno', label: 'Caderno', icon: BookOpen },
                    { id: 'fluencia', label: '60 PPM', icon: Timer },
                    { id: 'diagnostico', label: 'Ditado', icon: ClipboardCheck },
                    { id: 'mercadinho', label: 'Loja', icon: ShoppingBag },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = view === item.id || (view === 'missao' && item.id === 'mapa');
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setView(item.id)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-extrabold transition ${
                        active
                          ? 'bg-amber-500 text-white shadow-xs'
                          : 'text-slate-700 hover:bg-amber-100/70'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => openParentView('resumo')}
                  className={`relative inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-extrabold transition ${
                    view === 'familia' && familyTab === 'resumo'
                      ? 'bg-slate-800 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Heart className="h-4 w-4" />
                  Pais
                  {unreadParentNotifCount > 0 && (
                    <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-black text-white">
                      {unreadParentNotifCount > 9 ? '9+' : unreadParentNotifCount}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openParentView('acompanhamento')}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-extrabold transition ${
                    view === 'familia' && familyTab === 'acompanhamento'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-indigo-800 hover:bg-indigo-50'
                  }`}
                >
                  <School className="h-4 w-4" />
                  Escolar
                </button>
              </>
            )}
          </nav>

          {/* Right actions: Reactive Speech Pill + Student Picker + Stars + Settings (Parental Gated) + Auth */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Etapa 5: Clear reactive audio feedback (Carregando / Falando / Parar) */}
            {speechState.phase !== 'idle' && (
              <button
                type="button"
                onClick={() => stopSpeaking()}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-sky-600 px-3 py-1 text-[11px] font-extrabold text-white shadow-xs hover:bg-sky-700"
                title="Parar leitura em voz alta"
              >
                {speechState.phase === 'loading' ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span className="hidden sm:inline">Carregando voz...</span>
                  </>
                ) : (
                  <>
                    <Square className="h-3 w-3 fill-white" />
                    <span>Parar voz</span>
                  </>
                )}
              </button>
            )}

            {user && cloudStudents.length > 1 && (
              <select
                value={activeStudent.id}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                aria-label="Selecionar estudante"
                className="hidden max-w-32 rounded-xl border border-amber-300 bg-white px-2 py-1.5 text-xs font-extrabold text-slate-800 xl:block"
              >
                {cloudStudents.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name}
                    {st.turma ? ` (${st.turma})` : ''}
                  </option>
                ))}
              </select>
            )}

            <div className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-950">
              <span>{avatar.emoji}</span>
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-600" />
              <span>{activeStudent.stars}</span>
            </div>

            <button
              type="button"
              onClick={() =>
                requestAdultAction('Configurações de Voz e Acessibilidade', () =>
                  setShowInclusiveBar((v) => !v)
                )
              }
              className={`hidden min-h-[36px] items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-extrabold transition sm:inline-flex ${
                showInclusiveBar
                  ? 'border-sky-500 bg-sky-500 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
              title="Recursos de Voz Natural e Alfabetização Inclusiva"
            >
              <Accessibility className="h-4 w-4" />
              <span className="hidden xl:inline">Voz & Inclusão</span>
            </button>

            {authReady &&
              (user ? (
                <button
                  type="button"
                  onClick={() =>
                    requestAdultAction('Sair da Conta', () => {
                      void signOutUser();
                    })
                  }
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
                  title={`Conectado como ${user.email || user.displayName}`}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sair</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setPortalNotice(null);
                    setShowLoginPortal(true);
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-white shadow-xs hover:bg-amber-600"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Entrar</span>
                </button>
              ))}
          </div>
        </div>

        {/* Inclusive Accessibility & Natural Voice Toolbar */}
        {showInclusiveBar && (
          <div className="border-t border-sky-200 bg-sky-50 px-3 py-2.5 sm:px-4">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 text-xs font-extrabold text-sky-950">
              <span className="inline-flex items-center gap-1.5 text-sky-800">
                <Accessibility className="h-4 w-4" />
                Voz & Inclusão:
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                  neuralTtsStatus.neuralAvailable
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-white text-sky-900'
                }`}
              >
                {neuralTtsStatus.neuralAvailable
                  ? `🎙️ Voz Neural (${neuralTtsStatus.provider})`
                  : '🗣️ Voz Natural pt-BR'}
              </span>
              <button
                type="button"
                onClick={() =>
                  void handleUpdateInclusive({
                    uppercaseOnly: !activeStudent.inclusiveSettings.uppercaseOnly,
                  })
                }
                className={`min-h-[34px] rounded-xl px-3 py-1 transition ${
                  activeStudent.inclusiveSettings.uppercaseOnly
                    ? 'bg-sky-600 text-white'
                    : 'border border-sky-300 bg-white text-sky-900'
                }`}
              >
                AA Tela Toda
              </button>
              <button
                type="button"
                onClick={() =>
                  void handleUpdateInclusive({
                    slowSpeech: !activeStudent.inclusiveSettings.slowSpeech,
                  })
                }
                className={`inline-flex min-h-[34px] items-center gap-1 rounded-xl px-3 py-1 transition ${
                  activeStudent.inclusiveSettings.slowSpeech
                    ? 'bg-sky-600 text-white'
                    : 'border border-sky-300 bg-white text-sky-900'
                }`}
              >
                <Volume2 className="h-3.5 w-3.5" />
                Voz Pausada
              </button>
              <button
                type="button"
                onClick={() =>
                  void handleUpdateInclusive({
                    autoRead: !activeStudent.inclusiveSettings.autoRead,
                  })
                }
                className={`min-h-[34px] rounded-xl px-3 py-1 transition ${
                  activeStudent.inclusiveSettings.autoRead
                    ? 'bg-sky-600 text-white'
                    : 'border border-sky-300 bg-white text-sky-900'
                }`}
              >
                Leitura Automática
              </button>
              <button
                type="button"
                onClick={() =>
                  void handleUpdateInclusive({
                    highContrast: !activeStudent.inclusiveSettings.highContrast,
                  })
                }
                className={`min-h-[34px] rounded-xl px-3 py-1 transition ${
                  activeStudent.inclusiveSettings.highContrast
                    ? 'bg-sky-600 text-white'
                    : 'border border-sky-300 bg-white text-sky-900'
                }`}
              >
                Modo Calmo
              </button>

              {ptVoices.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <select
                    aria-label="Escolher voz da Professora Virtual"
                    value={selectedVoiceUri}
                    onChange={(e) => {
                      const nextUri = e.target.value;
                      setSelectedVoiceUriState(nextUri);
                      setSelectedVoiceURI(nextUri);
                      speakAsTeacher(
                        'Olá! Que alegria aprender a ler com você no AlfaMundo.',
                        { slow: activeStudent.inclusiveSettings.slowSpeech }
                      );
                    }}
                    className="min-h-[34px] max-w-52 rounded-xl border border-sky-300 bg-white px-2.5 py-1 text-xs font-bold text-sky-950"
                  >
                    <option value="">Voz Natural (Automática)</option>
                    {ptVoices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.isRecommended ? '⭐ ' : ''}
                        {v.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      speakAsTeacher(
                        'BOLA, CASA, RÃ, MAÇÃ E SOL! Vamos brincar com os sons das letras sem pressa.',
                        { slow: activeStudent.inclusiveSettings.slowSpeech }
                      )
                    }
                    className="min-h-[34px] rounded-xl bg-amber-500 px-3 py-1 text-xs font-extrabold text-white hover:bg-amber-600"
                  >
                    Testar Voz
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content — Comfortable centered container on Desktop, edge-safe on Mobile/Tablet */}
      <main className="mx-auto max-w-6xl space-y-4 px-3 py-4 sm:space-y-5 sm:px-4 sm:py-6">
        {/* Compact mobile student picker when multiple students exist */}
        {user && cloudStudents.length > 1 && (
          <div className="no-print flex items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-700 xl:hidden">
            <span>👧 Estudante ativo:</span>
            <select
              value={activeStudent.id}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              aria-label="Selecionar estudante"
              className="max-w-44 rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-extrabold text-slate-900"
            >
              {cloudStudents.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name}
                  {st.turma ? ` (${st.turma})` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Welcome Dual Login Strip for unauthenticated visitors */}
        {authReady && !user && (
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-amber-200 bg-white px-4 py-3 shadow-2xs">
            <div className="text-xs font-semibold text-slate-700">
              <strong className="text-slate-900">Modo Exploração livre:</strong> você já pode testar
              os jogos agora ou entrar com sua conta separada de <strong>Estudante/Pais</strong> ou{' '}
              <strong>Professor(a)</strong> para salvar tudo na nuvem.
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowLoginPortal(true)}
                className="min-h-[38px] rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-amber-600"
              >
                🎒 Login Estudante / Pais
              </button>
              <button
                type="button"
                onClick={() => void handlePortalGoogleLogin('teacher')}
                className="min-h-[38px] rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-slate-800"
              >
                👩‍🏫 Login Professor(a)
              </button>
            </div>
          </div>
        )}

        {authNotice && (
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-950">
            <span className="min-w-0 break-words">{authNotice.message}</span>
            <div className="flex items-center gap-2">
              {authNotice.showStandaloneLink ? (
                <a
                  href={getStandaloneUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 font-extrabold text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Abrir no navegador para entrar
                </a>
              ) : (
                !user && (
                  <button
                    type="button"
                    onClick={() => setShowLoginPortal(true)}
                    className="rounded-xl bg-slate-900 px-3.5 py-1.5 font-extrabold text-white"
                  >
                    Escolher tipo de login
                  </button>
                )
              )}
              <button
                type="button"
                onClick={() => setAuthNotice(null)}
                className="rounded-lg px-2 py-1 text-amber-800 hover:bg-amber-100"
              >
                Fechar
              </button>
            </div>
          </div>
        )}

        {errorBanner && (
          <div
            role="alert"
            className="no-print flex items-start justify-between gap-3 overflow-hidden rounded-2xl border-2 border-rose-300 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-900"
          >
            <span className="min-w-0 break-words">
              {formatFriendlyError(
                errorBanner,
                'Ocorreu um problema de comunicação. Atualize a página e tente novamente.'
              )}
            </span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="shrink-0 rounded-lg px-2 py-1 hover:bg-rose-100"
            >
              Fechar
            </button>
          </div>
        )}

        {/* Friendly 7-day trial countdown strip for authenticated Parent accounts */}
        {user && !isTeacherAccount && subscriptionEval.hasAccess && subscriptionEval.effectiveStatus === 'trialing' && (
          <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-amber-50 px-4 py-2.5 text-xs font-bold text-slate-800 shadow-2xs">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 shrink-0 text-emerald-700" />
              <span>
                Teste grátis de 7 dias:{' '}
                <strong>
                  {subscriptionEval.trialDaysRemaining === 1
                    ? 'falta 1 dia'
                    : `faltam ${subscriptionEval.trialDaysRemaining} dias`}
                </strong>{' '}
                para {activeStudent.name} aproveitar tudo gratuitamente!
                {subscriptionEval.isSimulated && ' (modo simulação)'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => openParentView('resumo')}
              className="rounded-xl bg-white px-3 py-1 text-[11px] font-extrabold text-emerald-800 shadow-2xs hover:bg-emerald-100"
            >
              Ver plano & testes
            </button>
          </div>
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
        ) : (
          <Suspense
            fallback={
              <div className="flex min-h-[240px] items-center justify-center rounded-3xl border border-amber-200 bg-white/90 p-8 text-sm font-extrabold text-slate-600 shadow-2xs">
                <Loader2 className="mr-2.5 h-5 w-5 animate-spin text-amber-500" />
                Carregando atividade...
              </div>
            }
          >
            {view === 'mapa' && (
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
                onChangeLetterStyle={handleChangeLetterStyle}
                onToggleReadingGuides={handleToggleReadingGuides}
                onSelectBimester={setSelectedBimester}
                onStartMission={(territory) => {
                  if (!checkActivityReleased(`territory:${territory}`)) return;
                  setActiveTerritory(territory);
                  setView('missao');
                }}
                onOpenPhonics={() => setView('fonico')}
                onOpenTracing={() => setView('tracado')}
                onOpenDailyChallenge={() => setShowDailyChallenge(true)}
                onOpenCaderno={() => setView('caderno')}
                onOpenTimedFluency={() => setView('fluencia')}
                onOpenDiagnostic={() => setView('diagnostico')}
                onOpenMercadinho={() => setView('mercadinho')}
              />
            )}

            {view === 'fonico' && (
              <PhonicsBoard
                student={activeStudent}
                voiceClips={voiceClips}
                letterStyle={letterStyle}
                onChangeLetterStyle={handleChangeLetterStyle}
                onPracticeTerritory={(territory, bimester) => {
                  setSelectedBimester(bimester);
                  setActiveTerritory(territory);
                  setView('missao');
                }}
              />
            )}

            {view === 'tracado' && (
              <LetterTracingBoard
                student={activeStudent}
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
              (hasAnyNotebookReleased ? (
                <ReadingNotebook
                  student={activeStudent}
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
              (hasAnyFluencyReleased && studentReadingBanks.length > 0 ? (
                <TimedFluencyTest
                  student={activeStudent}
                  readingBanks={studentReadingBanks}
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
                renderLockedActivityCard('O Desafio de Fluência 60 PPM')
              ))}

            {view === 'diagnostico' &&
              (hasAnyDiagnosticReleased ? (
                <InteractiveDiagnostic
                  student={activeStudent}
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
                subscription={subscriptionEval}
                isSignedIn={Boolean(user)}
                bnccSkills={bnccSkills}
                attemptLogs={effectiveLogs}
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
                teacherName={user?.displayName || 'Professora Kátia Valeria Rocha'}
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
                onSelectStudent={setSelectedStudentId}
                onCreateStudent={handleCreateStudent}
                onBatchCreateStudents={handleBatchCreateStudents}
                onUpdatePhase={handleUpdatePhase}
                onUpdateFamilyEmail={handleUpdateFamilyEmail}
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
                attemptLogs={effectiveLogs}
                readingEntries={effectiveReading}
                surveys={effectiveSurveys}
                diagnosticSessions={effectiveDiagnosticSessions}
                fluencyRecords={effectiveFluency}
                timedTests={effectiveTimedTests}
                initialSheet={printPreset}
              />
            )}
          </Suspense>
        )}
      </main>

      {/* Etapa 4: PWA Install Banner — Strictly Mobile/Tablet (<1024px), hidden when installed or in active child activities */}
      <PwaInstallBanner hiddenDuringActivity={isActiveChildActivity} />

      {/* Etapa 4: Mobile & Tablet (<1024px) Bottom Navigation Bar with >=48px touch targets & "Mais" drawer */}
      <nav
        className={`no-print safe-bottom-nav fixed inset-x-0 bottom-0 z-30 border-t px-2 pt-1.5 shadow-lg backdrop-blur-md lg:hidden ${
          isAdultPanelView
            ? 'border-slate-200 bg-white/95'
            : 'border-amber-200 bg-[#FFFBF2]/95'
        }`}
        aria-label="Navegação móvel"
      >
        {isTeacherAccount && areaMode === 'educador' ? (
          <div className="mx-auto grid max-w-2xl grid-cols-5 gap-1">
            {(
              [
                {
                  id: 'turma',
                  label: 'Turma',
                  icon: GraduationCap,
                  active: view === 'professor' && teacherTab === 'turma',
                  onClick: () => openTeacherSection('turma'),
                },
                {
                  id: 'planejamento',
                  label: 'Planos',
                  icon: CalendarRange,
                  active: view === 'professor' && teacherTab === 'planejamento',
                  onClick: () => openTeacherSection('planejamento'),
                },
                {
                  id: 'bimestres',
                  label: 'Bimestres',
                  icon: LockOpen,
                  active: view === 'professor' && teacherTab === 'bimestres',
                  onClick: () => openTeacherSection('bimestres'),
                },
                {
                  id: 'sondagem',
                  label: 'Sondagem',
                  icon: ClipboardCheck,
                  active: view === 'professor' && teacherTab === 'sondagem',
                  onClick: () => openTeacherSection('sondagem'),
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className={`flex min-h-[52px] flex-col items-center justify-center rounded-2xl px-1 py-1.5 text-[11px] font-extrabold transition active:scale-95 ${
                    item.active
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="mb-0.5 h-5 w-5" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setMobileMoreOpen(true)}
              className="flex min-h-[52px] flex-col items-center justify-center rounded-2xl px-1 py-1.5 text-[11px] font-extrabold text-slate-600 transition hover:bg-slate-100 active:scale-95"
            >
              <MoreHorizontal className="mb-0.5 h-5 w-5" />
              <span className="truncate">Mais</span>
            </button>
          </div>
        ) : (
          <div className="mx-auto grid max-w-2xl grid-cols-5 gap-1">
            {(
              [
                {
                  id: 'mapa',
                  label: 'Mapa',
                  icon: Compass,
                  active: view === 'mapa' || view === 'missao',
                  onClick: () => setView('mapa'),
                },
                {
                  id: 'fonico',
                  label: 'Sons',
                  icon: AudioLines,
                  active: view === 'fonico',
                  onClick: () => setView('fonico'),
                },
                {
                  id: 'caderno',
                  label: 'Caderno',
                  icon: BookOpen,
                  active: view === 'caderno',
                  onClick: () => setView('caderno'),
                },
                {
                  id: 'fluencia',
                  label: '60 PPM',
                  icon: Timer,
                  active: view === 'fluencia',
                  onClick: () => setView('fluencia'),
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className={`flex min-h-[52px] flex-col items-center justify-center rounded-2xl px-1 py-1.5 text-[11px] font-extrabold transition active:scale-95 ${
                    item.active
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-amber-100/60'
                  }`}
                >
                  <Icon className="mb-0.5 h-5 w-5" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setMobileMoreOpen(true)}
              className={`relative flex min-h-[52px] flex-col items-center justify-center rounded-2xl px-1 py-1.5 text-[11px] font-extrabold transition active:scale-95 ${
                view === 'familia' || view === 'diagnostico' || view === 'mercadinho'
                  ? 'bg-slate-800 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-amber-100/60'
              }`}
            >
              {unreadParentNotifCount > 0 && (
                <span className="absolute right-2 top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-black text-white">
                  {unreadParentNotifCount > 9 ? '9+' : unreadParentNotifCount}
                </span>
              )}
              <MoreHorizontal className="mb-0.5 h-5 w-5" />
              <span className="truncate">{view === 'familia' ? 'Mais' : 'Pais/Mais'}</span>
            </button>
          </div>
        )}
      </nav>
      {/* Lumi Daily 3-Minute Mini-Challenge Modal */}
      {showDailyChallenge && (
        <DailyChallengeModal
          student={activeStudent}
          todayKey={todayKey}
          voiceClips={voiceClips}
          letterStyle={letterStyle}
          onCompleteDaily={handleCompleteDailyChallenge}
          onClose={() => setShowDailyChallenge(false)}
        />
      )}
    </div>
  );
}

export default App;
