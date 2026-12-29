import {
  Accessibility,
  ArrowLeft,
  AudioLines,
  BookOpen,
  CalendarRange,
  ClipboardCheck,
  Compass,
  Eye,
  GraduationCap,
  Heart,
  Loader2,
  LockOpen,
  LogIn,
  LogOut,
  Printer,
  School,
  ShoppingBag,
  Square,
  Star,
  Timer,
  Volume2,
} from "lucide-react";
import type { User } from "firebase/auth";
import {
  setSelectedVoiceURI,
  speakAsTeacher,
  stopSpeaking,
  type NeuralTtsStatus,
  type PortugueseVoiceOption,
  type SpeechRuntimeState,
} from "../../lib/speech";
import type {
  AppView,
  GradeYear,
  InclusiveSettings,
  MarketItem,
  StudentProfile,
  UserAreaMode,
} from "../../types/alfamundo";
import type { TeacherTabId } from "../TeacherDashboard";

export interface AppHeaderProps {
  authReady: boolean;
  user: User | null;
  isAdultPanelView: boolean;
  isChildSubScreen: boolean;
  isTeacherAccount: boolean;
  areaMode: UserAreaMode;
  view: AppView;
  gradeYear?: GradeYear;
  teacherTab: TeacherTabId;
  familyTab: "resumo" | "acompanhamento";
  currentScreenTitle: string;
  cloudStudents: StudentProfile[];
  activeStudent: StudentProfile;
  allowSelectAllStudents?: boolean;
  allStudentsSelected?: boolean;
  avatar: MarketItem;
  speechState: SpeechRuntimeState;
  showInclusiveBar: boolean;
  neuralTtsStatus: NeuralTtsStatus;
  ptVoices: PortugueseVoiceOption[];
  selectedVoiceUri: string;
  unreadParentNotifCount: number;
  onSelectView: (view: AppView) => void;
  onSwitchAreaMode: (mode: UserAreaMode) => void;
  onOpenTeacherSection: (tab: TeacherTabId) => void;
  onOpenParentView: (tab: "resumo" | "acompanhamento") => void;
  onSelectStudentId: (id: string) => void;
  onSelectAllStudents?: () => void;
  onToggleInclusiveBar: () => void;
  onUpdateInclusive: (patch: Partial<InclusiveSettings>) => Promise<void>;
  onChangeSelectedVoiceUri: (uri: string) => void;
  onRequestSignOut: () => void;
  onOpenLoginPortal: () => void;
}

