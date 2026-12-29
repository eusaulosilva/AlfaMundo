import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import type { TeacherReleaseSettingsDoc } from "../data/activityCatalog";
import { BNCC_SKILLS_1ANO_SEED } from "../data/bnccCatalog";
import { READING_BANKS_SEED } from "../data/readingBanksSeed";
import { auth } from "../lib/firebase";
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  completeChildOnboardingInCloud,
  createStudentInCloud,
  deleteStudentInCloud,
  ensureSystemSeedsInCloud,
  ensureUserAccountProfile,
  findExistingFamilyStudentsByEmail,
  linkStudentAccountToTeacher,
  normalizeEmail,
  subscribeAttemptLogs,
  subscribeAuthorizedTeachers,
  subscribeBnccSkills,
  subscribeDiagnosticSessions,
  subscribeDiagnosticSurveys,
  subscribeFamilyPreEnrollments,
  subscribeFamilyStudents,
  subscribeFluencyRecords,
  subscribeFluencyTimedTests,
  subscribeMissionAttempts,
  subscribeParentEnrollmentRequests,
  subscribePedagogicalInterventions,
  subscribePedagogicalPlans,
  subscribePlanAttachments,
  subscribeReadingBanks,
  subscribeReadingEntries,
  subscribeRecompositionAssignments,
  subscribeSharedParentAttachments,
  subscribeSharedParentPlans,
  subscribeTeacherClassCodes,
  subscribeTeacherEnrollmentRequests,
  subscribeTeacherPreEnrollments,
  subscribeTeacherReleaseSettings,
  subscribeTeacherStudents,
  subscribeVoiceClips,
} from "../lib/firestoreStore";
import { loadOfflineSnapshot, saveOfflineSnapshot } from "../lib/offlineCache";
import {
  checkNeuralTtsStatus,
  getAvailablePortugueseVoices,
  type NeuralTtsStatus,
  type PortugueseVoiceOption,
} from "../lib/speech";
import { findMatchingClassroomStudent } from "../lib/studentDedupe";
import type {
  AccountRole,
  AppView,
  AttemptLog,
  AuthorizedTeacher,
  BnccSkill,
  ClassCode,
  DiagnosticSession,
  DiagnosticSurvey,
  EnrollmentRequest,
  FluencyRecord,
  FluencyTimedTest,
  MissionAttemptRecord,
  PedagogicalIntervention,
  PedagogicalPlan,
  PreEnrollment,
  RecompositionAssignment,
  PedagogicalPlanAttachment,
  ReadingBank,
  ReadingEntry,
  SchoolShift,
  SharedParentAttachment,
  SharedParentPlan,
  StudentProfile,
  UserAccountProfile,
  UserAreaMode,
  VoiceClip,
} from "../types/alfamundo";

export const LAST_LOGIN_ROLE_KEY = "alfamundo_last_login_role";

function getStoredDesiredRole(): AccountRole {
  try {
    return window.localStorage.getItem(LAST_LOGIN_ROLE_KEY) === "teacher" ? "teacher" : "student";
  } catch {
    return "student";
  }
}

export interface PendingEmailChild {
  childFullName: string;
  turma: string;
  turno: SchoolShift;
}

export interface UseAlfaMundoCloudParams {
  setAreaMode: Dispatch<SetStateAction<UserAreaMode>>;
  setView: Dispatch<SetStateAction<AppView>>;
  setAuthNotice: Dispatch<
    SetStateAction<{ message: string; showStandaloneLink: boolean } | null>
  >;
  setErrorBanner: Dispatch<SetStateAction<string | null>>;
}

