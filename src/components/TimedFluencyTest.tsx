import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  Trash2,
  Trophy,
  Volume2,
} from 'lucide-react';
import { READING_BANK_CATEGORY_LABELS } from '../data/readingBanksSeed';
import {
  formatFriendlyError,
  formatLiteracyText,
  getLetterStyleClass,
  type LetterStyle,
} from '../lib/literacyFormat';
import { playFriendlyClick, playGentleSound, speakAsTeacher, stopSpeaking } from '../lib/speech';
import type {
  FluencyTimedTest,
  GradeYear,
  ReadingBank,
  ReadingBankCategory,
  StudentProfile,
  VoiceClip,
} from '../types/alfamundo';
import { ConfettiBurst } from './ConfettiBurst';
import { LetterStyleBar } from './LetterStyleBar';
import { ReadingDirectionGuide } from './ReadingDirectionGuide';

const GOAL_PPM = 60;
const TEST_DURATION_SECONDS = 60;

const CATEGORIES: ReadingBankCategory[] = [
  'silabas_simples',
  'monossilabas',
  'dissilabas',
  'trissilabas',
  'polissilabas',
  'frases_curtas',
  'pequenos_textos',
];

type WordMark = 'unmarked' | 'correct' | 'difficulty';

interface FluencyWordToken {
  key: string;
  word: string;
  cleanWord: string;
  itemIndex: number;
  promptKey: string;
  syllables?: string;
}

