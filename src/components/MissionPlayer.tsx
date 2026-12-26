import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import {
  buildMissionQuestions,
  TERRITORY_MAP,
  type MissionQuestion,
} from '../data/curriculum';
import { playGentleSound, speakAsTeacher, stopSpeaking } from '../lib/speech';
import type {
  AttemptLog,
  StudentProfile,
  TerritoryId,
  VoiceClip,
} from '../types/alfamundo';

interface MissionPlayerProps {
  territory: TerritoryId;
  student: StudentProfile;
  recentLogs: AttemptLog[];
  voiceClips: Record<string, VoiceClip>;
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

export function MissionPlayer({
  territory,
  student,
  recentLogs,
  voiceClips,
  onCompleteMission,
  onExit,
}: MissionPlayerProps) {
  const meta = TERRITORY_MAP[territory];
  const questions = useMemo(
    () => buildMissionQuestions(territory, student.difficultyLevel, recentLogs),
    [territory, student.difficultyLevel, recentLogs]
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

  // State for word_build & sentence_train tiles
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  const current: MissionQuestion | undefined = questions[index];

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
    setHadMissOnCurrent(false);
    setShowHint(false);
    setFeedback({ type: 'idle', message: '' });

    if (current && student.inclusiveSettings.autoRead) {
      const spoken =
        current.kind === 'story'
          ? `${current.title}. ${current.sentences.join(' ')} Pergunta: ${current.question}`
          : current.spokenPrompt;
      const timer = window.setTimeout(() => {
        speakAsTeacher(spoken, {
          slow: student.inclusiveSettings.slowSpeech,
          promptKey: 'promptKey' in current ? current.promptKey : undefined,
          voiceClips,
        });
      }, 220);
      return () => {
        window.clearTimeout(timer);
        stopSpeaking();
      };
    }
    return () => stopSpeaking();
  }, [index, current, student.inclusiveSettings.autoRead, student.inclusiveSettings.slowSpeech, voiceClips]);

