import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Scissors,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import {
  buildMissionQuestions,
  TERRITORY_MAP,
  type MissionQuestion,
} from '../data/curriculum';
import {
  formatLiteracyText,
  getLetterStyleClass,
  type LetterStyle,
} from '../lib/literacyFormat';
import { playFriendlyClick, playGentleSound, speakAsTeacher, stopSpeaking } from '../lib/speech';
import type {
  AttemptLog,
  BimesterNumber,
  StudentProfile,
  TerritoryId,
  VoiceClip,
} from '../types/alfamundo';
import { ConfettiBurst } from './ConfettiBurst';
import { LetterStyleBar } from './LetterStyleBar';
import { ReadingDirectionGuide } from './ReadingDirectionGuide';

interface MissionPlayerProps {
  territory: TerritoryId;
  bimesterFilter?: BimesterNumber | null;
  student: StudentProfile;
  recentLogs: AttemptLog[];
  voiceClips: Record<string, VoiceClip>;
  letterStyle: LetterStyle;
  showReadingGuides: boolean;
  onChangeLetterStyle: (style: LetterStyle) => void;
  onToggleReadingGuides: () => void;
  onCompleteMission: (result: {
    territory: TerritoryId;
    bnccCode: string;
    score: number;
    totalQuestions: number;
    starsEarned: number;
    missedTopics: string[];
  }) => Promise<void>;
  onExit: () => void;
}

function shuffleDeterministic<T>(items: T[], seedText: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    seed = (seed * 31 + seedText.charCodeAt(i)) % 997;
  }
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed = (seed * 37 + 13) % 997;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function computeTargetSplitIndices(words: string[]): number[] {
  const indices: number[] = [];
  let cursor = 0;
  for (let i = 0; i < words.length - 1; i += 1) {
    cursor += words[i].length;
    indices.push(cursor);
  }
  return indices;
}

