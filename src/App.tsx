import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Accessibility,
  AudioLines,
  BookOpen,
  CalendarClock,
  ClipboardCheck,
  Compass,
  Download,
  ExternalLink,
  Eye,
  GraduationCap,
  Heart,
  LogIn,
  LogOut,
  Printer,
  ShoppingBag,
  Star,
  Timer,
  Volume2,
} from 'lucide-react';
import { ChildOnboardingModal } from './components/ChildOnboardingModal';
import { FamilySpace } from './components/FamilySpace';
import { InteractiveDiagnostic } from './components/InteractiveDiagnostic';
import { LetterMarket } from './components/LetterMarket';
import {
  LoginPortal,
  type EmailLoginPayload,
  type EmailSignupPayload,
} from './components/LoginPortal';
import { MissionPlayer } from './components/MissionPlayer';
import { PaywallScreen } from './components/PaywallScreen';
import { PhonicsBoard } from './components/PhonicsBoard';
import { PrintableStudio, type SheetKind } from './components/PrintableStudio';
import { ReadingNotebook } from './components/ReadingNotebook';
import { TeacherDashboard } from './components/TeacherDashboard';
import { TimedFluencyTest } from './components/TimedFluencyTest';
import { WorldMap } from './components/WorldMap';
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
  BOOTSTRAPPED_ADMIN_EMAIL,
  completeChildOnboardingInCloud,
  createDiagnosticSessionInCloud,
  createFluencyRecordInCloud,
  createFluencyTimedTestInCloud,
  createPedagogicalPlanInCloud,
  createReadingBankInCloud,
  createStudentInCloud,
  deleteDiagnosticSessionInCloud,
  deleteFluencyRecordInCloud,
  deleteFluencyTimedTestInCloud,
  deletePedagogicalPlanInCloud,
  deleteReadingBankInCloud,
  deleteStudentInCloud,
  deleteVoiceClipInCloud,
  ensureSystemSeedsInCloud,
  ensureUserAccountProfile,
  linkStudentAccountToTeacher,
  normalizeEmail,
  recordAttemptLogInCloud,
  removeAuthorizedTeacherInCloud,
  reviewFluencyRecordInCloud,
  saveDiagnosticSurveyInCloud,
  saveReadingEntryInCloud,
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
  subscribeReadingBanks,
  subscribeReadingEntries,
  subscribeTeacherStudents,
  subscribeVoiceClips,
  toggleReadingBankActiveInCloud,
  updatePedagogicalPlanInCloud,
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
import {
  checkNeuralTtsStatus,
  getAvailablePortugueseVoices,
  getSelectedVoiceURI,
  setSelectedVoiceURI,
  speakAsTeacher,
  type NeuralTtsStatus,
  type PortugueseVoiceOption,
} from './lib/speech';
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
  ReadingBank,
  ReadingBankCategory,
  ReadingBankItem,
  ReadingEntry,
  SchoolShift,
  StudentProfile,
  TerritoryId,
  UserAccountProfile,
  UserAreaMode,
  VoiceClip,
} from './types/alfamundo';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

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
  const [fluencyRecords, setFluencyRecords] = useState<FluencyRecord[]>([]);
  const [fluencyTimedTests, setFluencyTimedTests] = useState<FluencyTimedTest[]>([]);
  const [voiceClips, setVoiceClips] = useState<Record<string, VoiceClip>>({});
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

  const [demoStudent, setDemoStudent] = useState<StudentProfile>(() => createDemoStudent());
  const [demoLogs, setDemoLogs] = useState<AttemptLog[]>([]);
  const [demoReading] = useState<ReadingEntry[]>([]);
  const [demoSurveys] = useState<DiagnosticSurvey[]>([]);
  const [demoDiagnosticSessions, setDemoDiagnosticSessions] = useState<DiagnosticSession[]>([]);
  const [demoFluency] = useState<FluencyRecord[]>([]);
  const [demoTimedTests, setDemoTimedTests] = useState<FluencyTimedTest[]>([]);

  const [areaMode, setAreaMode] = useState<UserAreaMode>('estudante');
  const [view, setView] = useState<AppView>('mapa');
  const [printPreset, setPrintPreset] = useState<SheetKind>('boletim');
  const [activeTerritory, setActiveTerritory] = useState<TerritoryId>('ilha');
  const [selectedBimester, setSelectedBimester] = useState<BimesterNumber | null>(null);
  const [showInclusiveBar, setShowInclusiveBar] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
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
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
      };
    }
    return undefined;
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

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
        setFluencyRecords([]);
        setFluencyTimedTests([]);
        setVoiceClips({});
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
        if (pendingChild && profile.accountRole === 'student') {
          pendingEmailChildRef.current = null;
          try {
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
      const unsubFluency = subscribeFluencyRecords('ownerId', user.uid, setFluencyRecords);
      const unsubTimed = subscribeFluencyTimedTests('ownerId', user.uid, setFluencyTimedTests);
      return () => {
        unsubLogs();
        unsubReading();
        unsubSurveys();
        unsubDiagnostics();
        unsubPlans();
        unsubFluency();
        unsubTimed();
      };
    }
    setPedagogicalPlans([]);

    // Verified parent linked to a teacher merges parentUid (home records, including pre-verification) + familyEmail (school-linked records)
    if (user.emailVerified && userEmail && linkedTeacherIdForScope) {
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

  // Voice clips subscription: for students, attach ONLY after studentsLoaded and link reconciliation match
  useEffect(() => {
    if (!user || !accountProfile) {
      setVoiceClips({});
      return undefined;
    }

    if (accountProfile.accountRole === 'teacher') {
      return subscribeVoiceClips(user.uid, setVoiceClips);
    }

    if (!studentsLoaded || !user.emailVerified) {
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
      return undefined;
    }

    const targetTeacherId = teacherLinked.ownerId;
    return subscribeVoiceClips(targetTeacherId, setVoiceClips, () => {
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
  }, [user, accountProfile, cloudStudents, studentsLoaded, blockedVoiceTeacherIds]);

  const effectiveLogs = user ? attemptLogs : demoLogs;
  const effectiveReading = user ? readingEntries : demoReading;
  const effectiveSurveys = user ? surveys : demoSurveys;
  const effectiveDiagnosticSessions = user ? diagnosticSessions : demoDiagnosticSessions;
  const effectiveFluency = user ? fluencyRecords : demoFluency;
  const effectiveTimedTests = user ? fluencyTimedTests : demoTimedTests;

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
      const createdId = await createStudentInCloud(auth.currentUser.uid, {
        name: input.childFullName,
        turma: input.turma,
        turno: input.turno,
        phase: 'silabico',
        createdByRole: 'parent',
        parentUid: auth.currentUser.uid,
        familyEmail: auth.currentUser.emailVerified ? normalizeEmail(auth.currentUser.email) : '',
        seedFrom: demoStudent,
      });
      await completeChildOnboardingInCloud(auth.currentUser.uid);
      setSelectedStudentId(createdId);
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
      await Promise.all([
        updateStudentInCloud(ctx.studentId, {
          stars: activeStudent.stars + result.starsEarned,
          totalStarsEarned: activeStudent.totalStarsEarned + result.starsEarned,
          badges: nextBadges,
          worldStars: nextWorldStars,
          difficultyLevel: nextDifficulty,
        }),
        recordAttemptLogInCloud(ctx.ownerId, {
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
        }),
      ]);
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
    await updatePedagogicalPlanInCloud(planId, input);
  };

  const handleDeletePedagogicalPlan = async (planId: string) => {
    if (!user || !isTeacherAccount) {
      throw new Error('Apenas contas docentes autorizadas podem excluir planejamentos.');
    }
    await deletePedagogicalPlanInCloud(planId);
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

  const rootClasses = [
    'min-h-screen pb-24 lg:pb-10 transition-colors',
    isAdultPanelView ? 'bg-slate-50' : 'bg-[#FFFBF2]',
    activeStudent.inclusiveSettings.uppercaseOnly ? 'inclusive-uppercase' : '',
    activeStudent.inclusiveSettings.highContrast ? 'inclusive-contrast' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const studentNavItems: { id: AppView; label: string; icon: typeof Compass }[] = [
    { id: 'mapa', label: 'Mapa', icon: Compass },
    { id: 'fonico', label: 'Sons', icon: AudioLines },
    { id: 'caderno', label: 'Caderno', icon: BookOpen },
    { id: 'fluencia', label: '60 PPM', icon: Timer },
    { id: 'familia', label: 'Pais', icon: Heart },
  ];

  const desktopStudentNavItems: { id: AppView; label: string; icon: typeof Compass }[] = [
    { id: 'mapa', label: 'Mapa', icon: Compass },
    { id: 'fonico', label: 'Sons', icon: AudioLines },
    { id: 'caderno', label: 'Caderno', icon: BookOpen },
    { id: 'fluencia', label: '60 PPM', icon: Timer },
    { id: 'diagnostico', label: 'Ditado', icon: ClipboardCheck },
    { id: 'mercadinho', label: 'Loja', icon: ShoppingBag },
    { id: 'familia', label: 'Pais', icon: Heart },
  ];

  const educatorNavItems: { id: AppView; label: string; icon: typeof Compass }[] = [
    { id: 'professor', label: 'Painel Docente', icon: GraduationCap },
    { id: 'impressas', label: 'Fichas A4', icon: Printer },
    { id: 'mapa', label: 'Visão Aluno', icon: Eye },
  ];

  const activeNavItems =
    isTeacherAccount && areaMode === 'educador' ? educatorNavItems : studentNavItems;
  const activeDesktopNavItems =
    isTeacherAccount && areaMode === 'educador' ? educatorNavItems : desktopStudentNavItems;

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

      {/* Top Header — Distinct playful shell for Child Area vs crisp structured shell for Parent/Teacher Panels */}
      <header
        className={`no-print sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
          isAdultPanelView
            ? 'border-slate-200 bg-white/95'
            : 'border-amber-200/90 bg-[#FFFBF2]/95'
        }`}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:gap-2.5 sm:px-4">
          {/* Brand + Authenticated Role Badge or Teacher Preview Switcher */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                if (isTeacherAccount && areaMode === 'educador') {
                  setView('professor');
                } else {
                  setView('mapa');
                }
              }}
              className="flex shrink-0 items-center gap-2 text-left"
            >
              <img src="/icon.svg" alt="AlfaMundo" className="h-9 w-9 rounded-xl shadow-xs" />
              <div>
                <h1 className="font-display text-base font-bold leading-tight text-slate-900 sm:text-lg">
                  AlfaMundo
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

            {/* STRICT ROLE SEPARATION: Only authorized Teacher accounts can switch between Educator Panel and Classroom Student Preview */}
            {isTeacherAccount ? (
              <div className="inline-flex shrink-0 rounded-2xl border border-amber-200 bg-white p-0.5 shadow-2xs">
                <button
                  type="button"
                  onClick={() => switchAreaMode('educador')}
                  className={`rounded-xl px-2 py-1 text-[11px] font-extrabold transition sm:px-2.5 ${
                    areaMode === 'educador'
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  👩‍🏫 <span className="hidden xs:inline sm:inline">Educador</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchAreaMode('estudante')}
                  className={`rounded-xl px-2 py-1 text-[11px] font-extrabold transition sm:px-2.5 ${
                    areaMode === 'estudante'
                      ? 'bg-amber-500 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  👁️ <span className="sm:inline">Aluno</span>
                </button>
              </div>
            ) : user ? (
              <span className="hidden items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-extrabold text-amber-950 sm:inline-flex">
                {isAdultPanelView ? '👨‍👩‍👧 Painel dos Pais' : '🎒 Área da Criança'}
                {accountProfile?.linkedTeacherId ? ' • Turma Conectada' : ''}
              </span>
            ) : null}
          </div>

          {/* Desktop Navigation scoped strictly to current role */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegação principal">
            {activeDesktopNavItems.map((item) => {
              const Icon = item.icon;
              const active = view === item.id || (view === 'missao' && item.id === 'mapa');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (isTeacherAccount && item.id === 'mapa') {
                      setAreaMode('estudante');
                    }
                    setView(item.id);
                  }}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition ${
                    active
                      ? isTeacherAccount && areaMode === 'educador'
                        ? 'bg-slate-900 text-white shadow-xs'
                        : item.id === 'familia'
                          ? 'bg-slate-800 text-white shadow-xs'
                          : 'bg-amber-500 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-amber-100/70'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {user && cloudStudents.length > 1 && (
              <select
                value={activeStudent.id}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                aria-label="Selecionar estudante"
                className="hidden max-w-36 rounded-xl border border-amber-300 bg-white px-2.5 py-1.5 text-xs font-extrabold text-slate-800 sm:block"
              >
                {cloudStudents.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name}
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
              onClick={() => setShowInclusiveBar((v) => !v)}
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-extrabold transition ${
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
                  onClick={() => void signOutUser()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
                  title={`Conectado como ${user.email || user.displayName}`}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sair</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPortalNotice(null);
                      setShowLoginPortal(true);
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-white shadow-xs hover:bg-amber-600"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Entrar (Aluno / Profª)</span>
                    <span className="sm:hidden">Entrar</span>
                  </button>
                </div>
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
                        'Olá! Vamos brincar com os sons das letras e sílabas sem pressa.',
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

      {/* Main Content */}
      <main className="mx-auto max-w-6xl space-y-4 px-3 py-4 sm:space-y-5 sm:px-4 sm:py-6">
        {/* Compact mobile student picker when multiple students exist */}
        {user && cloudStudents.length > 1 && (
          <div className="no-print flex items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-700 sm:hidden">
            <span>👧 Estudante ativo:</span>
            <select
              value={activeStudent.id}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              aria-label="Selecionar estudante no celular"
              className="max-w-44 rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-extrabold text-slate-900"
            >
              {cloudStudents.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name}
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

        {installPrompt && (
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-950">
            <span>Instale o AlfaMundo na tela inicial do celular ou tablet para abrir como aplicativo!</span>
            <button
              type="button"
              onClick={async () => {
                await installPrompt.prompt();
                await installPrompt.userChoice;
                setInstallPrompt(null);
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-1.5 font-extrabold text-white hover:bg-amber-600"
            >
              <Download className="h-3.5 w-3.5" />
              Instalar App
            </button>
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
              onClick={() => setView('familia')}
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
          <>
            {view === 'mapa' && (
              <WorldMap
                student={activeStudent}
                voiceClips={voiceClips}
                selectedBimester={selectedBimester}
                letterStyle={letterStyle}
                showReadingGuides={showReadingGuides}
                onChangeLetterStyle={handleChangeLetterStyle}
                onToggleReadingGuides={handleToggleReadingGuides}
                onSelectBimester={setSelectedBimester}
                onStartMission={(territory) => {
                  setActiveTerritory(territory);
                  setView('missao');
                }}
                onOpenPhonics={() => setView('fonico')}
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

            {view === 'missao' && (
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
            )}

            {view === 'caderno' && (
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
            )}

            {view === 'fluencia' && (
              <TimedFluencyTest
                student={activeStudent}
                readingBanks={readingBanks}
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
            )}

            {view === 'diagnostico' && (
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
            )}

            {view === 'mercadinho' && (
              <LetterMarket
                student={activeStudent}
                onBuyOrEquip={handleBuyOrEquipMarket}
              />
            )}

            {view === 'familia' && (
              <FamilySpace
                student={activeStudent}
                parentEmail={user?.email}
                emailVerified={Boolean(user?.emailVerified)}
                subscription={subscriptionEval}
                isSignedIn={Boolean(user)}
                attemptLogs={effectiveLogs}
                readingEntries={effectiveReading}
                surveys={effectiveSurveys}
                diagnosticSessions={effectiveDiagnosticSessions}
                fluencyRecords={effectiveFluency}
                onSimulateSubscription={handleSimulateSubscription}
                onResendVerification={resendVerificationEmail}
                onOpenMapa={() => setView('mapa')}
                onOpenPhonics={() => setView('fonico')}
                onOpenCaderno={() => setView('caderno')}
                onOpenDiagnostic={() => setView('diagnostico')}
                onOpenMercadinho={() => setView('mercadinho')}
              />
            )}
          </>
        )}

        {/* STRICT GUARD: Educator Dashboard and Print Studio render ONLY for verified Teacher accounts */}
        {view === 'professor' && isTeacherAccount && (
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
            onSelectStudent={setSelectedStudentId}
            onCreateStudent={handleCreateStudent}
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

        {view === 'impressas' && isTeacherAccount && (
          <PrintableStudio
            student={activeStudent}
            attemptLogs={effectiveLogs}
            readingEntries={effectiveReading}
            surveys={effectiveSurveys}
            fluencyRecords={effectiveFluency}
            initialSheet={printPreset}
          />
        )}
      </main>

      {/* Mobile & Tablet Bottom Navigation with safe-area padding and large touch targets */}
      <nav
        className={`no-print safe-bottom-nav fixed inset-x-0 bottom-0 z-30 border-t px-2 pt-1.5 shadow-lg backdrop-blur-md lg:hidden ${
          isAdultPanelView
            ? 'border-slate-200 bg-white/95'
            : 'border-amber-200 bg-[#FFFBF2]/95'
        }`}
        aria-label="Navegação móvel"
      >
        <div
          className={`mx-auto grid max-w-2xl gap-1 ${
            activeNavItems.length === 3 ? 'grid-cols-3' : 'grid-cols-5'
          }`}
        >
          {activeNavItems.map((item) => {
            const Icon = item.icon;
            const active = view === item.id || (view === 'missao' && item.id === 'mapa');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (isTeacherAccount && item.id === 'mapa') {
                    setAreaMode('estudante');
                  }
                  setView(item.id);
                }}
                className={`flex min-h-[52px] flex-col items-center justify-center rounded-2xl px-1 py-1.5 text-[11px] font-extrabold transition active:scale-95 ${
                  active
                    ? isTeacherAccount && areaMode === 'educador'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : item.id === 'familia'
                        ? 'bg-slate-800 text-white shadow-xs'
                        : 'bg-amber-500 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-amber-100/60'
                }`}
              >
                <Icon className="mb-0.5 h-5 w-5" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