export function AppHeader({
  authReady,
  user,
  isAdultPanelView,
  isChildSubScreen,
  isTeacherAccount,
  areaMode,
  view,
  gradeYear = 1,
  teacherTab,
  familyTab,
  currentScreenTitle,
  cloudStudents,
  activeStudent,
  allowSelectAllStudents = false,
  allStudentsSelected = false,
  avatar,
  speechState,
  showInclusiveBar,
  neuralTtsStatus,
  ptVoices,
  selectedVoiceUri,
  unreadParentNotifCount,
  onSelectView,
  onSwitchAreaMode,
  onOpenTeacherSection,
  onOpenParentView,
  onSelectStudentId,
  onSelectAllStudents,
  onToggleInclusiveBar,
  onUpdateInclusive,
  onChangeSelectedVoiceUri,
  onRequestSignOut,
  onOpenLoginPortal,
}: AppHeaderProps) {
  const setView = onSelectView;
  const switchAreaMode = onSwitchAreaMode;
  const openTeacherSection = onOpenTeacherSection;
  const openParentView = onOpenParentView;
  const setSelectedStudentId = onSelectStudentId;
  const setAreaMode = (mode: UserAreaMode) => onSwitchAreaMode(mode);
  const requestAdultAction = (_label: string, fn: () => void) => fn();
  const setShowInclusiveBar = (_fn: boolean | ((prev: boolean) => boolean)) => onToggleInclusiveBar();
  const handleUpdateInclusive = onUpdateInclusive;
  const setSelectedVoiceUriState = onChangeSelectedVoiceUri;
  const signOutUser = async () => onRequestSignOut();
  const setPortalNotice = (_v: null) => {};
  const setShowLoginPortal = (open: boolean) => {
    if (open) onOpenLoginPortal();
  };
  void setAreaMode;

  return (
      <header
        className={`no-print sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
          isAdultPanelView
            ? 'border-slate-200 bg-white/95'
            : 'border-amber-200/90 bg-[#FFFBF2]/95'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
          {/* Left: Mobile Back Button (on sub-screens) + Brand / Current Screen Title */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5 lg:shrink-0">
            {(isChildSubScreen || view === 'impressas') && (
              <button
                type="button"
                onClick={() => setView(view === 'impressas' ? 'professor' : 'mapa')}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-white text-slate-700 shadow-2xs active:scale-95 lg:hidden"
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
              className="flex min-w-0 items-center gap-2 text-left lg:shrink-0"
            >
              <img
                src="/icon-192.png?v=3"
                alt="AlfaMundo — Mascote Lumi"
                className="h-10 w-10 shrink-0 rounded-xl object-cover shadow-xs ring-1 ring-lime-400/70"
              />
              <div className="min-w-0">
                <h1 className="truncate font-display text-base font-bold leading-tight text-slate-900 sm:text-lg lg:whitespace-nowrap">
                  <span className="lg:hidden">{currentScreenTitle}</span>
                  <span className="hidden lg:inline">AlfaMundo</span>
                </h1>
                <p className="hidden max-w-[180px] truncate text-[10px] font-bold text-amber-800 sm:block lg:hidden xl:block">
                  {isAdultPanelView
                    ? isTeacherAccount
                      ? 'Painel da Professora • 1º ao 5º Ano'
                      : 'Área dos Pais • Acompanhamento'
                    : `Área da Criança • ${gradeYear}º Ano BNCC`}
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
                    { id: 'mapa', label: gradeYear === 1 ? 'Mapa' : `Trilha ${gradeYear}º`, icon: Compass },
                    { id: 'fonico', label: gradeYear === 1 ? 'Sons' : 'Ortografia', icon: AudioLines },
                    { id: 'caderno', label: 'Caderno', icon: BookOpen },
                    { id: 'fluencia', label: gradeYear === 1 ? '60 PPM' : 'Fluência', icon: Timer },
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
                      className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2 py-2 text-xs font-extrabold transition xl:px-2.5 ${
                        active
                          ? 'bg-amber-500 text-white shadow-xs'
                          : 'text-slate-700 hover:bg-amber-100/70'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {item.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => openParentView('resumo')}
                  className={`relative inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2 py-2 text-xs font-extrabold transition xl:px-2.5 ${
                    view === 'familia' && familyTab === 'resumo'
                      ? 'bg-slate-800 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Heart className="h-4 w-4 shrink-0" />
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
                  className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2 py-2 text-xs font-extrabold transition xl:px-2.5 ${
                    view === 'familia' && familyTab === 'acompanhamento'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-indigo-800 hover:bg-indigo-50'
                  }`}
                >
                  <School className="h-4 w-4 shrink-0" />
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
                value={allowSelectAllStudents && allStudentsSelected ? '__ALL__' : activeStudent.id}
                onChange={(e) => {
                  if (e.target.value === '__ALL__') {
                    onSelectAllStudents?.();
                  } else {
                    setSelectedStudentId(e.target.value);
                  }
                }}
                aria-label="Selecionar estudante"
                className="hidden max-w-44 rounded-xl border border-amber-300 bg-white px-2 py-1.5 text-xs font-extrabold text-slate-800 xl:block"
              >
                {allowSelectAllStudents && (
                  <option value="__ALL__">
                    👥 Todos os alunos ({cloudStudents.length})
                  </option>
                )}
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
  );
}
