import {
  AudioLines,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  PenTool,
  Play,
  Sparkles,
  Star,
  Sun,
  Timer,
  Volume2,
} from 'lucide-react';
import { COURSE_PLAN_1ANO, MARKET_ITEMS, TERRITORIES, TERRITORY_MAP } from '../data/curriculum';
import { ACTIVITY_TYPE_LABELS, getMissionsForGrade } from '../lib/missionEngine';
import {
  formatLiteracyText,
  getLetterStyleClass,
  type LetterStyle,
} from '../lib/literacyFormat';
import { playFriendlyClick, speakAsTeacher } from '../lib/speech';
import type {
  AttemptLog,
  BimesterNumber,
  DiagnosticSession,
  FluencyTimedTest,
  LockedActivityVisibility,
  MissionAttemptRecord,
  MultiYearMission,
  ReadingEntry,
  StudentProfile,
  TerritoryId,
  VoiceClip,
  WeeklyMissionAssignment,
} from '../types/alfamundo';
import { LetterStyleBar } from './LetterStyleBar';
import { WeeklyReadingStreak } from './WeeklyReadingStreak';

interface WorldMapProps {
  student: StudentProfile;
  voiceClips: Record<string, VoiceClip>;
  readingEntries?: ReadingEntry[];
  attemptLogs?: AttemptLog[];
  timedTests?: FluencyTimedTest[];
  diagnosticSessions?: DiagnosticSession[];
  missionAttempts?: MissionAttemptRecord[];
  selectedBimester: BimesterNumber | null;
  letterStyle: LetterStyle;
  showReadingGuides: boolean;
  releaseEnforced?: boolean;
  lockedVisibility?: LockedActivityVisibility;
  isActivityReleased?: (activityKey: string) => boolean;
  weeklyMission?: WeeklyMissionAssignment | null;
  dailyChallengeDone?: boolean;
  onChangeLetterStyle: (style: LetterStyle) => void;
  onToggleReadingGuides: () => void;
  onSelectBimester: (bimester: BimesterNumber | null) => void;
  onStartMission: (territory: TerritoryId) => void;
  onStartMultiYearMission?: (mission: MultiYearMission) => void;
  onOpenPhonics: () => void;
  onOpenTracing?: () => void;
  onOpenDailyChallenge?: () => void;
  onOpenCaderno: () => void;
  onOpenTimedFluency: () => void;
  onOpenDiagnostic: () => void;
  onOpenMercadinho: () => void;
}

