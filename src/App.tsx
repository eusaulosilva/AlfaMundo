import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Accessibility,
  AudioLines,
  BookOpen,
  Compass,
  Download,
  ExternalLink,
  GraduationCap,
  Heart,
  LogIn,
  LogOut,
  Printer,
  ShoppingBag,
  Star,
  Volume2,
} from 'lucide-react';
import { FamilySpace } from './components/FamilySpace';
import { LetterMarket } from './components/LetterMarket';
import { MissionPlayer } from './components/MissionPlayer';
import { PhonicsBoard } from './components/PhonicsBoard';
import { PrintableStudio, type SheetKind } from './components/PrintableStudio';
import { ReadingNotebook } from './components/ReadingNotebook';
import { TeacherDashboard } from './components/TeacherDashboard';
import { WorldMap } from './components/WorldMap';
import { createDemoStudent, MARKET_ITEMS } from './data/curriculum';
import {
  auth,
  getStandaloneUrl,
  signInWithGoogle,
  signOutUser,
} from './lib/firebase';
import {
  createFluencyRecordInCloud,
  createStudentInCloud,
  deleteFluencyRecordInCloud,
  deleteStudentInCloud,
  deleteVoiceClipInCloud,
  recordAttemptLogInCloud,
  reviewFluencyRecordInCloud,
  saveDiagnosticSurveyInCloud,
  saveReadingEntryInCloud,
  saveVoiceClipInCloud,
  subscribeAttemptLogs,
  subscribeDiagnosticSurveys,
  subscribeFluencyRecords,
  subscribeReadingEntries,
  subscribeStudents,
  subscribeVoiceClips,
  updateStudentInCloud,
} from './lib/firestoreStore';
import {
  getAvailablePortugueseVoices,
  getSelectedVoiceURI,
  setSelectedVoiceURI,
  speakAsTeacher,
  type PortugueseVoiceOption,
} from './lib/speech';
import type {
  AppView,
  AttemptLog,
  BimesterNumber,
  DiagnosticHypothesis,
  DiagnosticSurvey,
  FluencyLevel,
  FluencyRecord,
  InclusiveSettings,
  LiteracyPhase,
  MarketItem,
  ReadingEntry,
  StudentProfile,
  TerritoryId,
  UserAreaMode,
  VoiceClip,
} from './types/alfamundo';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function getTodayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authNotice, setAuthNotice] = useState<{
    message: string;
    showStandaloneLink: boolean;
  } | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [cloudStudents, setCloudStudents] = useState<StudentProfile[]>([]);
  const [attemptLogs, setAttemptLogs] = useState<AttemptLog[]>([]);
  const [readingEntries, setReadingEntries] = useState<ReadingEntry[]>([]);
  const [surveys, setSurveys] = useState<DiagnosticSurvey[]>([]);
  const [fluencyRecords, setFluencyRecords] = useState<FluencyRecord[]>([]);
  const [voiceClips, setVoiceClips] = useState<Record<string, VoiceClip>>({});
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const [demoStudent, setDemoStudent] = useState<StudentProfile>(() => createDemoStudent());
  const [demoLogs, setDemoLogs] = useState<AttemptLog[]>([]);
  const [demoReading] = useState<ReadingEntry[]>([]);
  const [demoSurveys] = useState<DiagnosticSurvey[]>([]);
  const [demoFluency] = useState<FluencyRecord[]>([]);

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

  const todayKey = useMemo(() => getTodayDateKey(), []);

  useEffect(() => {
    const syncVoices = () => setPtVoices(getAvailablePortugueseVoices());
    syncVoices();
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

  useEffect(() => {
    let unsubStudents: (() => void) | null = null;
    let unsubLogs: (() => void) | null = null;
    let unsubReading: (() => void) | null = null;
    let unsubSurveys: (() => void) | null = null;
    let unsubFluency: (() => void) | null = null;
    let unsubVoice: (() => void) | null = null;

    const cleanup = () => {
      unsubStudents?.();
      unsubLogs?.();
      unsubReading?.();
      unsubSurveys?.();
      unsubFluency?.();
      unsubVoice?.();
      unsubStudents = null;
      unsubLogs = null;
      unsubReading = null;
      unsubSurveys = null;
      unsubFluency = null;
      unsubVoice = null;
    };

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      cleanup();
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setCloudStudents([]);
        setAttemptLogs([]);
        setReadingEntries([]);
        setSurveys([]);
        setFluencyRecords([]);
        setVoiceClips({});
        setSelectedStudentId(null);
        return;
      }

      setAuthNotice(null);
      unsubStudents = subscribeStudents(nextUser.uid, (list) => {
        setCloudStudents(list);
        setSelectedStudentId((prev) => {
          if (prev && list.some((s) => s.id === prev)) return prev;
          return list[0]?.id ?? null;
        });
      });
      unsubLogs = subscribeAttemptLogs(nextUser.uid, setAttemptLogs);
      unsubReading = subscribeReadingEntries(nextUser.uid, setReadingEntries);
      unsubSurveys = subscribeDiagnosticSurveys(nextUser.uid, setSurveys);
      unsubFluency = subscribeFluencyRecords(nextUser.uid, setFluencyRecords);
      unsubVoice = subscribeVoiceClips(nextUser.uid, setVoiceClips);
    });

    return () => {
      cleanup();
      unsubAuth();
    };
  }, []);

  const activeStudent: StudentProfile = useMemo(() => {
    if (user && cloudStudents.length > 0) {
      return cloudStudents.find((s) => s.id === selectedStudentId) || cloudStudents[0];
    }
    return demoStudent;
  }, [user, cloudStudents, selectedStudentId, demoStudent]);

  const effectiveLogs = user ? attemptLogs : demoLogs;
  const effectiveReading = user ? readingEntries : demoReading;
  const effectiveSurveys = user ? surveys : demoSurveys;
  const effectiveFluency = user ? fluencyRecords : demoFluency;

  const todayReadingEntry = useMemo(
    () =>
      effectiveReading.find(
        (e) => e.studentId === activeStudent.id && e.dateKey === todayKey
      ),
    [effectiveReading, activeStudent.id, todayKey]
  );

  const switchAreaMode = (nextMode: UserAreaMode) => {
    setAreaMode(nextMode);
    if (nextMode === 'educador') {
      if (view !== 'professor' && view !== 'impressas') {
        setView('professor');
      }
    } else if (view === 'professor' || view === 'impressas') {
      setView('mapa');
    }
  };

  const ensureSignedInAndStudent = async (): Promise<{ uid: string; studentId: string } | null> => {
    let currentUser = auth.currentUser;
    if (!currentUser) {
      const res = await signInWithGoogle();
      if (!res.user) {
        if (res.errorMessage) {
          setAuthNotice({
            message: res.errorMessage,
            showStandaloneLink: res.needsStandaloneBrowser,
          });
        }
        return null;
      }
      currentUser = res.user;
    }

    if (cloudStudents.length > 0) {
      const target =
        cloudStudents.find((s) => s.id === selectedStudentId) || cloudStudents[0];
      return { uid: currentUser.uid, studentId: target.id };
    }

    const firstName = currentUser.displayName?.split(' ')[0] || 'Explorador';
    const newId = await createStudentInCloud(currentUser.uid, {
      name: demoStudent.name === 'Explorador(a)' ? firstName : demoStudent.name,
      turma: demoStudent.turma,
      phase: demoStudent.phase,
      seedFrom: demoStudent,
    });
    setSelectedStudentId(newId);
    return { uid: currentUser.uid, studentId: newId };
  };

  const handleSignInClick = async () => {
    setAuthNotice(null);
    const res = await signInWithGoogle();
    if (!res.user && res.errorMessage) {
      setAuthNotice({
        message: res.errorMessage,
        showStandaloneLink: res.needsStandaloneBrowser,
      });
    }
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
        message: 'Missão concluída! Entre com Google para salvar as estrelas e o relatório pedagógico na nuvem.',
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
        recordAttemptLogInCloud(ctx.uid, {
          studentId: ctx.studentId,
          studentName: activeStudent.name,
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
      await saveReadingEntryInCloud(ctx.uid, {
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
      throw new Error('Entre com Google para enviar sua leitura gravada à Professora Kátia.');
    }
    await createFluencyRecordInCloud(ctx.uid, {
      studentId: ctx.studentId,
      studentName: activeStudent.name,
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
    }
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
      await saveDiagnosticSurveyInCloud(ctx.uid, {
        ...input,
        studentId: ctx.studentId,
      });
      // Sync simplified phase on student profile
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
    phase: LiteracyPhase;
  }) => {
    let currentUser = auth.currentUser;
    if (!currentUser) {
      const res = await signInWithGoogle();
      if (!res.user) {
        if (res.errorMessage) {
          setAuthNotice({
            message: res.errorMessage,
            showStandaloneLink: res.needsStandaloneBrowser,
          });
        }
        return;
      }
      currentUser = res.user;
    }

    try {
      const newId = await createStudentInCloud(currentUser.uid, input);
      setSelectedStudentId(newId);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao cadastrar aluno.');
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

  const handleDeleteStudent = async (studentId: string) => {
    try {
      await deleteStudentInCloud(studentId);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao remover aluno.');
    }
  };

  const handleSaveVoiceClip = async (input: {
    promptKey: string;
    label: string;
    mimeType: string;
    audioDataUrl: string;
    recordedBy: string;
  }) => {
    const ctx = await ensureSignedInAndStudent();
    if (!ctx) return;
    await saveVoiceClipInCloud(ctx.uid, input);
  };

  const handleDeleteVoiceClip = async (clipId: string) => {
    try {
      await deleteVoiceClipInCloud(clipId);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao remover áudio.');
    }
  };

  const avatar = MARKET_ITEMS.find((i) => i.id === activeStudent.avatarId) || MARKET_ITEMS[0];

  const rootClasses = [
    'min-h-screen pb-24 md:pb-10',
    activeStudent.inclusiveSettings.uppercaseOnly ? 'inclusive-uppercase' : '',
    activeStudent.inclusiveSettings.highContrast ? 'inclusive-contrast' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const studentNavItems: { id: AppView; label: string; icon: typeof Compass }[] = [
    { id: 'mapa', label: 'Mapa', icon: Compass },
    { id: 'fonico', label: 'Fônico', icon: AudioLines },
    { id: 'caderno', label: 'Caderno', icon: BookOpen },
    { id: 'mercadinho', label: 'Loja', icon: ShoppingBag },
    { id: 'familia', label: 'Família', icon: Heart },
  ];

  const educatorNavItems: { id: AppView; label: string; icon: typeof Compass }[] = [
    { id: 'professor', label: 'Painel Docente', icon: GraduationCap },
    { id: 'impressas', label: 'Boletim & Fichas A4', icon: Printer },
    { id: 'mapa', label: 'Ver Trilha', icon: Compass },
  ];

  const activeNavItems = areaMode === 'estudante' ? studentNavItems : educatorNavItems;

  return (
    <div className={rootClasses}>
      {/* Top Header */}
      <header className="no-print sticky top-0 z-30 border-b border-amber-200/80 bg-[#FFFBF2]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-4 py-2.5">
          {/* Brand + Role Mode Switcher */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setAreaMode('estudante');
                setView('mapa');
              }}
              className="flex items-center gap-2 text-left"
            >
              <img src="/icon.svg" alt="AlfaMundo" className="h-9 w-9 rounded-xl shadow-xs" />
              <div>
                <h1 className="font-display text-lg font-bold leading-tight text-slate-900">
                  AlfaMundo
                </h1>
                <p className="hidden text-[10px] font-bold text-amber-800 sm:block">
                  1º Ano • Profª Kátia Valeria Rocha
                </p>
              </div>
            </button>

            {/* Clear Student/Parents vs Educator Area Switcher */}
            <div className="inline-flex rounded-2xl border border-amber-200 bg-white p-0.5 shadow-2xs">
              <button
                type="button"
                onClick={() => switchAreaMode('estudante')}
                className={`rounded-xl px-2.5 py-1 text-[11px] font-extrabold transition ${
                  areaMode === 'estudante'
                    ? 'bg-amber-500 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🎒 Estudante & Pais
              </button>
              <button
                type="button"
                onClick={() => switchAreaMode('educador')}
                className={`rounded-xl px-2.5 py-1 text-[11px] font-extrabold transition ${
                  areaMode === 'educador'
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                👩‍🏫 Educador
              </button>
            </div>
          </div>

          {/* Desktop Navigation scoped to Active Area Mode */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegação principal">
            {activeNavItems.map((item) => {
              const Icon = item.icon;
              const active = view === item.id || (view === 'missao' && item.id === 'mapa');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition ${
                    active
                      ? areaMode === 'educador'
                        ? 'bg-slate-900 text-white shadow-xs'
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
                className="hidden rounded-xl border border-amber-300 bg-white px-2.5 py-1.5 text-xs font-extrabold text-slate-800 sm:block"
              >
                {cloudStudents.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name}
                  </option>
                ))}
              </select>
            )}

            <div className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-950">
              <span>{avatar.emoji}</span>
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-600" />
              <span>{activeStudent.stars}</span>
            </div>

            <button
              type="button"
              onClick={() => setShowInclusiveBar((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-extrabold transition ${
                showInclusiveBar
                  ? 'border-sky-500 bg-sky-500 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
              title="Recursos de Alfabetização Inclusiva"
            >
              <Accessibility className="h-4 w-4" />
              <span className="hidden xl:inline">Voz & Inclusão</span>
            </button>

            {authReady &&
              (user ? (
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
                  title={`Conectado como ${user.email || user.displayName}`}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sair</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleSignInClick()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-extrabold text-white shadow-xs hover:bg-slate-800"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Entrar com Google</span>
                  <span className="sm:hidden">Entrar</span>
                </button>
              ))}
          </div>
        </div>

        {/* Inclusive Accessibility & Fluid Voice Toolbar */}
        {showInclusiveBar && (
          <div className="border-t border-sky-200 bg-sky-50 px-4 py-2.5">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2.5 text-xs font-extrabold text-sky-950">
              <span className="inline-flex items-center gap-1.5 text-sky-800">
                <Accessibility className="h-4 w-4" />
                Voz & Inclusão:
              </span>
              <button
                type="button"
                onClick={() =>
                  void handleUpdateInclusive({
                    uppercaseOnly: !activeStudent.inclusiveSettings.uppercaseOnly,
                  })
                }
                className={`rounded-xl px-3 py-1.5 transition ${
                  activeStudent.inclusiveSettings.uppercaseOnly
                    ? 'bg-sky-600 text-white'
                    : 'border border-sky-300 bg-white text-sky-900'
                }`}
              >
                AA Caixa Alta
              </button>
              <button
                type="button"
                onClick={() =>
                  void handleUpdateInclusive({
                    slowSpeech: !activeStudent.inclusiveSettings.slowSpeech,
                  })
                }
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 transition ${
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
                className={`rounded-xl px-3 py-1.5 transition ${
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
                className={`rounded-xl px-3 py-1.5 transition ${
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
                    className="max-w-52 rounded-xl border border-sky-300 bg-white px-2.5 py-1.5 text-xs font-bold text-sky-950"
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
                    className="rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-amber-600"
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
      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6">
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-1.5 font-extrabold text-white hover:bg-amber-600"
            >
              <Download className="h-3.5 w-3.5" />
              Instalar App
            </button>
          </div>
        )}

        {authNotice && (
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-950">
            <span>{authNotice.message}</span>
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
                    onClick={() => void handleSignInClick()}
                    className="rounded-xl bg-slate-900 px-3.5 py-1.5 font-extrabold text-white"
                  >
                    Entrar com Google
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
            className="no-print flex items-center justify-between gap-3 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-900"
          >
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="rounded-lg px-2 py-1 hover:bg-rose-100"
            >
              Fechar
            </button>
          </div>
        )}

        {view === 'mapa' && (
          <WorldMap
            student={activeStudent}
            voiceClips={voiceClips}
            selectedBimester={selectedBimester}
            onSelectBimester={setSelectedBimester}
            onStartMission={(territory) => {
              setActiveTerritory(territory);
              setView('missao');
            }}
            onOpenPhonics={() => setView('fonico')}
            onOpenCaderno={() => setView('caderno')}
            onOpenMercadinho={() => setView('mercadinho')}
          />
        )}

        {view === 'fonico' && (
          <PhonicsBoard
            student={activeStudent}
            voiceClips={voiceClips}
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
            onToggleWord={handleToggleReadingWord}
            onSaveFluencyRecording={handleSaveFluencyRecording}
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
            attemptLogs={effectiveLogs}
            readingEntries={effectiveReading}
            surveys={effectiveSurveys}
            fluencyRecords={effectiveFluency}
            onOpenMapa={() => setView('mapa')}
            onOpenPhonics={() => setView('fonico')}
            onOpenCaderno={() => setView('caderno')}
            onOpenMercadinho={() => setView('mercadinho')}
          />
        )}

        {view === 'professor' && (
          <TeacherDashboard
            isSignedIn={Boolean(user)}
            teacherName={user?.displayName || 'Professora Kátia Valeria Rocha'}
            students={cloudStudents}
            activeStudent={activeStudent}
            attemptLogs={effectiveLogs}
            readingEntries={effectiveReading}
            surveys={effectiveSurveys}
            fluencyRecords={effectiveFluency}
            voiceClips={voiceClips}
            onSelectStudent={setSelectedStudentId}
            onCreateStudent={handleCreateStudent}
            onUpdatePhase={handleUpdatePhase}
            onDeleteStudent={handleDeleteStudent}
            onSaveSurvey={handleSaveSurvey}
            onReviewFluency={handleReviewFluency}
            onDeleteFluency={handleDeleteFluency}
            onSaveVoiceClip={handleSaveVoiceClip}
            onDeleteVoiceClip={handleDeleteVoiceClip}
            onOpenPrintables={(preset) => {
              setPrintPreset(preset || 'boletim');
              setAreaMode('educador');
              setView('impressas');
            }}
            onRequireSignIn={handleSignInClick}
          />
        )}

        {view === 'impressas' && (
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

      {/* Mobile Bottom Navigation */}
      <nav
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-amber-200 bg-white/95 px-2 py-1.5 shadow-lg backdrop-blur-md lg:hidden"
        aria-label="Navegação móvel"
      >
        <div
          className={`grid gap-1 ${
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
                onClick={() => setView(item.id)}
                className={`flex flex-col items-center justify-center rounded-xl py-1.5 text-[10px] font-extrabold ${
                  active
                    ? areaMode === 'educador'
                      ? 'bg-slate-900 text-white'
                      : 'bg-amber-100 text-amber-900'
                    : 'text-slate-500'
                }`}
              >
                <Icon className="mb-0.5 h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