export function MissionPlayer({
  territory,
  bimesterFilter,
  student,
  recentLogs,
  voiceClips,
  letterStyle,
  showReadingGuides,
  onChangeLetterStyle,
  onToggleReadingGuides,
  onCompleteMission,
  onExit,
}: MissionPlayerProps) {
  const meta = TERRITORY_MAP[territory];
  const letterClass = getLetterStyleClass(letterStyle);
  // Freeze the question list when entering a mission so saving results at completion
  // (which updates recentLogs & student stats) NEVER reshuffles questions or replays audio!
  const [questions, setQuestions] = useState<MissionQuestion[]>(() =>
    buildMissionQuestions(territory, student.difficultyLevel, recentLogs, bimesterFilter)
  );
  const [index, setIndex] = useState(0);
  const [starsInMission, setStarsInMission] = useState(0);
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [hadMissOnCurrent, setHadMissOnCurrent] = useState(false);
  const [missedTopics, setMissedTopics] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{
    type: 'idle' | 'success' | 'hint';
    message: string;
  }>({ type: 'idle', message: '' });
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);

  // Track active transition timers so unmounting or leaving a mission cleans up cleanly
  const activeTimersRef = useRef<number[]>([]);
  const isMountedRef = useRef(true);

  const scheduleTimer = (fn: () => void, ms: number): number => {
    const id = window.setTimeout(() => {
      activeTimersRef.current = activeTimersRef.current.filter((t) => t !== id);
      if (isMountedRef.current) fn();
    }, ms);
    activeTimersRef.current.push(id);
    return id;
  };

  const clearMissionTimers = () => {
    activeTimersRef.current.forEach((id) => window.clearTimeout(id));
    activeTimersRef.current = [];
  };

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      clearMissionTimers();
      stopSpeaking();
    };
  }, []);

  // Reset mission only when switching territory or bimesterFilter explicitly
  useEffect(() => {
    clearMissionTimers();
    stopSpeaking();
    setQuestions(
      buildMissionQuestions(territory, student.difficultyLevel, recentLogs, bimesterFilter)
    );
    setIndex(0);
    setStarsInMission(0);
    setFirstTryCorrectCount(0);
    setHadMissOnCurrent(false);
    setMissedTopics([]);
    setFeedback({ type: 'idle', message: '' });
    setShowHint(false);
    setFinished(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [territory, bimesterFilter]);

  // State for word_build & sentence_train tiles
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  // State for sentence_split ("Tesourinha das Frases") cut positions
  const [splitPositions, setSplitPositions] = useState<number[]>([]);
  // Lock rapid taps briefly while final wrong tile finishes speaking before showing hint
  const [checkingTiles, setCheckingTiles] = useState(false);

  const current: MissionQuestion | undefined = !finished ? questions[index] : undefined;

  const shuffledTiles = useMemo(() => {
    if (!current) return [];
    if (current.kind === 'word_build') {
      return shuffleDeterministic(
        [...current.syllables, ...current.distractors],
        current.id
      );
    }
    if (current.kind === 'sentence_train') {
      return shuffleDeterministic(current.words, current.id);
    }
    return [];
  }, [current]);

  useEffect(() => {
    setSelectedIndices([]);
    setSplitPositions([]);
    setCheckingTiles(false);
    setHadMissOnCurrent(false);
    setShowHint(false);
    setFeedback({ type: 'idle', message: '' });

    // Never replay any question once the mission is finished!
    if (finished || !current || !student.inclusiveSettings.autoRead) {
      return undefined;
    }

    const spoken =
      current.kind === 'story'
        ? `${current.genre}: ${current.title}. ${current.sentences.join(' ')} ${current.question}`
        : current.spokenPrompt;
    const timer = window.setTimeout(() => {
      if (!isMountedRef.current) return;
      speakAsTeacher(spoken, {
        slow: student.inclusiveSettings.slowSpeech,
        promptKey: 'promptKey' in current ? current.promptKey : undefined,
        voiceClips,
      });
    }, 260);
    return () => {
      window.clearTimeout(timer);
    };
    // Depend only on question progression & finish state so background Firestore updates never replay audio
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, finished, current?.id, student.inclusiveSettings.autoRead]);

  const speakCurrentQuestion = () => {
    if (!current || feedback.type === 'success') return;
    if (current.kind === 'story') {
      speakAsTeacher(
        `${current.genre}: ${current.title}. ${current.sentences.join(' ')} ${current.question}`,
        { slow: student.inclusiveSettings.slowSpeech, voiceClips }
      );
      return;
    }
    speakAsTeacher(current.spokenPrompt, {
      slow: student.inclusiveSettings.slowSpeech,
      promptKey: 'promptKey' in current ? current.promptKey : undefined,
      voiceClips,
    });
  };

  const handleCorrectStep = (successText: string) => {
    clearMissionTimers();
    playGentleSound('success');
    const nextStars = starsInMission + 1;
    const nextFirstTry = !hadMissOnCurrent ? firstTryCorrectCount + 1 : firstTryCorrectCount;
    setStarsInMission(nextStars);
    setFirstTryCorrectCount(nextFirstTry);
    setFeedback({ type: 'success', message: successText });

    let advanced = false;
    let fallbackTimer = 0;

    const proceed = async () => {
      if (advanced || !isMountedRef.current) return;
      advanced = true;
      window.clearTimeout(fallbackTimer);

      if (index + 1 < questions.length) {
        setIndex((prev) => prev + 1);
      } else {
        playGentleSound('celebrate');
        setFinished(true);
        setSaving(true);
        try {
          await onCompleteMission({
            territory,
            bnccCode: meta.bnccCode,
            score: nextFirstTry,
            totalQuestions: questions.length,
            starsEarned: nextStars + 2,
            missedTopics: Array.from(new Set(missedTopics)),
          });
        } finally {
          if (isMountedRef.current) setSaving(false);
        }
      }
    };

    // Long safety net (9s) so natural speech ALWAYS finishes completely via onEnd without ever cutting off
    fallbackTimer = scheduleTimer(() => {
      void proceed();
    }, 9000);

    speakAsTeacher(successText, {
      slow: student.inclusiveSettings.slowSpeech,
      promptKey: 'praise_correct',
      voiceClips,
      onEnd: () => {
        scheduleTimer(() => {
          void proceed();
        }, 380);
      },
    });
  };

  const handleTryAgain = (hint: string, topicTag: string) => {
    playGentleSound('try_again');
    setHadMissOnCurrent(true);
    setShowHint(true);
    setMissedTopics((prev) => (prev.includes(topicTag) ? prev : [...prev, topicTag]));
    setFeedback({
      type: 'hint',
      message: `Quase lá! Tente de novo com calma. Dica: ${hint}`,
    });
    speakAsTeacher(`Quase lá! Tente de novo. ${hint}`, {
      slow: true,
      voiceClips,
    });
  };

  const handleChoiceSelect = (option: string) => {
    if (!current || feedback.type === 'success') return;
    if (current.kind !== 'choice' && current.kind !== 'story') return;

    if (option === current.correctAnswer) {
      const msg =
        current.kind === 'choice'
          ? `Muito bem! Resposta certa: ${current.correctAnswer}!`
          : `Excelente leitura! A resposta certa é: ${current.correctAnswer}!`;
      handleCorrectStep(msg);
    } else {
      handleTryAgain(current.hint, current.topicTag);
    }
  };

  const handleTileClick = (tileIdx: number) => {
    if (!current || feedback.type === 'success' || checkingTiles) return;
    if (current.kind !== 'word_build' && current.kind !== 'sentence_train') return;
    if (selectedIndices.includes(tileIdx)) return;

    const targetList = current.kind === 'word_build' ? current.syllables : current.words;
    const nextSelected = [...selectedIndices, tileIdx];
    setSelectedIndices(nextSelected);

    if (nextSelected.length < targetList.length) {
      speakAsTeacher(shuffledTiles[tileIdx], {
        slow: student.inclusiveSettings.slowSpeech,
        voiceClips,
      });
      return;
    }

    // Final tile selected: avoid cutting off tile speech with praise/hint speech on the same tick
    const built = nextSelected.map((i) => shuffledTiles[i]);
    const isExact = built.every((val, pos) => val === targetList[pos]);
    if (isExact) {
      const joined =
        current.kind === 'word_build' ? current.word : current.words.join(' ');
      handleCorrectStep(`Parabéns! Você montou: ${joined}!`);
    } else {
      setCheckingTiles(true);
      let hintTriggered = false;
      const triggerWrongFeedback = () => {
        if (hintTriggered || !isMountedRef.current) return;
        hintTriggered = true;
        handleTryAgain(current.hint, current.topicTag);
        scheduleTimer(() => {
          setSelectedIndices([]);
          setCheckingTiles(false);
        }, 900);
      };
      const tileFallback = scheduleTimer(triggerWrongFeedback, 1100);
      speakAsTeacher(shuffledTiles[tileIdx], {
        slow: student.inclusiveSettings.slowSpeech,
        voiceClips,
        onEnd: () => {
          window.clearTimeout(tileFallback);
          scheduleTimer(triggerWrongFeedback, 180);
        },
      });
    }
  };

  const handleToggleSplit = (pos: number) => {
    if (!current || current.kind !== 'sentence_split' || feedback.type === 'success') return;
    setSplitPositions((prev) =>
      prev.includes(pos) ? prev.filter((p) => p !== pos) : [...prev, pos].sort((a, b) => a - b)
    );
  };

  const handleCheckSentenceSplit = () => {
    if (!current || current.kind !== 'sentence_split' || feedback.type === 'success') return;
    const expected = computeTargetSplitIndices(current.words);
    const matches =
      splitPositions.length === expected.length &&
      splitPositions.every((p, idx) => p === expected[idx]);

    if (matches) {
      handleCorrectStep(`Incrível! Você separou certinho: ${current.words.join(' ')}!`);
    } else {
      handleTryAgain(current.hint, current.topicTag);
    }
  };

  if (finished) {
    const accuracy = Math.round((firstTryCorrectCount / Math.max(1, questions.length)) * 100);
    return (
      <div className="mx-auto max-w-xl animate-pop-in rounded-[2rem] border-2 border-amber-300 bg-white p-5 text-center shadow-md sm:p-7">
        <ConfettiBurst active={finished} calmMode={student.inclusiveSettings.highContrast} />
        <div className="mx-auto mb-3 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-100 to-orange-100 text-6xl shadow-inner animate-float-slow">
          {meta.badgeEmoji}
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-extrabold text-emerald-800">
          <Sparkles className="h-3.5 w-3.5" />
          Missão Concluída!
        </span>
        <h2 className={`mt-3 text-3xl font-bold text-slate-900 sm:text-4xl ${letterClass}`}>
          {formatLiteracyText(`Parabéns, ${student.name}!`, letterStyle)}
        </h2>
        <p className="mt-1.5 text-sm font-bold text-slate-600">
          Você completou a missão em <strong>{meta.title}</strong> ({meta.bnccCode} •{' '}
          {meta.saebDescriptors}) e ganhou a medalha <strong>{meta.badgeName}</strong>!
        </p>

        <div className="mt-6 grid grid-cols-3 gap-2.5 rounded-3xl bg-amber-50 p-4 sm:gap-3">
          <div>
            <p className="text-[11px] font-extrabold text-slate-500">Estrelas</p>
            <p className="font-display text-xl font-bold text-amber-600 sm:text-2xl">
              +{starsInMission + 2} ⭐
            </p>
            <p className="mt-0.5 text-[10px] font-bold leading-tight text-amber-800">
              {starsInMission} dos desafios + 2 bônus
            </p>
          </div>
          <div>
            <p className="text-[11px] font-extrabold text-slate-500">1ª Tentativa</p>
            <p className="font-display text-xl font-bold text-emerald-600 sm:text-2xl">
              {accuracy}%
            </p>
          </div>
          <div>
            <p className="text-[11px] font-extrabold text-slate-500">Desafios</p>
            <p className="font-display text-xl font-bold text-sky-600 sm:text-2xl">
              {questions.length}/{questions.length}
            </p>
          </div>
        </div>

        {saving && (
          <p className="mt-3 text-xs font-bold text-amber-700">Salvando sua conquista...</p>
        )}

        <div className="mt-6 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:justify-center">
          <button
            type="button"
            onClick={() => {
              playFriendlyClick();
              clearMissionTimers();
              stopSpeaking();
              // Draw a fresh, non-repeating set of challenges from the expanded territory pool
              setQuestions(
                buildMissionQuestions(territory, student.difficultyLevel, recentLogs, bimesterFilter)
              );
              setIndex(0);
              setStarsInMission(0);
              setFirstTryCorrectCount(0);
              setMissedTopics([]);
              setFinished(false);
            }}
            className="btn-playful inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-5 py-3 text-sm font-extrabold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Jogar Novamente</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playFriendlyClick();
              onExit();
            }}
            className="btn-playful inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-500 px-6 py-3 text-sm font-extrabold text-white hover:bg-amber-600"
          >
            <span>Voltar ao Mapa</span>
          </button>
        </div>
      </div>
    );
  }

  if (!current) return null;

  const badgeLabel =
    current.kind === 'story'
      ? `${current.genre} • ${current.saebCode} • ${current.bnccCode}`
      : `${current.categoryLabel} • ${current.saebCode} • ${current.bnccCode}`;

  const progressPct = Math.round(((index + (feedback.type === 'success' ? 1 : 0)) / Math.max(1, questions.length)) * 100);
  const longestOptionLen =
    current.kind === 'choice'
      ? Math.max(...current.options.map((o) => o.length))
      : 0;
  const choiceGridClass =
    longestOptionLen > 9
      ? 'grid grid-cols-1 gap-3 sm:grid-cols-3'
      : 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4';

  return (
    <div className="mx-auto max-w-2xl space-y-4 sm:space-y-5">
      <ConfettiBurst
        active={feedback.type === 'success'}
        calmMode={student.inclusiveSettings.highContrast}
      />

      {/* Mission top bar — responsive for phone, tablet & desktop */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-3xl border-2 border-amber-200 bg-white px-3.5 py-2.5 shadow-xs sm:px-4 sm:py-3">
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            onExit();
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl bg-slate-100 px-3.5 py-1.5 text-sm font-extrabold text-slate-700 hover:bg-slate-200 active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Mapa</span>
        </button>

        <div className="text-center">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
            {meta.missionTitle} • {current.bimester}º Bim
          </p>
          <p className="text-xs font-extrabold text-slate-800">
            Desafio {index + 1} de {questions.length}
          </p>
        </div>

        <div
          key={starsInMission}
          className="animate-star-bounce inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1.5 text-sm font-extrabold text-amber-950"
        >
          <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
          <span>
            {starsInMission}/{questions.length}
          </span>
        </div>
      </div>

      {/* Illustrated progress bar with star milestones */}
      <div className="space-y-1.5 px-0.5">
        <div className="h-3.5 w-full overflow-hidden rounded-full bg-amber-100 p-0.5 shadow-inner">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-emerald-500 transition-all duration-400"
            style={{ width: `${Math.max(8, progressPct)}%` }}
          />
        </div>
        <div className="flex items-center gap-1.5">
          {questions.map((q, i) => (
            <div
              key={q.id}
              className={`h-2 flex-1 rounded-full transition-all ${
                i < index ? 'bg-emerald-500' : i === index ? 'bg-amber-500' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Compact EF01LP11 Letter Style & Reading Guide Controls */}
      <LetterStyleBar
        letterStyle={letterStyle}
        onChangeLetterStyle={onChangeLetterStyle}
        showReadingGuides={showReadingGuides}
        onToggleReadingGuides={onToggleReadingGuides}
        compact
      />

      {/* Main Activity Card */}
      <div className="animate-pop-in rounded-[2rem] border-2 border-amber-300 bg-white p-4 shadow-md sm:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${meta.accentText} bg-slate-100 sm:text-xs`}
          >
            {meta.emoji} {badgeLabel}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playFriendlyClick();
                setShowHint((v) => !v);
              }}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-2xl border-2 border-slate-200 px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50 active:scale-95"
            >
              <HelpCircle className="h-4 w-4 text-sky-600" />
              <span>Dica</span>
            </button>
            <button
              type="button"
              onClick={speakCurrentQuestion}
              className="btn-playful inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl bg-amber-500 px-4 py-1.5 text-xs font-extrabold text-white hover:bg-amber-600"
            >
              <Volume2 className="h-4 w-4" />
              <span>Ouvir</span>
            </button>
          </div>
        </div>

        {showReadingGuides && (
          <div className="mb-4">
            <ReadingDirectionGuide
              showVertical={current.kind === 'story'}
              sampleSentence={
                current.kind === 'sentence_train' && selectedIndices.length > 1
                  ? selectedIndices.map((idx) => shuffledTiles[idx]).join(' ')
                  : undefined
              }
              letterStyle={letterStyle}
            />
          </div>
        )}

        {/* CHOICE ACTIVITY */}
        {current.kind === 'choice' && (
          <div className="space-y-5 text-center">
            <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl lg:text-3xl">
              {current.prompt}
            </h2>

            {current.visualBanner && (
              <div
                className={`mx-auto inline-block rounded-2xl border-2 border-sky-200 bg-sky-50 px-5 py-2.5 text-xl font-bold text-sky-950 sm:text-2xl ${letterClass}`}
              >
                {formatLiteracyText(current.visualBanner, letterStyle)}
              </div>
            )}

            <button
              type="button"
              onClick={speakCurrentQuestion}
              className="mx-auto flex h-32 w-32 flex-col items-center justify-center rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50 shadow-inner transition hover:scale-105 active:scale-95 sm:h-36 sm:w-36"
              title="Toque para ouvir"
            >
              <span className="text-6xl sm:text-7xl" role="img" aria-label={current.word}>
                {current.emoji}
              </span>
              <span className="mt-1 text-[11px] font-extrabold text-amber-900">
                🔊 Toque para ouvir
              </span>
            </button>

            {current.phonicCue && (
              <p className="mx-auto max-w-md rounded-2xl bg-teal-50 px-4 py-2.5 text-xs font-extrabold text-teal-900 sm:text-sm">
                🗣️ Pista fônica: {current.phonicCue}
              </p>
            )}

            <div className={choiceGridClass}>
              {current.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  disabled={feedback.type === 'success'}
                  onClick={() => handleChoiceSelect(opt)}
                  className={`btn-playful min-h-[60px] rounded-2xl border-2 border-sky-300 bg-sky-50 px-3 py-4 text-xl font-bold text-slate-900 hover:border-sky-500 hover:bg-sky-100 disabled:opacity-60 sm:py-5 sm:text-3xl ${letterClass}`}
                >
                  {formatLiteracyText(opt, letterStyle)}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* WORD BUILD ACTIVITY */}
        {current.kind === 'word_build' && (
          <div className="space-y-6 text-center">
            <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
              {current.prompt}
            </h2>
            <button
              type="button"
              onClick={speakCurrentQuestion}
              className="mx-auto flex h-32 w-32 flex-col items-center justify-center rounded-3xl border-2 border-violet-300 bg-violet-50 shadow-inner transition hover:scale-105 active:scale-95"
            >
              <span className="text-6xl">{current.emoji}</span>
              <span className="mt-1 text-[11px] font-extrabold text-violet-800">
                🔊 Ouvir palavra
              </span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              {current.syllables.map((_, slotIdx) => {
                const chosenTileIdx = selectedIndices[slotIdx];
                const text = chosenTileIdx !== undefined ? shuffledTiles[chosenTileIdx] : '';
                return (
                  <div
                    key={slotIdx}
                    className={`flex h-16 min-w-20 items-center justify-center rounded-2xl border-2 px-4 text-2xl font-bold sm:h-18 sm:min-w-24 sm:text-3xl ${letterClass} ${
                      text
                        ? 'border-violet-500 bg-violet-100 text-violet-950 shadow-xs'
                        : 'border-dashed border-slate-300 bg-slate-50 text-slate-400'
                    }`}
                  >
                    {text ? formatLiteracyText(text, letterStyle) : '___'}
                  </div>
                );
              })}
              {selectedIndices.length > 0 && feedback.type !== 'success' && (
                <button
                  type="button"
                  onClick={() => setSelectedIndices([])}
                  className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white text-slate-600 hover:bg-slate-100 active:scale-95"
                  title="Limpar sílabas"
                >
                  <RotateCcw className="h-5 w-5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              {shuffledTiles.map((tile, tileIdx) => {
                const used = selectedIndices.includes(tileIdx);
                return (
                  <button
                    key={`${tile}-${tileIdx}`}
                    type="button"
                    disabled={used || feedback.type === 'success'}
                    onClick={() => handleTileClick(tileIdx)}
                    className={`btn-playful min-h-[58px] min-w-[74px] rounded-2xl border-2 px-5 py-3.5 text-2xl font-bold sm:px-6 sm:text-3xl ${letterClass} ${
                      used
                        ? 'border-slate-200 bg-slate-100 text-slate-300 shadow-none'
                        : 'border-violet-300 bg-white text-slate-900 hover:bg-violet-50'
                    }`}
                  >
                    {formatLiteracyText(tile, letterStyle)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* SENTENCE SPLIT ACTIVITY (Tesourinha das Frases — EF01LP12) */}
        {current.kind === 'sentence_split' && (() => {
          const joined = current.words.join('');
          const letters = joined.split('');
          const previewSegments: string[] = [];
          let start = 0;
          for (const cut of splitPositions) {
            previewSegments.push(joined.slice(start, cut));
            start = cut;
          }
          previewSegments.push(joined.slice(start));

          return (
            <div className="space-y-5 text-center">
              <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
                {current.prompt}
              </h2>
              <div className="flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-3">
                <span className="text-5xl">{current.emoji}</span>
                <span className="rounded-2xl bg-amber-100 px-3.5 py-2 text-xs font-extrabold text-amber-950">
                  Toque nos quadradinhos entre as letras para cortar com a tesourinha ✂️
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-y-3 rounded-3xl border-2 border-amber-200 bg-amber-50/70 p-3 sm:p-4">
                {letters.map((char, idx) => {
                  const cutPos = idx + 1;
                  const isCut = splitPositions.includes(cutPos);
                  return (
                    <div key={idx} className="flex items-center">
                      <span
                        className={`flex h-11 w-8 items-center justify-center rounded-xl bg-white text-xl font-bold text-slate-900 shadow-2xs sm:h-14 sm:w-11 sm:text-3xl ${letterClass}`}
                      >
                        {formatLiteracyText(char, letterStyle)}
                      </span>
                      {idx < letters.length - 1 && (
                        <button
                          type="button"
                          disabled={feedback.type === 'success'}
                          onClick={() => handleToggleSplit(cutPos)}
                          title={isCut ? 'Remover espaço' : 'Inserir espaço aqui'}
                          className={`mx-0.5 flex h-11 items-center justify-center rounded-lg border-2 transition sm:h-14 ${
                            isCut
                              ? 'w-9 border-rose-400 bg-rose-100 text-rose-700'
                              : 'w-6 border-dashed border-amber-300 bg-amber-100/40 text-amber-600 hover:w-8 hover:bg-amber-200/70'
                          }`}
                        >
                          {isCut ? <Scissors className="h-4 w-4" /> : '·'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-500">Como sua frase está ficando:</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {previewSegments.map((seg, i) => (
                    <span
                      key={i}
                      className={`rounded-xl border-2 border-emerald-300 bg-emerald-50 px-3.5 py-1.5 text-lg font-bold text-emerald-950 sm:text-xl ${letterClass}`}
                    >
                      {formatLiteracyText(seg, letterStyle)}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:flex sm:justify-center sm:gap-3">
                <button
                  type="button"
                  onClick={() => setSplitPositions([])}
                  className="btn-playful inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Limpar Cortes</span>
                </button>
                <button
                  type="button"
                  disabled={feedback.type === 'success'}
                  onClick={handleCheckSentenceSplit}
                  className="btn-playful inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-500 px-6 py-2.5 text-sm font-extrabold text-white hover:bg-amber-600"
                >
                  <Scissors className="h-4 w-4" />
                  <span>Conferir Frase Separada</span>
                </button>
              </div>
            </div>
          );
        })()}

        {/* SENTENCE TRAIN ACTIVITY */}
        {current.kind === 'sentence_train' && (
          <div className="space-y-6 text-center">
            <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
              {current.prompt}
            </h2>
            <div className="text-6xl">{current.emoji}</div>

            <div className="flex flex-wrap items-center justify-center gap-2 rounded-3xl border-2 border-amber-200 bg-amber-50/70 p-4">
              <span className="text-3xl" aria-hidden="true">
                🚂
              </span>
              {current.words.map((_, slotIdx) => {
                const chosenIdx = selectedIndices[slotIdx];
                const word = chosenIdx !== undefined ? shuffledTiles[chosenIdx] : '';
                return (
                  <div
                    key={slotIdx}
                    className={`flex h-13 min-w-20 items-center justify-center rounded-2xl border-2 px-3.5 text-lg font-bold sm:text-xl ${letterClass} ${
                      word
                        ? 'border-amber-500 bg-white text-amber-950 shadow-xs'
                        : 'border-dashed border-amber-300 bg-white/50 text-amber-400'
                    }`}
                  >
                    {word ? formatLiteracyText(word, letterStyle) : '...'}
                  </div>
                );
              })}
              {selectedIndices.length > 0 && feedback.type !== 'success' && (
                <button
                  type="button"
                  onClick={() => setSelectedIndices([])}
                  className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-600 shadow-xs hover:bg-slate-100"
                  title="Recomeçar frase"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap justify-center gap-2.5">
              {shuffledTiles.map((word, tileIdx) => {
                const used = selectedIndices.includes(tileIdx);
                return (
                  <button
                    key={`${word}-${tileIdx}`}
                    type="button"
                    disabled={used || feedback.type === 'success'}
                    onClick={() => handleTileClick(tileIdx)}
                    className={`btn-playful min-h-[52px] rounded-2xl border-2 px-5 py-3 text-lg font-bold sm:text-xl ${letterClass} ${
                      used
                        ? 'border-slate-200 bg-slate-100 text-slate-300 shadow-none'
                        : 'border-amber-300 bg-white text-slate-900 hover:bg-amber-50'
                    }`}
                  >
                    {formatLiteracyText(word, letterStyle)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STORY / GENRE COMPREHENSION ACTIVITY (EF01LP16) */}
        {current.kind === 'story' && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-4xl">
                {current.emoji}
              </span>
              <div className="min-w-0">
                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-800">
                  Gênero Textual: {current.genre}
                </span>
                <h2 className={`mt-0.5 text-xl font-bold text-slate-900 sm:text-2xl ${letterClass}`}>
                  {formatLiteracyText(current.title, letterStyle)}
                </h2>
                <p className="text-xs font-bold text-slate-500">
                  Toque em qualquer linha para ouvir a leitura
                </p>
              </div>
            </div>

            {current.visualScene && (
              <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-4 text-center font-display text-lg font-bold text-slate-800">
                {current.visualScene}
              </div>
            )}

            <div className="space-y-2.5 rounded-3xl border-2 border-rose-200 bg-rose-50/50 p-3.5 sm:p-4">
              {current.sentences.map((sentence, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={feedback.type === 'success'}
                  onClick={() => {
                    if (feedback.type === 'success') return;
                    speakAsTeacher(sentence, {
                      slow: student.inclusiveSettings.slowSpeech,
                      voiceClips,
                    });
                  }}
                  className="flex min-h-[52px] w-full items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left text-base font-bold text-slate-900 shadow-2xs transition hover:bg-rose-50 active:scale-99 disabled:opacity-70 sm:text-lg"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-100 text-xs font-extrabold text-rose-800">
                    {idx + 1}
                  </span>
                  <Volume2 className="h-4 w-4 shrink-0 text-rose-500" />
                  <span className={letterClass}>
                    {formatLiteracyText(sentence, letterStyle)}
                  </span>
                </button>
              ))}
            </div>

            <div className="space-y-3 pt-1">
              <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
                {current.question}
              </h3>
              <div className="grid gap-3">
                {current.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={feedback.type === 'success'}
                    onClick={() => handleChoiceSelect(opt)}
                    className={`btn-playful min-h-[54px] rounded-2xl border-2 border-slate-200 bg-white px-5 py-3.5 text-left text-base font-bold text-slate-900 hover:border-rose-400 hover:bg-rose-50 sm:text-lg ${letterClass}`}
                  >
                    {formatLiteracyText(opt, letterStyle)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Hint & Feedback Box */}
        {showHint && feedback.type === 'idle' && (
          <div className="mt-5 rounded-2xl border-2 border-sky-200 bg-sky-50 px-4 py-3 text-sm font-bold text-sky-900">
            💡 Dica da Professora: {current.hint}
          </div>
        )}

        {feedback.type !== 'idle' && (
          <div
            role="status"
            className={`mt-5 flex items-center gap-2.5 rounded-2xl border-2 px-4 py-3.5 text-sm font-extrabold ${
              feedback.type === 'success'
                ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                : 'border-amber-400 bg-amber-50 text-amber-950'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
            ) : (
              <Sparkles className="h-6 w-6 shrink-0 text-amber-600" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </div>
    </div>
  );
}