interface TimedFluencyTestProps {
  student: StudentProfile;
  gradeYear?: GradeYear;
  readingBanks: ReadingBank[];
  voiceClips: Record<string, VoiceClip>;
  timedTests: FluencyTimedTest[];
  currentUserUid?: string;
  letterStyle: LetterStyle;
  showReadingGuides: boolean;
  onChangeLetterStyle: (style: LetterStyle) => void;
  onToggleReadingGuides: () => void;
  onSaveTimedTest: (result: {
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
  onDeleteTimedTest?: (testId: string) => Promise<void>;
}

function buildTokensForBank(bank: ReadingBank | undefined): FluencyWordToken[] {
  if (!bank) return [];
  const tokens: FluencyWordToken[] = [];
  bank.items.forEach((item, itemIdx) => {
    const rawWords = item.text
      .split(/\s+/)
      .map((w) => w.trim())
      .filter(Boolean);
    rawWords.forEach((w, wIdx) => {
      const cleanWord = w.replace(/^[.,!?;:()"'«»—–-]+|[.,!?;:()"'«»—–-]+$/g, '') || w;
      tokens.push({
        key: `${bank.id}_${itemIdx}_${wIdx}`,
        word: w,
        cleanWord,
        itemIndex: itemIdx,
        promptKey: rawWords.length === 1 ? item.promptKey : `${item.promptKey}_${wIdx}`,
        syllables: rawWords.length === 1 ? item.syllables : undefined,
      });
    });
  });
  return tokens;
}

function getPpmMilestone(
  ppm: number,
  gradeYear: GradeYear = 1,
  accuracyPercent = 100
): {
  emoji: string;
  title: string;
  subtitle: string;
  badgeClass: string;
} {
  if (gradeYear >= 2) {
    if (accuracyPercent >= 85) {
      return {
        emoji: '🌟',
        title: `Fluência Segura no ${gradeYear}º Ano!`,
        subtitle:
          'Excelente precisão, ritmo natural e domínio das pausas! A velocidade é apenas um indicador complementar.',
        badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      };
    }
    if (accuracyPercent >= 65) {
      return {
        emoji: '🚀',
        title: 'Fluência em Consolidação!',
        subtitle:
          'Ótimo progresso! Releia em voz alta observando pontuação e entonação para ganhar ainda mais naturalidade.',
        badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
      };
    }
    return {
      emoji: '🌱',
      title: 'Prática de Leitura Expressiva!',
      subtitle:
        'Cada leitura com calma fortalece precisão e compreensão. Use o áudio da Lumi sempre que desejar!',
      badgeClass: 'bg-amber-100 text-amber-950 border-amber-300',
    };
  }

  if (ppm >= GOAL_PPM) {
    return {
      emoji: '🏆',
      title: 'Meta de 60 PPM Alcançada!',
      subtitle: 'Leitura fluente incrível para o 1º ano! Parabéns pela dedicação!',
      badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    };
  }
  if (ppm >= 40) {
    return {
      emoji: '🚀',
      title: 'Quase na Meta (60 PPM)!',
      subtitle: 'Ritmo excelente! Mais alguns treinos curtos e você chega lá!',
      badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
    };
  }
  if (ppm >= 20) {
    return {
      emoji: '🐣',
      title: 'Leitor em Decolagem!',
      subtitle: 'Ótima evolução na decodificação! Continue treinando 1 minuto por dia.',
      badgeClass: 'bg-amber-100 text-amber-950 border-amber-300',
    };
  }
  return {
    emoji: '🌱',
    title: 'Explorador de Palavras!',
    subtitle: 'Cada palavra lida com calma constrói confiança. Vamos praticar juntos!',
    badgeClass: 'bg-violet-100 text-violet-900 border-violet-300',
  };
}

export function TimedFluencyTest({
  student,
  gradeYear = 1,
  readingBanks,
  voiceClips,
  timedTests,
  currentUserUid,
  letterStyle,
  showReadingGuides,
  onChangeLetterStyle,
  onToggleReadingGuides,
  onSaveTimedTest,
  onDeleteTimedTest,
}: TimedFluencyTestProps) {
  const activeBanks = useMemo(() => readingBanks.filter((b) => b.active), [readingBanks]);
  const visibleCategories = useMemo(
    () =>
      gradeYear === 1
        ? CATEGORIES
        : CATEGORIES.filter((cat) => activeBanks.some((b) => b.category === cat)),
    [gradeYear, activeBanks]
  );

  const [selectedCategory, setSelectedCategory] = useState<ReadingBankCategory>(
    () => visibleCategories[0] || 'silabas_simples'
  );

  useEffect(() => {
    if (visibleCategories.length > 0 && !visibleCategories.includes(selectedCategory)) {
      setSelectedCategory(visibleCategories[0]);
      setSelectedBankId('');
    }
  }, [visibleCategories, selectedCategory]);

  const banksInCategory = useMemo(
    () => activeBanks.filter((b) => b.category === selectedCategory),
    [activeBanks, selectedCategory]
  );

  const [selectedBankId, setSelectedBankId] = useState<string>('');
  const selectedBank = useMemo(() => {
    if (banksInCategory.length === 0) return activeBanks[0];
    return banksInCategory.find((b) => b.id === selectedBankId) || banksInCategory[0];
  }, [banksInCategory, selectedBankId, activeBanks]);

  const tokens = useMemo(() => buildTokensForBank(selectedBank), [selectedBank]);
  const letterClass = getLetterStyleClass(letterStyle);

  // Timer & Marking State
  const [phase, setPhase] = useState<'ready' | 'running' | 'paused' | 'finished'>('ready');
  const [secondsLeft, setSecondsLeft] = useState<number>(TEST_DURATION_SECONDS);
  const [marks, setMarks] = useState<Record<string, WordMark>>({});
  const [cursorIndex, setCursorIndex] = useState<number>(0);
  const [savingResult, setSavingResult] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [celebrating, setCelebrating] = useState(false);
  const hasSavedCurrentRunRef = useRef(false);
  const [guidedReadingItemId, setGuidedReadingItemId] = useState<string | null>(null);
  const [guidedWordIdx, setGuidedWordIdx] = useState<number>(-1);
  const guidedTimeoutsRef = useRef<number[]>([]);

  const stopGuidedReading = () => {
    guidedTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
    guidedTimeoutsRef.current = [];
    setGuidedReadingItemId(null);
    setGuidedWordIdx(-1);
  };

  useEffect(() => {
    return () => {
      guidedTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const startGuidedReading = (item: { id: string; text: string; promptKey: string }, wordList: string[]) => {
    if (guidedReadingItemId === item.id) {
      stopGuidedReading();
      stopSpeaking();
      return;
    }
    stopGuidedReading();
    setGuidedReadingItemId(item.id);
    setGuidedWordIdx(0);
    speakAsTeacher(item.text, {
      slow: student.inclusiveSettings.slowSpeech,
      promptKey: item.promptKey,
      voiceClips,
    });
    // Calibrated word-by-word spotlight pacing (EF01LP01 left-to-right + EF01LP12 word spacing)
    const baseMsPerChar = student.inclusiveSettings.slowSpeech ? 95 : 72;
    let elapsedMs = 260;
    wordList.forEach((w, idx) => {
      if (idx > 0) {
        const tid = window.setTimeout(() => {
          setGuidedWordIdx(idx);
        }, elapsedMs);
        guidedTimeoutsRef.current.push(tid);
      }
      const cleanLen = Math.max(2, w.replace(/[^a-zA-ZÀ-ÿ]/g, '').length);
      const punctuationPause = /[.!?]$/.test(w) ? 380 : /[,;:]$/.test(w) ? 210 : 120;
      elapsedMs += cleanLen * baseMsPerChar + punctuationPause;
    });
    const endTid = window.setTimeout(() => {
      stopGuidedReading();
    }, elapsedMs + 450);
    guidedTimeoutsRef.current.push(endTid);
  };

  const studentTests = useMemo(
    () => timedTests.filter((t) => t.studentId === student.id),
    [timedTests, student.id]
  );
  const bestPpm = useMemo(
    () => studentTests.reduce((max, t) => Math.max(max, t.ppm), 0),
    [studentTests]
  );
  const avgAccuracy = useMemo(() => {
    if (studentTests.length === 0) return 0;
    const total = studentTests.reduce((acc, t) => acc + t.accuracyPercent, 0);
    return Math.round(total / studentTests.length);
  }, [studentTests]);

  const stats = useMemo(() => {
    let correct = 0;
    let difficulty = 0;
    const difficultWords: string[] = [];

    tokens.forEach((tok) => {
      const m = marks[tok.key];
      if (m === 'correct') {
        correct += 1;
      } else if (m === 'difficulty') {
        difficulty += 1;
        if (difficultWords.length < 10 && !difficultWords.includes(tok.cleanWord)) {
          difficultWords.push(tok.cleanWord);
        }
      }
    });

    const elapsed = Math.max(1, TEST_DURATION_SECONDS - secondsLeft);
    const totalMarked = correct + difficulty;
    const ppm =
      phase === 'ready'
        ? 0
        : Math.min(300, Math.round((correct * 60) / (secondsLeft === 0 ? 60 : elapsed)));
    const accuracyPercent = totalMarked > 0 ? Math.round((correct / totalMarked) * 100) : 100;

    return {
      correct,
      difficulty,
      totalMarked,
      elapsed,
      ppm,
      accuracyPercent,
      difficultWords,
    };
  }, [tokens, marks, secondsLeft, phase]);

  // Countdown tick
  useEffect(() => {
    if (phase !== 'running') return undefined;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  // Auto-finish when countdown hits 0
  useEffect(() => {
    if (phase === 'running' && secondsLeft === 0) {
      void finishAndPersist(TEST_DURATION_SECONDS);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, secondsLeft]);

  const resetTest = () => {
    setPhase('ready');
    setSecondsLeft(TEST_DURATION_SECONDS);
    setMarks({});
    setCursorIndex(0);
    setSaveFeedback(null);
    setCelebrating(false);
    hasSavedCurrentRunRef.current = false;
  };

  const handleSelectCategory = (cat: ReadingBankCategory) => {
    playFriendlyClick();
    setSelectedCategory(cat);
    const first = activeBanks.find((b) => b.category === cat);
    setSelectedBankId(first?.id || '');
    resetTest();
  };

  const handleSelectBank = (bankId: string) => {
    setSelectedBankId(bankId);
    resetTest();
  };

  const startTest = () => {
    if (!selectedBank || tokens.length === 0) return;
    playFriendlyClick();
    if (phase === 'finished') {
      setMarks({});
      setCursorIndex(0);
      setSecondsLeft(TEST_DURATION_SECONDS);
      setSaveFeedback(null);
      hasSavedCurrentRunRef.current = false;
    }
    setPhase('running');
  };

  const markCurrentAndAdvance = (mark: 'correct' | 'difficulty') => {
    if (phase !== 'running' && phase !== 'paused') return;
    const currentTok = tokens[cursorIndex];
    if (!currentTok) return;
    setMarks((prev) => ({ ...prev, [currentTok.key]: mark }));
    if (mark === 'correct') {
      playFriendlyClick();
    }
    if (cursorIndex + 1 < tokens.length) {
      setCursorIndex(cursorIndex + 1);
    }
  };

  const cycleTokenMark = (tokIndex: number) => {
    if (phase === 'ready') return;
    const tok = tokens[tokIndex];
    if (!tok) return;
    setCursorIndex(tokIndex);
    setMarks((prev) => {
      const curr = prev[tok.key] || 'unmarked';
      const next: WordMark =
        curr === 'unmarked' ? 'correct' : curr === 'correct' ? 'difficulty' : 'unmarked';
      return { ...prev, [tok.key]: next };
    });
  };

  const finishAndPersist = async (forcedElapsed?: number) => {
    if (!selectedBank || hasSavedCurrentRunRef.current) {
      setPhase('finished');
      return;
    }
    hasSavedCurrentRunRef.current = true;
    setPhase('finished');

    const elapsedSeconds = Math.max(
      1,
      Math.min(TEST_DURATION_SECONDS, forcedElapsed ?? TEST_DURATION_SECONDS - secondsLeft)
    );
    let correct = 0;
    let difficulty = 0;
    const difficultWords: string[] = [];
    tokens.forEach((tok) => {
      const m = marks[tok.key];
      if (m === 'correct') correct += 1;
      else if (m === 'difficulty') {
        difficulty += 1;
        if (difficultWords.length < 10 && !difficultWords.includes(tok.cleanWord)) {
          difficultWords.push(tok.cleanWord);
        }
      }
    });

    const ppm = Math.min(300, Math.round((correct * 60) / elapsedSeconds));
    const totalMarked = correct + difficulty;
    const accuracyPercent = totalMarked > 0 ? Math.round((correct / totalMarked) * 100) : 100;

    if (ppm >= GOAL_PPM) {
      playGentleSound('celebrate');
      setCelebrating(true);
      window.setTimeout(() => setCelebrating(false), 2200);
    } else if (correct > 0) {
      playGentleSound('success');
    }

    if (totalMarked === 0) {
      setSaveFeedback({
        type: 'ok',
        text: 'Nenhuma palavra foi marcada neste teste. Marque as palavras lidas para salvar no histórico!',
      });
      return;
    }

    setSavingResult(true);
    try {
      await onSaveTimedTest({
        bankId: selectedBank.id,
        bankName: selectedBank.name,
        category: selectedBank.category,
        letterStyle,
        durationSeconds: elapsedSeconds,
        wordsCorrect: correct,
        wordsWithDifficulty: difficulty,
        ppm,
        accuracyPercent,
        difficultWords,
      });
      setSaveFeedback({
        type: 'ok',
        text:
          gradeYear >= 2
            ? `✅ Leitura registrada no histórico de ${student.name}: ${accuracyPercent}% de precisão e ritmo observado de ${ppm} PPM!`
            : ppm >= GOAL_PPM
              ? `🏆 Incrível! Resultado salvo (${ppm} PPM • ${accuracyPercent}% de precisão) — Meta de 60 PPM alcançada!`
              : `✅ Resultado salvo no histórico de ${student.name}: ${ppm} PPM e ${accuracyPercent}% de precisão!`,
      });
    } catch (err) {
      setSaveFeedback({
        type: 'err',
        text: formatFriendlyError(err, 'Não foi possível salvar o resultado agora.'),
      });
    } finally {
      setSavingResult(false);
    }
  };

  const formattedClock = `00:${String(secondsLeft).padStart(2, '0')}`;
  const clockDisplay = secondsLeft === 60 ? '01:00' : formattedClock;
  const ppmGoalPct =
    gradeYear >= 2
      ? Math.min(100, stats.accuracyPercent)
      : Math.min(100, Math.round((stats.ppm / GOAL_PPM) * 100));
  const milestone = getPpmMilestone(stats.ppm, gradeYear, stats.accuracyPercent);
  const currentToken = tokens[cursorIndex];

  const isMultiWordCategory =
    selectedBank?.category === 'frases_curtas' || selectedBank?.category === 'pequenos_textos';

  return (
    <div className="space-y-5 sm:space-y-6">
      <ConfettiBurst active={celebrating} calmMode={student.inclusiveSettings.highContrast} />

      {/* Header Banner */}
      <section className="rounded-[2rem] border-2 border-violet-300 bg-gradient-to-br from-violet-100 via-white to-amber-50 p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 space-y-1.5">
            <span className="inline-flex flex-wrap items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-extrabold text-violet-900">
              <Timer className="h-3.5 w-3.5" />
              {gradeYear === 1
                ? 'Treino de Fluência Leitora • Meta 60 PPM • SAEB / CNCA (PARC • H07–H10) • BNCC EF12LP01 / EF01LP12 / EF01LP16'
                : `Fluência Leitora Multifatorial • ${gradeYear}º Ano (Precisão, Ritmo, Pontuação & Expressividade)`}
            </span>
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              ⏱️ {gradeYear === 1 ? 'Desafio de Leitura' : `Oficina de Fluência (${gradeYear}º Ano)`} — {student.name}
            </h2>
            <p className="max-w-2xl text-xs font-bold text-slate-600 sm:text-sm">
              {gradeYear === 1 ? (
                <>
                  Escolha o nível, aperte <strong>Iniciar (1 minuto)</strong> e marque cada palavra
                  lida corretamente ou com dificuldade para acompanhar a evolução rumo à meta de{' '}
                  <strong>60 palavras por minuto</strong>!
                </>
              ) : (
                <>
                  Escolha o banco de palavras, frases ou textos do <strong>{gradeYear}º ano</strong>,
                  pratique a leitura em voz alta com <strong>precisão, ritmo e expressividade</strong>{' '}
                  (o ritmo em PPM é apenas indicador complementar, sem meta fixa obrigatória).
                </>
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:shrink-0">
            <div className="rounded-2xl border-2 border-amber-200 bg-white px-4 py-2.5 text-center shadow-xs">
              <p className="text-[10px] font-extrabold uppercase text-amber-800">
                {gradeYear === 1 ? 'Recorde' : 'Ritmo obs.'}
              </p>
              <p className="font-display text-2xl font-bold text-amber-600">{bestPpm} PPM</p>
            </div>
            <div className="rounded-2xl border-2 border-emerald-200 bg-white px-4 py-2.5 text-center shadow-xs">
              <p className="text-[10px] font-extrabold uppercase text-emerald-800">Precisão</p>
              <p className="font-display text-2xl font-bold text-emerald-700">
                {studentTests.length > 0 ? `${avgAccuracy}%` : '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Pedagogical Category Selector */}
        <div className="mt-5 space-y-2.5">
          <p className="text-xs font-extrabold text-slate-700">
            1. Escolha a categoria / nível de leitura ({gradeYear}º ano):
          </p>
          <div className="flex flex-wrap gap-2">
            {visibleCategories.map((cat) => {
              const count = activeBanks.filter((b) => b.category === cat).length;
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  disabled={count === 0}
                  onClick={() => handleSelectCategory(cat)}
                  className={`min-h-[40px] rounded-2xl px-3.5 py-2 text-xs font-extrabold transition active:scale-95 disabled:opacity-40 ${
                    active
                      ? 'bg-violet-600 text-white shadow-sm'
                      : 'border-2 border-violet-200 bg-white text-violet-950 hover:bg-violet-50'
                  }`}
                >
                  {READING_BANK_CATEGORY_LABELS[cat].emoji}{' '}
                  {READING_BANK_CATEGORY_LABELS[cat].shortLabel}
                  {count > 1 ? ` (${count})` : ''}
                </button>
              );
            })}
          </div>

          {banksInCategory.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-extrabold text-slate-700">Banco ativo:</span>
              <select
                value={selectedBank?.id || ''}
                onChange={(e) => handleSelectBank(e.target.value)}
                className="min-h-[38px] rounded-xl border-2 border-violet-200 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-800"
              >
                {banksInCategory.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.items.length} itens)
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </section>

      {/* Letter Style (EF01LP11) & Reading Direction Guide (EF01LP01/EF01LP12) */}
      <LetterStyleBar
        letterStyle={letterStyle}
        onChangeLetterStyle={onChangeLetterStyle}
        showReadingGuides={showReadingGuides}
        onToggleReadingGuides={onToggleReadingGuides}
      />

      {showReadingGuides && (
        <ReadingDirectionGuide
          showVertical={isMultiWordCategory}
          letterStyle={letterStyle}
        />
      )}

      {/* Main Timed Fluency Arena */}
      {selectedBank ? (
        <section className="rounded-[2rem] border-2 border-amber-300 bg-white p-4 shadow-md sm:p-6">
          {/* Timer + Live Metrics Bar */}
          <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <div
                className={`flex min-w-[120px] items-center justify-center gap-2 rounded-3xl border-2 px-5 py-3 font-display text-3xl font-bold shadow-inner sm:text-4xl ${
                  secondsLeft <= 5 && phase === 'running'
                    ? 'border-rose-400 bg-rose-50 text-rose-700'
                    : secondsLeft <= 15 && phase === 'running'
                      ? 'border-amber-400 bg-amber-50 text-amber-800'
                      : 'border-emerald-300 bg-emerald-50 text-emerald-900'
                }`}
              >
                <Timer className="h-7 w-7 shrink-0" />
                <span>{clockDisplay}</span>
              </div>

              <div className="space-y-1">
                <p className="font-display text-base font-bold text-slate-900 sm:text-lg">
                  {selectedBank.name}
                </p>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
                  <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-slate-700">
                    {tokens.length} palavras no banco
                  </span>
                  {selectedBank.bnccCodes.slice(0, 4).map((code) => (
                    <span
                      key={code}
                      className="rounded-lg bg-amber-100 px-2 py-0.5 text-amber-950"
                    >
                      {code}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Timer Controls */}
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              {phase === 'ready' || phase === 'finished' ? (
                <button
                  type="button"
                  onClick={startTest}
                  className="btn-playful col-span-2 inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-emerald-700 sm:col-span-1"
                >
                  <Play className="h-5 w-5 fill-white" />
                  <span>{phase === 'finished' ? 'Novo Teste (60s)' : 'Iniciar 60 Segundos'}</span>
                </button>
              ) : phase === 'running' ? (
                <button
                  type="button"
                  onClick={() => setPhase('paused')}
                  className="btn-playful inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-500 px-5 py-3 text-sm font-extrabold text-white hover:bg-amber-600"
                >
                  <Pause className="h-5 w-5" />
                  <span>Pausar</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setPhase('running')}
                  className="btn-playful inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white hover:bg-emerald-700"
                >
                  <Play className="h-5 w-5 fill-white" />
                  <span>Retomar</span>
                </button>
              )}

              {(phase === 'running' || phase === 'paused') && (
                <button
                  type="button"
                  onClick={() => void finishAndPersist()}
                  className="btn-playful inline-flex items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 py-3 text-sm font-extrabold text-white hover:bg-violet-700"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Finalizar & Salvar</span>
                </button>
              )}

              {phase !== 'ready' && (
                <button
                  type="button"
                  onClick={resetTest}
                  className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reiniciar</span>
                </button>
              )}
            </div>
          </div>

          {/* Playful Rocket Progress Meter toward 60 PPM */}
          <div className="mt-4 rounded-3xl border border-amber-200 bg-gradient-to-r from-amber-50 via-white to-emerald-50 p-4">
            <div className="grid grid-cols-2 gap-2.5 text-center sm:grid-cols-4">
              <div className="rounded-2xl bg-white p-2.5 shadow-2xs">
                <p className="text-[10px] font-extrabold uppercase text-slate-500">Corretas</p>
                <p className="font-display text-2xl font-bold text-emerald-700">{stats.correct}</p>
              </div>
              <div className="rounded-2xl bg-white p-2.5 shadow-2xs">
                <p className="text-[10px] font-extrabold uppercase text-slate-500">Dificuldade</p>
                <p className="font-display text-2xl font-bold text-amber-600">{stats.difficulty}</p>
              </div>
              <div className="rounded-2xl bg-white p-2.5 shadow-2xs">
                <p className="text-[10px] font-extrabold uppercase text-slate-500">Velocidade</p>
                <p className="font-display text-2xl font-bold text-violet-700">{stats.ppm} PPM</p>
              </div>
              <div className="rounded-2xl bg-white p-2.5 shadow-2xs">
                <p className="text-[10px] font-extrabold uppercase text-slate-500">Precisão</p>
                <p className="font-display text-2xl font-bold text-sky-700">
                  {stats.accuracyPercent}%
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                <span className="text-slate-700">
                  {gradeYear === 1 ? (
                    <>
                      🚀 Rumo à meta do 1º ano: <strong>{GOAL_PPM} PPM</strong>
                    </>
                  ) : (
                    <>
                      🌟 Precisão da leitura ({gradeYear}º ano — ritmo em PPM complementar, sem meta fixa)
                    </>
                  )}
                </span>
                <span className="text-emerald-800">
                  {gradeYear === 1 ? `${ppmGoalPct}% da meta` : `${stats.accuracyPercent}% precisão`}
                </span>
              </div>
              <div className="h-4 w-full overflow-hidden rounded-full bg-slate-200/80 p-0.5 shadow-inner">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    (gradeYear === 1 ? stats.ppm >= GOAL_PPM : stats.accuracyPercent >= 85)
                      ? 'bg-gradient-to-r from-emerald-400 via-teal-500 to-amber-400'
                      : 'bg-gradient-to-r from-amber-400 via-orange-400 to-violet-500'
                  }`}
                  style={{ width: `${Math.max(4, ppmGoalPct)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Active Focus Card for 1-Tap Teacher / Parent Marking */}
          {(phase === 'running' || phase === 'paused') && currentToken && (
            <div className="mt-5 rounded-3xl border-2 border-sky-300 bg-gradient-to-br from-sky-50 via-white to-amber-50 p-5 text-center shadow-xs">
              <p className="text-xs font-extrabold uppercase tracking-wide text-sky-800">
                Palavra em foco ({cursorIndex + 1} de {tokens.length})
              </p>
              <div
                className={`mt-3 break-words text-4xl font-bold text-slate-900 sm:text-5xl lg:text-6xl ${letterClass}`}
              >
                {formatLiteracyText(currentToken.word, letterStyle)}
              </div>
              {currentToken.syllables && (
                <p className={`mt-2 text-base font-extrabold text-sky-700 sm:text-lg ${letterClass}`}>
                  {formatLiteracyText(currentToken.syllables, letterStyle)}
                </p>
              )}

              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => markCurrentAndAdvance('correct')}
                  className="btn-playful inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-base font-extrabold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Leu Certinho ✓</span>
                </button>
                <button
                  type="button"
                  onClick={() => markCurrentAndAdvance('difficulty')}
                  className="btn-playful inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-amber-500 px-5 py-3 text-base font-extrabold text-white hover:bg-amber-600"
                >
                  <AlertTriangle className="h-5 w-5" />
                  <span>Com Dificuldade</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    speakAsTeacher(currentToken.cleanWord, {
                      slow: student.inclusiveSettings.slowSpeech,
                      promptKey: currentToken.promptKey,
                      voiceClips,
                    })
                  }
                  className="btn-playful inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border-2 border-sky-300 bg-white px-4 py-3 text-sm font-extrabold text-sky-900 hover:bg-sky-50"
                >
                  <Volume2 className="h-5 w-5 text-sky-600" />
                  <span>Ouvir Palavra</span>
                </button>
              </div>
            </div>
          )}

          {/* Post-test Result Celebration Card */}
          {phase === 'finished' && (
            <div className="mt-5 animate-pop-in space-y-4 rounded-3xl border-2 border-emerald-300 bg-gradient-to-br from-emerald-50 via-white to-amber-50 p-5 text-center">
              <div className="text-5xl">{milestone.emoji}</div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-extrabold ${milestone.badgeClass}`}
              >
                <Trophy className="h-4 w-4" />
                {milestone.title}
              </span>
              <p className="mx-auto max-w-lg text-sm font-bold text-slate-700">
                {milestone.subtitle}
              </p>

              {savingResult && (
                <p className="text-xs font-bold text-amber-700">Salvando resultado na nuvem...</p>
              )}

              {saveFeedback && (
                <div
                  role={saveFeedback.type === 'err' ? 'alert' : 'status'}
                  className={`mx-auto max-w-xl break-words rounded-2xl border px-4 py-2.5 text-xs font-bold ${
                    saveFeedback.type === 'err'
                      ? 'border-rose-200 bg-rose-50 text-rose-900'
                      : 'border-emerald-200 bg-white text-emerald-900'
                  }`}
                >
                  {saveFeedback.text}
                </div>
              )}

              {stats.difficultWords.length > 0 && (
                <div className="mx-auto max-w-xl rounded-2xl border border-amber-200 bg-white p-4 text-left">
                  <p className="text-xs font-extrabold text-amber-950">
                    🔊 Palavras para praticar com calma (toque para ouvir):
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {stats.difficultWords.map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() =>
                          speakAsTeacher(w, {
                            slow: true,
                            voiceClips,
                          })
                        }
                        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-950 hover:bg-amber-100 ${letterClass}`}
                      >
                        <Volume2 className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                        <span>{formatLiteracyText(w, letterStyle)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Full Reading Sheet — Direct Tap Marking (Words or Spaced Sentences/Texts) */}
          <div className="mt-5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-600">
              <span>
                {phase === 'ready'
                  ? 'Prévia do banco selecionado (aperte Iniciar para marcar durante a leitura):'
                  : 'Toque direto em qualquer palavra para alternar: Verde (certa) → Laranja (dificuldade) → Limpar'}
              </span>
              <span className="inline-flex items-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1 text-emerald-700">● Certa</span>
                <span className="inline-flex items-center gap-1 text-amber-700">● Dificuldade</span>
              </span>
            </div>

            {isMultiWordCategory ? (
              <div className="space-y-3 rounded-3xl border-2 border-slate-200 bg-slate-50/60 p-3.5 sm:p-5">
                {selectedBank.items.map((item, itemIdx) => {
                  const itemTokens = tokens
                    .map((t, globalIdx) => ({ token: t, globalIdx }))
                    .filter((entry) => entry.token.itemIndex === itemIdx);

                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs"
                    >
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-slate-500">
                          {item.genre ? `${item.genre} • ` : ''}#{itemIdx + 1}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              startGuidedReading(
                                item,
                                itemTokens.map(({ token }) => token.word)
                              )
                            }
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                              guidedReadingItemId === item.id
                                ? 'bg-violet-600 text-white shadow-2xs'
                                : 'bg-violet-100 text-violet-950 hover:bg-violet-200'
                            }`}
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            {guidedReadingItemId === item.id ? 'Parar Guia' : 'Leitura Guiada'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              stopGuidedReading();
                              speakAsTeacher(item.text, {
                                slow: student.inclusiveSettings.slowSpeech,
                                promptKey: item.promptKey,
                                voiceClips,
                              });
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-extrabold text-amber-950 hover:bg-amber-200"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                            Ouvir
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {itemTokens.map(({ token, globalIdx }, localWordIdx) => {
                          const mark = marks[token.key] || 'unmarked';
                          const isCurrent =
                            (phase === 'running' || phase === 'paused') && globalIdx === cursorIndex;
                          const isGuidedActive =
                            guidedReadingItemId === item.id && guidedWordIdx === localWordIdx;
                          const isGuidedRead =
                            guidedReadingItemId === item.id &&
                            guidedWordIdx > localWordIdx &&
                            localWordIdx >= 0;
                          return (
                            <button
                              key={token.key}
                              type="button"
                              disabled={phase === 'ready' && guidedReadingItemId !== item.id}
                              onClick={() => {
                                if (phase !== 'ready') {
                                  cycleTokenMark(globalIdx);
                                }
                              }}
                              className={`min-h-[44px] rounded-xl border-2 px-3 py-1.5 text-lg font-bold transition-all sm:text-xl ${letterClass} ${
                                isGuidedActive
                                  ? 'scale-110 border-amber-500 bg-amber-200 text-slate-950 shadow-md ring-4 ring-amber-200'
                                  : isGuidedRead
                                    ? 'border-violet-300 bg-violet-50 text-violet-950'
                                    : mark === 'correct'
                                      ? 'border-emerald-500 bg-emerald-100 text-emerald-950'
                                      : mark === 'difficulty'
                                        ? 'border-amber-500 bg-amber-100 text-amber-950'
                                        : isCurrent
                                          ? 'border-sky-500 bg-sky-50 text-slate-900 ring-2 ring-sky-200'
                                          : 'border-slate-200 bg-white text-slate-900 hover:border-sky-300'
                              }`}
                            >
                              {formatLiteracyText(token.word, letterStyle)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                {tokens.map((token, idx) => {
                  const mark = marks[token.key] || 'unmarked';
                  const isCurrent =
                    (phase === 'running' || phase === 'paused') && idx === cursorIndex;
                  return (
                    <button
                      key={token.key}
                      type="button"
                      disabled={phase === 'ready'}
                      onClick={() => cycleTokenMark(idx)}
                      className={`flex min-h-[58px] flex-col items-center justify-center rounded-2xl border-2 px-3 py-2.5 text-center text-lg font-bold transition sm:text-xl ${letterClass} ${
                        mark === 'correct'
                          ? 'border-emerald-500 bg-emerald-100 text-emerald-950 shadow-2xs'
                          : mark === 'difficulty'
                            ? 'border-amber-500 bg-amber-100 text-amber-950 shadow-2xs'
                            : isCurrent
                              ? 'border-sky-500 bg-sky-50 text-slate-900 ring-2 ring-sky-200'
                              : 'border-slate-200 bg-white text-slate-900 hover:border-sky-300'
                      }`}
                    >
                      <span>{formatLiteracyText(token.word, letterStyle)}</span>
                      {mark !== 'unmarked' && (
                        <span className="mt-0.5 font-sans text-[10px] font-extrabold normal-case">
                          {mark === 'correct' ? '✓ Certa' : '⚠ Dificuldade'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      ) : (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm font-bold text-slate-500">
          Nenhum banco de leitura ativo no momento. Ative um banco no Painel da Professora.
        </div>
      )}

      {/* Timed Fluency History for Student */}
      <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 sm:text-xl">
              <Award className="h-5 w-5 text-violet-600" />
              Histórico de Fluência Cronometrada ({studentTests.length})
            </h3>
            <p className="text-xs font-semibold text-slate-500">
              Acompanhe o crescimento de {student.name} em direção à meta de 60 palavras por minuto.
            </p>
          </div>
          {bestPpm >= GOAL_PPM && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
              <Sparkles className="h-3.5 w-3.5" />
              Meta 60 PPM atingida!
            </span>
          )}
        </div>

        {studentTests.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-center text-xs font-semibold text-slate-500">
            Nenhum teste cronometrado salvo ainda para {student.name}. Faça o primeiro treino de 1
            minuto acima!
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {studentTests.slice(0, 10).map((t) => {
              const canDelete =
                Boolean(onDeleteTimedTest) &&
                (t.ownerId === currentUserUid || t.parentUid === currentUserUid);

              return (
                <div
                  key={t.id}
                  className={`rounded-2xl border-2 p-4 text-xs ${
                    t.goalMet
                      ? 'border-emerald-300 bg-emerald-50/50'
                      : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-violet-900 shadow-2xs">
                        {READING_BANK_CATEGORY_LABELS[t.category].emoji}{' '}
                        {READING_BANK_CATEGORY_LABELS[t.category].label}
                      </span>
                      <p className="am-safe-text mt-1 font-display text-sm font-bold text-slate-900">
                        {t.bankName}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500">
                        {new Date(t.createdAt).toLocaleDateString('pt-BR')} • {t.durationSeconds}s
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <div className="text-right">
                        <p className="font-display text-xl font-bold text-violet-800">
                          {t.ppm} PPM
                        </p>
                        <p className="text-[11px] font-extrabold text-emerald-700">
                          {t.accuracyPercent}% precisão
                        </p>
                      </div>
                      {canDelete && onDeleteTimedTest && (
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm('Remover este registro de fluência do histórico?'))
                              return;
                            await onDeleteTimedTest(t.id);
                          }}
                          title="Excluir registro"
                          className="rounded-xl p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                    <span className="rounded-lg bg-white px-2 py-0.5 text-emerald-800">
                      ✓ {t.wordsCorrect} certas
                    </span>
                    <span className="rounded-lg bg-white px-2 py-0.5 text-amber-800">
                      ⚠ {t.wordsWithDifficulty} com dificuldade
                    </span>
                    {t.goalMet && (
                      <span className="rounded-lg bg-emerald-600 px-2 py-0.5 text-white">
                        🏆 Meta 60 PPM!
                      </span>
                    )}
                  </div>

                  {t.difficultWords.length > 0 && (
                    <p className="mt-2 break-words text-[11px] font-semibold text-slate-600">
                      Revisar: <strong>{t.difficultWords.join(', ')}</strong>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