export function WorldMap({
  student,
  voiceClips,
  readingEntries = [],
  attemptLogs = [],
  timedTests = [],
  diagnosticSessions = [],
  missionAttempts = [],
  selectedBimester,
  letterStyle,
  showReadingGuides,
  releaseEnforced = false,
  lockedVisibility = 'locked_visible',
  isActivityReleased,
  weeklyMission,
  dailyChallengeDone = false,
  onChangeLetterStyle,
  onToggleReadingGuides,
  onSelectBimester,
  onStartMission,
  onStartMultiYearMission,
  onOpenPhonics,
  onOpenTracing,
  onOpenDailyChallenge,
  onOpenCaderno,
  onOpenTimedFluency,
  onOpenDiagnostic,
  onOpenMercadinho,
}: WorldMapProps) {
  const checkReleased = (key: string) =>
    !releaseEnforced || !isActivityReleased ? true : isActivityReleased(key);

  const hasAnyNotebookReleased = [1, 2, 3, 4].some((b) => checkReleased(`notebook:${b}`));
  const hasAnyFluencyReleased = [1, 2, 3, 4].some((b) => checkReleased(`fluency:${b}`));
  const hasAnyDiagnosticReleased = [1, 2, 3, 4].some((b) => checkReleased(`diagnostic:${b}`));
  const firstOpenTerritory = TERRITORIES.find((t) => checkReleased(`territory:${t.id}`));

  const avatar = MARKET_ITEMS.find((item) => item.id === student.avatarId) || MARKET_ITEMS[0];
  const levelLabel =
    student.difficultyLevel === 1
      ? 'Nível 1 • Descoberta'
      : student.difficultyLevel === 2
        ? 'Nível 2 • Construção'
        : 'Nível 3 • Leitor Fluente';

  const activeBimesterMeta = selectedBimester
    ? COURSE_PLAN_1ANO.find((b) => b.bimester === selectedBimester)
    : null;

  const baseTerritories = selectedBimester
    ? TERRITORIES.filter((t) => t.bimesters.includes(selectedBimester))
    : TERRITORIES;

  const visibleTerritories =
    releaseEnforced && lockedVisibility === 'hidden'
      ? baseTerritories.filter((t) => checkReleased(`territory:${t.id}`))
      : baseTerritories;

  const badgeProgressPct = Math.min(
    100,
    Math.round((student.badges.length / Math.max(1, TERRITORIES.length)) * 100)
  );
  const letterClass = getLetterStyleClass(letterStyle);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Playful Storybook Hero Banner (Child-first visual hierarchy, mobile/tablet/desktop responsive) */}
      <section className="relative overflow-hidden rounded-[2rem] border-2 border-amber-300 bg-gradient-to-br from-amber-100 via-orange-50 to-sky-50 p-4 shadow-sm sm:p-6 lg:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-8 -right-8 h-32 w-32 rounded-full bg-amber-200/40 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -left-8 h-36 w-36 rounded-full bg-sky-200/40 blur-2xl"
        />

        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            <div className="inline-flex flex-wrap items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-extrabold text-amber-800 shadow-2xs sm:text-xs">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              <span>Aventura do 1º Ano • BNCC & Método Fônico</span>
            </div>

            <h2
              className={`text-2xl font-bold leading-snug text-slate-900 sm:text-3xl lg:text-4xl ${letterClass}`}
            >
              {formatLiteracyText(`Olá, ${student.name}! Vamos brincar de ler?`, letterStyle)}{' '}
              <span aria-hidden="true">{avatar.emoji}</span>
            </h2>

            <p className="max-w-xl text-sm font-bold text-slate-700 sm:text-base">
              Toque em um botão grande abaixo ou escolha uma ilha da trilha para ganhar estrelas!
            </p>

            {/* Oversized touch-friendly buttons for 6-7 year olds */}
            <div className="grid grid-cols-1 gap-2.5 pt-1 sm:flex sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={() => {
                  playFriendlyClick();
                  speakAsTeacher(
                    'Olá, explorador! Que alegria ver você no AlfaMundo! Escolha um território da trilha ou abra o quadro dos sons das letras para começar sua missão de hoje.',
                    {
                      slow: student.inclusiveSettings.slowSpeech,
                      promptKey: 'welcome',
                      voiceClips,
                    }
                  );
                }}
                className="btn-playful inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 px-5 py-3 text-sm font-extrabold text-white hover:bg-amber-600 sm:w-auto sm:text-base"
              >
                <Volume2 className="h-5 w-5 shrink-0" />
                <span>Ouvir a Professora</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playFriendlyClick();
                  if (firstOpenTerritory) {
                    onStartMission(firstOpenTerritory.id);
                  } else {
                    speakAsTeacher(
                      'A professora ainda vai abrir as primeiras missões desta turma. Enquanto isso, você pode brincar no Quadro dos Sons das Letras!',
                      { slow: student.inclusiveSettings.slowSpeech, voiceClips }
                    );
                  }
                }}
                className="btn-playful inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-500 px-5 py-3 text-sm font-extrabold text-white hover:bg-sky-600 sm:w-auto sm:text-base"
              >
                <Play className="h-5 w-5 shrink-0 fill-white" />
                <span>
                  {firstOpenTerritory ? `Começar Missão ${firstOpenTerritory.emoji}` : 'Aguardando Liberação 🔒'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playFriendlyClick();
                  onOpenPhonics();
                }}
                className="btn-playful inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-teal-400 bg-white px-5 py-3 text-sm font-extrabold text-teal-900 hover:bg-teal-50 sm:w-auto sm:text-base"
              >
                <AudioLines className="h-5 w-5 shrink-0 text-teal-600" />
                <span>Sons das Letras</span>
              </button>
            </div>
          </div>

          {/* Illustrated Explorer Progress Card */}
          <div className="flex shrink-0 flex-row items-center gap-4 rounded-3xl border-2 border-amber-200 bg-white/95 p-4 shadow-xs md:w-60 md:flex-col md:items-stretch">
            <div className="flex items-center gap-3 md:justify-between">
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-lime-50 via-amber-50 to-pink-50 p-1 shadow-inner animate-float-slow">
                <img
                  src="/mascote-lumi.png"
                  alt="Lumi, mascote do AlfaMundo"
                  className="h-full w-full object-contain drop-shadow-xs"
                />
                {avatar.id !== 'avatar_coruja' && (
                  <span
                    className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-amber-100 text-base shadow-xs"
                    title={avatar.name}
                  >
                    {avatar.emoji}
                  </span>
                )}
              </div>
              <div className="space-y-1 md:text-right">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-950">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  <span>{student.stars} estrelas</span>
                </div>
                <p className="text-xs font-extrabold text-slate-700">{levelLabel}</p>
              </div>
            </div>

            {/* Illustrated progress bar */}
            <div className="flex-1 space-y-1.5 md:w-full">
              <div className="flex items-center justify-between text-[11px] font-extrabold">
                <span className="text-emerald-800">🏆 Medalhas</span>
                <span className="text-slate-700">
                  {student.badges.length} / {TERRITORIES.length}
                </span>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full bg-amber-100 p-0.5 shadow-inner">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-sky-500 transition-all duration-500"
                  style={{ width: `${Math.max(10, badgeProgressPct)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Teacher's Weekly Homework Highlight ("Missão da Professora para esta Semana") */}
      {weeklyMission?.active && (() => {
        const targetMeta = TERRITORY_MAP[weeklyMission.territory];
        const targetReleased = checkReleased(`territory:${weeklyMission.territory}`);
        return (
          <section className="rounded-[2rem] border-2 border-amber-400 bg-gradient-to-r from-amber-100 via-yellow-50 to-orange-50 p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-2xl text-white shadow-xs">
                  {targetMeta?.emoji || '🌟'}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
                      🌟 Missão da Professora
                    </span>
                    {weeklyMission.dueDate && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900">
                        <Calendar className="h-3 w-3" /> Até {weeklyMission.dueDate.split('-').reverse().join('/')}
                      </span>
                    )}
                  </div>
                  <h3 className={`mt-1 text-lg font-bold text-slate-900 ${letterClass}`}>
                    {formatLiteracyText(weeklyMission.title, letterStyle)}
                  </h3>
                  {weeklyMission.note && (
                    <p className="mt-0.5 text-xs font-bold text-slate-700">{weeklyMission.note}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                disabled={!targetReleased}
                onClick={() => {
                  playFriendlyClick();
                  onStartMission(weeklyMission.territory);
                }}
                className="btn-playful inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-amber-500 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-amber-600 disabled:opacity-50"
              >
                <Play className="h-4 w-4 fill-white" />
                <span>{targetReleased ? `Fazer em ${targetMeta?.title || 'Missão'}` : 'Aguardando liberação'}</span>
              </button>
            </div>
          </section>
        );
      })()}

      {/* Gentle Weekly Reading Routine + Lumi Daily 3-Minute Challenge */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[1.35fr_0.9fr]">
        <WeeklyReadingStreak
          compact
          studentId={student.id}
          studentName={student.name}
          readingEntries={readingEntries}
          attemptLogs={attemptLogs}
          timedTests={timedTests}
          diagnosticSessions={diagnosticSessions}
        />

        {onOpenDailyChallenge && (
          <div className="flex flex-col justify-between rounded-3xl border-2 border-orange-300 bg-gradient-to-br from-orange-50 via-amber-50 to-white p-4 shadow-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-2xl">
                  ☀️
                </span>
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wide text-orange-700">
                    Rotina de 3 minutos
                  </p>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Desafio Diário da Lumi
                  </h3>
                </div>
              </div>
              {dailyChallengeDone ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-extrabold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Feito hoje!
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-extrabold text-amber-900">
                  <Sun className="h-3 w-3" /> +3 ⭐
                </span>
              )}
            </div>
            <p className="mt-2 text-xs font-bold text-slate-600">
              {dailyChallengeDone
                ? 'Parabéns! Você já concluiu o desafio de hoje. Pode jogar de novo para treinar!'
                : '3 perguntinhas rápidas de letras, sílabas e palavras com a Lumi!'}
            </p>
            <button
              type="button"
              onClick={() => {
                playFriendlyClick();
                onOpenDailyChallenge();
              }}
              className="btn-playful mt-3 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 px-4 py-2 text-xs font-extrabold text-white hover:bg-orange-600"
            >
              <Sparkles className="h-4 w-4" />
              <span>{dailyChallengeDone ? 'Treinar de Novo' : 'Começar Desafio de Hoje'}</span>
            </button>
          </div>
        )}
      </div>

      {/* BNCC EF01LP11 Letter Style Switcher & EF01LP01 Reading Guide Bar */}
      <LetterStyleBar
        letterStyle={letterStyle}
        onChangeLetterStyle={onChangeLetterStyle}
        showReadingGuides={showReadingGuides}
        onToggleReadingGuides={onToggleReadingGuides}
      />

      {/* Quick Playful Shortcuts: Quadro Fônico, Traçado A–Z, Caderno, Fluência 60 PPM, Ditado Diagnóstico & Mercadinho/Álbum */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <button
          type="button"
          onClick={() => {
            playFriendlyClick();
            onOpenPhonics();
          }}
          className="btn-playful group flex items-center justify-between rounded-3xl border-2 border-teal-300 bg-gradient-to-br from-teal-50 to-white p-4 text-left hover:border-teal-400"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-100 text-2xl shadow-inner">
              🗣️
            </div>
            <div>
              <h3 className={`text-sm font-bold text-slate-900 sm:text-base ${letterClass}`}>
                {formatLiteracyText('Quadro Fônico', letterStyle)}
              </h3>
              <p className="text-xs font-bold text-teal-800">Sons e boquinhas</p>
            </div>
          </div>
          <AudioLines className="h-5 w-5 shrink-0 text-teal-600 transition group-hover:translate-x-0.5" />
        </button>

        {onOpenTracing && (
          <button
            type="button"
            onClick={() => {
              playFriendlyClick();
              onOpenTracing();
            }}
            className="btn-playful group flex items-center justify-between rounded-3xl border-2 border-fuchsia-300 bg-gradient-to-br from-fuchsia-50 to-white p-4 text-left hover:border-fuchsia-400"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-fuchsia-100 text-2xl shadow-inner">
                ✍️
              </div>
              <div>
                <h3 className={`text-sm font-bold text-slate-900 sm:text-base ${letterClass}`}>
                  {formatLiteracyText('Traçado A–Z', letterStyle)}
                </h3>
                <p className="text-xs font-bold text-fuchsia-800">Bastão & Cursiva</p>
              </div>
            </div>
            <PenTool className="h-5 w-5 shrink-0 text-fuchsia-600 transition group-hover:translate-x-0.5" />
          </button>
        )}

        {(!releaseEnforced || hasAnyNotebookReleased || lockedVisibility === 'locked_visible') && (
          <button
            type="button"
            onClick={() => {
              playFriendlyClick();
              if (hasAnyNotebookReleased) {
                onOpenCaderno();
              } else {
                speakAsTeacher('A professora ainda vai abrir o caderno de leitura desta turma!', {
                  slow: student.inclusiveSettings.slowSpeech,
                  voiceClips,
                });
              }
            }}
            className={`btn-playful group flex items-center justify-between rounded-3xl border-2 p-4 text-left ${
              hasAnyNotebookReleased
                ? 'border-emerald-300 bg-gradient-to-br from-emerald-50 to-white hover:border-emerald-400'
                : 'border-dashed border-slate-300 bg-slate-100/80 opacity-85'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-2xl shadow-inner">
                {hasAnyNotebookReleased ? '📓' : '🔒'}
              </div>
              <div>
                <h3 className={`text-sm font-bold text-slate-900 sm:text-base ${letterClass}`}>
                  {formatLiteracyText('Caderno', letterStyle)}
                </h3>
                <p className="text-xs font-bold text-emerald-800">
                  {hasAnyNotebookReleased ? '10 palavras + áudio' : 'A PROFESSORA VAI ABRIR!'}
                </p>
              </div>
            </div>
            {hasAnyNotebookReleased ? (
              <BookOpen className="h-5 w-5 shrink-0 text-emerald-600 transition group-hover:translate-x-0.5" />
            ) : (
              <Lock className="h-5 w-5 shrink-0 text-slate-400" />
            )}
          </button>
        )}

        {(!releaseEnforced || hasAnyFluencyReleased || lockedVisibility === 'locked_visible') && (
          <button
            type="button"
            onClick={() => {
              playFriendlyClick();
              if (hasAnyFluencyReleased) {
                onOpenTimedFluency();
              } else {
                speakAsTeacher('A professora ainda vai abrir o desafio de fluência de um minuto!', {
                  slow: student.inclusiveSettings.slowSpeech,
                  voiceClips,
                });
              }
            }}
            className={`btn-playful group flex items-center justify-between rounded-3xl border-2 p-4 text-left ${
              hasAnyFluencyReleased
                ? 'border-sky-300 bg-gradient-to-br from-sky-50 to-white hover:border-sky-400'
                : 'border-dashed border-slate-300 bg-slate-100/80 opacity-85'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-2xl shadow-inner">
                {hasAnyFluencyReleased ? '⏱️' : '🔒'}
              </div>
              <div>
                <h3 className={`text-sm font-bold text-slate-900 sm:text-base ${letterClass}`}>
                  {formatLiteracyText('Fluência 60 PPM', letterStyle)}
                </h3>
                <p className="text-xs font-bold text-sky-800">
                  {hasAnyFluencyReleased ? 'Desafio de 1 minuto' : 'A PROFESSORA VAI ABRIR!'}
                </p>
              </div>
            </div>
            {hasAnyFluencyReleased ? (
              <Timer className="h-5 w-5 shrink-0 text-sky-600 transition group-hover:translate-x-0.5" />
            ) : (
              <Lock className="h-5 w-5 shrink-0 text-slate-400" />
            )}
          </button>
        )}

        {(!releaseEnforced || hasAnyDiagnosticReleased || lockedVisibility === 'locked_visible') && (
          <button
            type="button"
            onClick={() => {
              playFriendlyClick();
              if (hasAnyDiagnosticReleased) {
                onOpenDiagnostic();
              } else {
                speakAsTeacher('A professora ainda vai abrir o ditado mágico desta turma!', {
                  slow: student.inclusiveSettings.slowSpeech,
                  voiceClips,
                });
              }
            }}
            className={`btn-playful group flex items-center justify-between rounded-3xl border-2 p-4 text-left ${
              hasAnyDiagnosticReleased
                ? 'border-indigo-300 bg-gradient-to-br from-indigo-50 to-white hover:border-indigo-400'
                : 'border-dashed border-slate-300 bg-slate-100/80 opacity-85'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-2xl shadow-inner">
                {hasAnyDiagnosticReleased ? '✏️' : '🔒'}
              </div>
              <div>
                <h3 className={`text-sm font-bold text-slate-900 sm:text-base ${letterClass}`}>
                  {formatLiteracyText('Ditado Mágico', letterStyle)}
                </h3>
                <p className="text-xs font-bold text-indigo-800">
                  {hasAnyDiagnosticReleased ? 'Sondagem BNCC' : 'A PROFESSORA VAI ABRIR!'}
                </p>
              </div>
            </div>
            {hasAnyDiagnosticReleased ? (
              <ClipboardCheck className="h-5 w-5 shrink-0 text-indigo-600 transition group-hover:translate-x-0.5" />
            ) : (
              <Lock className="h-5 w-5 shrink-0 text-slate-400" />
            )}
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            playFriendlyClick();
            onOpenMercadinho();
          }}
          className="btn-playful group flex items-center justify-between rounded-3xl border-2 border-violet-300 bg-gradient-to-br from-violet-50 to-white p-4 text-left hover:border-violet-400"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-2xl shadow-inner">
              🛍️
            </div>
            <div>
              <h3 className={`text-sm font-bold text-slate-900 sm:text-base ${letterClass}`}>
                {formatLiteracyText('Mercadinho', letterStyle)}
              </h3>
              <p className="text-xs font-bold text-violet-800">
                Álbum & {student.stars} ⭐
              </p>
            </div>
          </div>
          <Award className="h-5 w-5 shrink-0 text-violet-600 transition group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* Illustrated 6-Territory Learning Path */}
      <section className="map-canvas rounded-[2rem] border-2 border-amber-200 bg-white/85 p-4 shadow-sm sm:p-6 lg:p-7">
        <div className="mb-4 space-y-1">
          <h3 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
            🗺️ Trilha Mágica do 1º Ano
          </h3>
          <p className="text-xs font-bold text-slate-600 sm:text-sm">
            Escolha um bimestre ou toque em qualquer ilha liberada para jogar sem pressa!
          </p>
        </div>

        {/* Responsive Bimester Filter Pills */}
        <div className="mb-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              playFriendlyClick();
              onSelectBimester(null);
            }}
            className={`min-h-[40px] rounded-2xl px-3.5 py-2 text-xs font-extrabold transition active:scale-95 ${
              selectedBimester === null
                ? 'bg-slate-900 text-white shadow-xs'
                : 'border-2 border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Todos (6 ilhas)
          </button>
          {COURSE_PLAN_1ANO.map((b) => (
            <button
              key={b.bimester}
              type="button"
              onClick={() => {
                playFriendlyClick();
                onSelectBimester(b.bimester);
              }}
              className={`min-h-[40px] rounded-2xl px-3.5 py-2 text-xs font-extrabold transition active:scale-95 ${
                selectedBimester === b.bimester
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'border-2 border-amber-200 bg-white text-amber-950 hover:bg-amber-50'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        {activeBimesterMeta && (
          <div className="mb-5 rounded-2xl border-2 border-amber-200 bg-amber-50/90 p-3.5 text-xs sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-sm font-bold text-amber-950">
                {activeBimesterMeta.label} ({activeBimesterMeta.cncaCycle}) —{' '}
                {activeBimesterMeta.title}
              </p>
              <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-sky-800 shadow-2xs">
                {activeBimesterMeta.saebDescriptors.join(' • ')}
              </span>
            </div>
            <p className="mt-1 font-bold text-slate-700">
              Foco: <span className="font-semibold text-slate-600">{activeBimesterMeta.phonicSequence}</span>
            </p>
          </div>
        )}

        {visibleTerritories.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-amber-300 bg-amber-50/70 p-8 text-center">
            <p className="text-4xl">🧰🔒</p>
            <p className="mt-2 font-display text-lg font-bold uppercase text-amber-950">
              A PROFESSORA AINDA VAI ABRIR AS FASES DESTE BIMESTRE!
            </p>
            <p className="mt-1 text-xs font-bold text-slate-600">
              Enquanto isso, pratique os sons das letras no Quadro Fônico ou visite o Mercadinho!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleTerritories.map((territory) => {
              const isReleased = checkReleased(`territory:${territory.id}`);
              const earned = student.worldStars[territory.id] || 0;
              const hasBadge = student.badges.includes(territory.id);
              const starsDisplay = Math.min(3, Math.ceil(earned / 2));

              return (
                <div
                  key={territory.id}
                  className={`relative flex flex-col justify-between rounded-3xl border-2 p-5 shadow-xs transition ${
                    isReleased
                      ? `${territory.accentBorder} bg-white hover:-translate-y-1 hover:shadow-md`
                      : 'border-dashed border-slate-300 bg-slate-100/90'
                  }`}
                >
                  <div>
                    <div className="mb-3 flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl shadow-sm ${
                            isReleased ? `${territory.accentBg} text-white` : 'bg-slate-300 text-slate-600'
                          }`}
                          aria-hidden="true"
                        >
                          {isReleased ? territory.emoji : '🧰'}
                        </span>
                        <div>
                          <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-900">
                            Fase {territory.order}
                          </span>
                          <h4 className={`mt-0.5 text-lg font-bold text-slate-900 ${letterClass}`}>
                            {formatLiteracyText(territory.title, letterStyle)}
                          </h4>
                        </div>
                      </div>
                      {!isReleased ? (
                        <span
                          title="Fase aguardando liberação da professora"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800 shadow-2xs"
                        >
                          <Lock className="h-5 w-5" />
                        </span>
                      ) : hasBadge ? (
                        <span
                          title={`Medalha conquistada: ${territory.badgeName}`}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xl shadow-2xs"
                        >
                          {territory.badgeEmoji}
                        </span>
                      ) : null}
                    </div>

                    <p className="text-sm font-bold text-slate-700">{territory.subtitle}</p>
                    <p className="mt-1.5 text-xs font-bold text-teal-800">
                      🗣️ {territory.phonicFocus}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold text-slate-600">
                        {territory.bnccCode}
                      </span>
                      <span className="rounded-lg bg-sky-50 px-2 py-0.5 text-[10px] font-extrabold text-sky-800">
                        {territory.saebDescriptors}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                    {isReleased ? (
                      <>
                        <div className="flex items-center justify-between text-xs font-bold">
                          <div className="flex items-center gap-1" aria-label={`${earned} estrelas conquistadas`}>
                            {[1, 2, 3].map((idx) => (
                              <Star
                                key={idx}
                                className={`h-5 w-5 ${
                                  idx <= starsDisplay
                                    ? 'fill-amber-400 text-amber-500'
                                    : 'text-slate-200'
                                }`}
                              />
                            ))}
                            <span className="ml-1 text-slate-600">{earned} ⭐</span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              speakAsTeacher(`${territory.title}. ${territory.subtitle}`, {
                                slow: student.inclusiveSettings.slowSpeech,
                                voiceClips,
                              })
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-800 hover:bg-amber-100"
                            title="Ouvir descrição"
                          >
                            <Volume2 className="h-4 w-4" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            playFriendlyClick();
                            onStartMission(territory.id);
                          }}
                          className={`btn-playful flex w-full items-center justify-center gap-2 rounded-2xl ${territory.accentBg} px-4 py-3 text-base font-extrabold text-white`}
                        >
                          <Play className="h-5 w-5 fill-white" />
                          <span>Jogar Missão</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          playFriendlyClick();
                          speakAsTeacher('A professora ainda vai abrir esta fase! Aguarde a próxima aula.', {
                            slow: student.inclusiveSettings.slowSpeech,
                            voiceClips,
                          });
                        }}
                        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 px-3 py-2.5 text-center text-xs font-extrabold uppercase tracking-wide text-amber-950"
                      >
                        <Lock className="h-4 w-4 shrink-0 text-amber-700" />
                        <span>A PROFESSORA AINDA VAI ABRIR ESTA FASE!</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Missões Extras das 12 Fases BNCC do 1º Ano (24 Missões Complementares) */}
      {onStartMultiYearMission && (() => {
        const allGrade1Extras = getMissionsForGrade(1);
        const filteredExtras = selectedBimester
          ? allGrade1Extras.filter((m) => m.bimester === selectedBimester)
          : allGrade1Extras;
        const completedSet = new Set(
          missionAttempts
            .filter((a) => a.studentId === student.id && a.gradeYear === 1)
            .map((a) => a.missionCode)
        );
        if (filteredExtras.length === 0) return null;
        return (
          <section className="rounded-[2rem] border-2 border-emerald-200 bg-white p-4 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-0.5 text-[11px] font-extrabold text-emerald-900">
                  <Sparkles className="h-3.5 w-3.5" />
                  Novas Missões • 12 Fases Oficiais BNCC
                </span>
                <h3 className="mt-1 font-display text-lg font-extrabold text-slate-900 sm:text-xl">
                  🌟 Missões Extras do 1º Ano ({filteredExtras.length} desafios)
                </h3>
                <p className="text-xs font-semibold text-slate-600">
                  Além dos 6 territórios clássicos, pratique jogos, ditados, parlendas, bilhetes,
                  tirinhas e leitura expressiva alinhados às 12 fases do catálogo!
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-800">
                {completedSet.size}/{allGrade1Extras.length} concluídas
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredExtras.map((m) => {
                const done = completedSet.has(m.missionCode);
                const meta = ACTIVITY_TYPE_LABELS[m.activityType];
                return (
                  <button
                    key={m.missionCode}
                    type="button"
                    onClick={() => {
                      playFriendlyClick();
                      onStartMultiYearMission(m);
                    }}
                    className={`flex min-h-[76px] flex-col justify-between rounded-2xl border-2 p-3.5 text-left transition active:scale-[0.98] ${
                      done
                        ? 'border-emerald-300 bg-emerald-50/80 text-emerald-950 hover:bg-emerald-100/80'
                        : 'border-slate-200 bg-slate-50/70 text-slate-900 hover:border-emerald-400 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="min-w-0 text-xs font-extrabold leading-snug">
                        {meta.emoji} {m.title}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/90 px-2 py-0.5 font-mono text-[10px] font-extrabold text-indigo-700">
                        {done ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Play className="h-3 w-3 text-indigo-600" />
                        )}
                        {m.missionCode}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] font-semibold text-slate-600">
                      {m.subtitle}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-[10px] font-bold text-slate-500">
                      <span>
                        Fase {m.phaseNumber} • {m.bimester}º Bim.
                      </span>
                      <span className="text-amber-700">+{m.starsReward} ⭐</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })()}
    </div>
  );
}