export function useAlfaMundoCloud({
  setAreaMode,
  setView,
  setAuthNotice,
  setErrorBanner,
}: UseAlfaMundoCloudParams) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [accountProfile, setAccountProfile] = useState<UserAccountProfile | null>(null);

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
  const [enrollmentRequests, setEnrollmentRequests] = useState<EnrollmentRequest[]>([]);
  const [preEnrollments, setPreEnrollments] = useState<PreEnrollment[]>([]);
  const [missionAttempts, setMissionAttempts] = useState<MissionAttemptRecord[]>([]);
  const [recompositionAssignments, setRecompositionAssignments] = useState<RecompositionAssignment[]>([]);
  const [pedagogicalInterventions, setPedagogicalInterventions] = useState<PedagogicalIntervention[]>([]);
  const [authorizedTeachers, setAuthorizedTeachers] = useState<AuthorizedTeacher[]>([]);
  const [bnccSkills, setBnccSkills] = useState<BnccSkill[]>(BNCC_SKILLS_1ANO_SEED);
  const [readingBanks, setReadingBanks] = useState<ReadingBank[]>(READING_BANKS_SEED);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const pendingEmailChildRef = useRef<PendingEmailChild | null>(null);
  const cleanedHomeIdsRef = useRef<Set<string>>(new Set());

  const [ptVoices, setPtVoices] = useState<PortugueseVoiceOption[]>(() =>
    getAvailablePortugueseVoices()
  );
  const [neuralTtsStatus, setNeuralTtsStatus] = useState<NeuralTtsStatus>({
    checked: false,
    neuralAvailable: false,
    provider: "browser_fallback",
  });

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
        setEnrollmentRequests([]);
        setPreEnrollments([]);
        setMissionAttempts([]);
        setRecompositionAssignments([]);
        setPedagogicalInterventions([]);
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
          (s) =>
            s.ownerId !== user.uid &&
            s.enrollmentStatus === 'approved' &&
            !blockedVoiceTeacherIds.includes(s.ownerId)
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
      const unsubEnrollReqs = subscribeTeacherEnrollmentRequests(user.uid, setEnrollmentRequests);
      const unsubPreEnroll = subscribeTeacherPreEnrollments(user.uid, setPreEnrollments);
      const unsubMissionAttempts = subscribeMissionAttempts('ownerId', user.uid, setMissionAttempts);
      const unsubRecomposition = subscribeRecompositionAssignments(
        { ownerId: user.uid },
        setRecompositionAssignments
      );
      const unsubInterventions = subscribePedagogicalInterventions(
        user.uid,
        setPedagogicalInterventions
      );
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
        unsubEnrollReqs();
        unsubPreEnroll();
        unsubMissionAttempts();
        unsubRecomposition();
        unsubInterventions();
      };
    }
    setPedagogicalPlans([]);
    setPlanAttachments([]);
    setClassCodes([]);
    setPedagogicalInterventions([]);
    const unsubParentEnrollReqs = subscribeParentEnrollmentRequests(
      user.uid,
      setEnrollmentRequests
    );
    const unsubFamilyPreEnroll = subscribeFamilyPreEnrollments(
      userEmail,
      Boolean(user.emailVerified),
      setPreEnrollments
    );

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
      const unsubMissionAttempts = subscribeMissionAttempts(
        'familyEmail',
        userEmail,
        setMissionAttempts
      );
      const unsubRecomposition = subscribeRecompositionAssignments(
        { familyEmail: userEmail },
        setRecompositionAssignments
      );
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
        unsubMissionAttempts();
        unsubRecomposition();
        unsubParentEnrollReqs();
        unsubFamilyPreEnroll();
      };
    }

    // Parent home-only account (Google OR unverified Email/Password) queries strictly by parentUid
    const unsubLogs = subscribeAttemptLogs('parentUid', user.uid, setAttemptLogs);
    const unsubReading = subscribeReadingEntries('parentUid', user.uid, setReadingEntries);
    const unsubFluency = subscribeFluencyRecords('parentUid', user.uid, setFluencyRecords);
    const unsubTimed = subscribeFluencyTimedTests('parentUid', user.uid, setFluencyTimedTests);
    const unsubDiag = subscribeDiagnosticSessions('parentUid', user.uid, setDiagnosticSessions);
    setSurveys([]);
    setMissionAttempts([]);
    setRecompositionAssignments([]);
    return () => {
      unsubLogs();
      unsubReading();
      unsubFluency();
      unsubTimed();
      unsubDiag();
      unsubParentEnrollReqs();
      unsubFamilyPreEnroll();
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
      (s) =>
        s.ownerId !== user.uid &&
        s.enrollmentStatus === 'approved' &&
        !blockedVoiceTeacherIds.includes(s.ownerId)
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

  return {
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
  };
}