  const speakCurrentQuestion = () => {
    if (!current) return;
    if (current.kind === 'story') {
      speakAsTeacher(
        `${current.title}. ${current.sentences.join(' ')} ${current.question}`,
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
    playGentleSound('success');
    const earnedNow = !hadMissOnCurrent ? 1 : 1;
    const nextStars = starsInMission + earnedNow;
    const nextFirstTry = !hadMissOnCurrent ? firstTryCorrectCount + 1 : firstTryCorrectCount;
    setStarsInMission(nextStars);
    setFirstTryCorrectCount(nextFirstTry);
    setFeedback({ type: 'success', message: successText });
    speakAsTeacher(successText, {
      slow: student.inclusiveSettings.slowSpeech,
      promptKey: 'praise_correct',
      voiceClips,
    });

    window.setTimeout(async () => {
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
          setSaving(false);
        }
      }
    }, 1250);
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
          ? `Muito bem! ${current.word} começa com ${current.correctAnswer}!`
          : `Excelente leitura! A resposta certa é: ${current.correctAnswer}!`;
      handleCorrectStep(msg);
    } else {
      handleTryAgain(current.hint, current.topicTag);
    }
  };

  const handleTileClick = (tileIdx: number) => {
    if (!current || feedback.type === 'success') return;
    if (current.kind !== 'word_build' && current.kind !== 'sentence_train') return;
    if (selectedIndices.includes(tileIdx)) return;

    const targetList = current.kind === 'word_build' ? current.syllables : current.words;
    const nextSelected = [...selectedIndices, tileIdx];
    setSelectedIndices(nextSelected);

    // Speak tapped syllable/word aloud
    speakAsTeacher(shuffledTiles[tileIdx], {
      slow: student.inclusiveSettings.slowSpeech,
      voiceClips,
    });

    if (nextSelected.length === targetList.length) {
      const built = nextSelected.map((i) => shuffledTiles[i]);
      const isExact = built.every((val, pos) => val === targetList[pos]);
      if (isExact) {
        const joined =
          current.kind === 'word_build' ? current.word : current.words.join(' ');
        handleCorrectStep(`Parabéns! Você montou: ${joined}!`);
      } else {
        handleTryAgain(current.hint, current.topicTag);
        window.setTimeout(() => setSelectedIndices([]), 900);
      }
    }
  };

  if (finished) {
    const accuracy = Math.round((firstTryCorrectCount / Math.max(1, questions.length)) * 100);
    return (
      <div className="mx-auto max-w-xl animate-pop-in rounded-3xl border-2 border-amber-300 bg-white p-7 text-center shadow-md">
        <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-100 text-5xl">
          {meta.badgeEmoji}
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
          <Sparkles className="h-3.5 w-3.5" />
          Missão Concluída!
        </span>
        <h2 className="mt-3 font-display text-3xl font-bold text-slate-900">
          Parabéns, {student.name}!
        </h2>
        <p className="mt-1 text-sm font-semibold text-slate-600">
          Você completou a missão em <strong>{meta.title}</strong> ({meta.bnccCode}) e ganhou a
          medalha <strong>{meta.badgeName}</strong>!
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl bg-amber-50 p-4">
          <div>
            <p className="text-xs font-bold text-slate-500">Estrelas</p>
            <p className="font-display text-2xl font-bold text-amber-600">
              +{starsInMission + 2} ⭐
            </p>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500">1ª Tentativa</p>
            <p className="font-display text-2xl font-bold text-emerald-600">{accuracy}%</p>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500">Desafios</p>
            <p className="font-display text-2xl font-bold text-sky-600">
              {questions.length}/{questions.length}
            </p>
          </div>
        </div>

        {saving && (
          <p className="mt-3 text-xs font-bold text-amber-700">
            Salvando sua conquista...
          </p>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setIndex(0);
              setStarsInMission(0);
              setFirstTryCorrectCount(0);
              setMissedTopics([]);
              setFinished(false);
            }}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Jogar Novamente
          </button>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-amber-600"
          >
            Voltar ao Mapa
          </button>
        </div>
      </div>
    );
  }

  if (!current) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Mission top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            onExit();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Mapa
        </button>

        <div className="text-center">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
            {meta.missionTitle}
          </p>
          <p className="text-xs font-bold text-slate-700">
            Desafio {index + 1} de {questions.length} • Sem limite de tempo
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-sm font-extrabold text-amber-900">
          <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
          <span>
            {starsInMission}/{questions.length}
          </span>
        </div>
      </div>

      {/* Progress dots */}
      <div className="flex items-center gap-2 px-1">
        {questions.map((q, i) => (
          <div
            key={q.id}
            className={`h-2.5 flex-1 rounded-full transition-all ${
              i < index
                ? 'bg-emerald-500'
                : i === index
                  ? 'bg-amber-500'
                  : 'bg-slate-200'
            }`}
          />
        ))}
      </div>

      {/* Main Activity Card */}
      <div className="animate-pop-in rounded-3xl border-2 border-amber-200 bg-white p-6 shadow-md sm:p-8">
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${meta.accentText} bg-slate-100`}>
            {meta.emoji} {meta.title} • {meta.bnccCode}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Dica
            </button>
            <button
              type="button"
              onClick={speakCurrentQuestion}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100 px-3.5 py-1.5 text-xs font-extrabold text-amber-900 hover:bg-amber-200"
            >
              <Volume2 className="h-4 w-4" />
              Ouvir
            </button>
          </div>
        </div>

        {/* CHOICE ACTIVITY (Floresta & Ilha) */}
        {current.kind === 'choice' && (
          <div className="space-y-6 text-center">
            <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-slate-900 sm:text-3xl">
              {current.prompt}
            </h2>

            <button
              type="button"
              onClick={speakCurrentQuestion}
              className="mx-auto flex h-36 w-36 flex-col items-center justify-center rounded-3xl border-2 border-amber-200 bg-amber-50/70 shadow-inner transition hover:scale-105"
              title="Toque para ouvir a palavra"
            >
              <span className="text-7xl" role="img" aria-label={current.word}>
                {current.emoji}
              </span>
              <span className="mt-1 text-[11px] font-bold text-amber-800">Toque para ouvir</span>
            </button>

            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              {current.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  disabled={feedback.type === 'success'}
                  onClick={() => handleChoiceSelect(opt)}
                  className="rounded-2xl border-2 border-sky-200 bg-sky-50 py-5 font-display text-3xl font-bold text-slate-900 shadow-xs transition hover:-translate-y-0.5 hover:border-sky-400 hover:bg-sky-100 active:scale-95 disabled:opacity-60 sm:text-4xl"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* WORD BUILD ACTIVITY (Reino das Palavras) */}
        {current.kind === 'word_build' && (
          <div className="space-y-6 text-center">
            <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
              {current.prompt}
            </h2>
            <button
              type="button"
              onClick={speakCurrentQuestion}
              className="mx-auto flex h-32 w-32 flex-col items-center justify-center rounded-3xl border-2 border-violet-200 bg-violet-50 shadow-inner transition hover:scale-105"
            >
              <span className="text-6xl">{current.emoji}</span>
              <span className="mt-1 text-[11px] font-bold text-violet-700">Ouvir palavra</span>
            </button>

            {/* Target syllable slots */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {current.syllables.map((_, slotIdx) => {
                const chosenTileIdx = selectedIndices[slotIdx];
                const text = chosenTileIdx !== undefined ? shuffledTiles[chosenTileIdx] : '';
                return (
                  <div
                    key={slotIdx}
                    className={`flex h-16 min-w-20 items-center justify-center rounded-2xl border-2 px-4 font-display text-2xl font-bold ${
                      text
                        ? 'border-violet-500 bg-violet-100 text-violet-900'
                        : 'border-dashed border-slate-300 bg-slate-50 text-slate-400'
                    }`}
                  >
                    {text || '___'}
                  </div>
                );
              })}
              {selectedIndices.length > 0 && feedback.type !== 'success' && (
                <button
                  type="button"
                  onClick={() => setSelectedIndices([])}
                  className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-100"
                  title="Limpar sílabas"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Clickable syllable tiles */}
            <div className="flex flex-wrap justify-center gap-3">
              {shuffledTiles.map((tile, tileIdx) => {
                const used = selectedIndices.includes(tileIdx);
                return (
                  <button
                    key={`${tile}-${tileIdx}`}
                    type="button"
                    disabled={used || feedback.type === 'success'}
                    onClick={() => handleTileClick(tileIdx)}
                    className={`rounded-2xl border-2 px-6 py-4 font-display text-2xl font-bold transition ${
                      used
                        ? 'border-slate-200 bg-slate-100 text-slate-300'
                        : 'border-violet-300 bg-white text-slate-900 shadow-xs hover:-translate-y-0.5 hover:bg-violet-50 active:scale-95'
                    }`}
                  >
                    {tile}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* SENTENCE TRAIN ACTIVITY (Trem das Frases) */}
        {current.kind === 'sentence_train' && (
          <div className="space-y-6 text-center">
            <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
              {current.prompt}
            </h2>
            <div className="text-6xl">{current.emoji}</div>

            {/* Train slots */}
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-amber-200 bg-amber-50/70 p-4">
              <span className="text-3xl" aria-hidden="true">
                🚂
              </span>
              {current.words.map((_, slotIdx) => {
                const chosenIdx = selectedIndices[slotIdx];
                const word = chosenIdx !== undefined ? shuffledTiles[chosenIdx] : '';
                return (
                  <div
                    key={slotIdx}
                    className={`flex h-12 min-w-20 items-center justify-center rounded-xl border-2 px-3 font-display text-lg font-bold ${
                      word
                        ? 'border-amber-500 bg-white text-amber-900 shadow-xs'
                        : 'border-dashed border-amber-300 bg-white/50 text-amber-400'
                    }`}
                  >
                    {word || '...'}
                  </div>
                );
              })}
              {selectedIndices.length > 0 && feedback.type !== 'success' && (
                <button
                  type="button"
                  onClick={() => setSelectedIndices([])}
                  className="rounded-xl bg-white p-2 text-slate-500 shadow-xs hover:bg-slate-100"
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
                    className={`rounded-2xl border-2 px-5 py-3 font-display text-lg font-bold transition ${
                      used
                        ? 'border-slate-200 bg-slate-100 text-slate-300'
                        : 'border-amber-300 bg-white text-slate-900 shadow-xs hover:-translate-y-0.5 hover:bg-amber-50'
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STORY COMPREHENSION ACTIVITY (Vila das Histórias) */}
        {current.kind === 'story' && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-4xl">
                {current.emoji}
              </span>
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  {current.title}
                </h2>
                <p className="text-xs font-bold text-rose-700">
                  Toque em qualquer frase para ouvir a Professora Virtual ler
                </p>
              </div>
            </div>

            <div className="space-y-2.5 rounded-2xl border border-rose-200 bg-rose-50/50 p-4">
              {current.sentences.map((sentence, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    speakAsTeacher(sentence, {
                      slow: student.inclusiveSettings.slowSpeech,
                      voiceClips,
                    })
                  }
                  className="flex w-full items-center gap-2.5 rounded-xl bg-white px-4 py-3 text-left text-base font-bold text-slate-800 shadow-2xs transition hover:bg-rose-50"
                >
                  <Volume2 className="h-4 w-4 shrink-0 text-rose-500" />
                  <span>{sentence}</span>
                </button>
              ))}
            </div>

            <div className="space-y-3 pt-1">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {current.question}
              </h3>
              <div className="grid gap-2.5">
                {current.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={feedback.type === 'success'}
                    onClick={() => handleChoiceSelect(opt)}
                    className="rounded-2xl border-2 border-slate-200 bg-white px-5 py-3.5 text-left text-base font-bold text-slate-800 transition hover:border-rose-400 hover:bg-rose-50"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Hint & Feedback Box */}
        {showHint && feedback.type === 'idle' && (
          <div className="mt-5 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-bold text-sky-900">
            💡 Dica da Professora: {current.hint}
          </div>
        )}

        {feedback.type !== 'idle' && (
          <div
            role="status"
            className={`mt-5 flex items-center gap-2.5 rounded-2xl px-4 py-3.5 text-sm font-extrabold ${
              feedback.type === 'success'
                ? 'border border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border border-amber-300 bg-amber-50 text-amber-900'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            ) : (
              <Sparkles className="h-5 w-5 shrink-0 text-amber-600" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </div>
    </div>
  );
}
