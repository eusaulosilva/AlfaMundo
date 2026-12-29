import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Sparkles, Star, Volume2, X } from 'lucide-react';
import {
  LETTER_QUESTIONS,
  SYLLABLE_QUESTIONS,
  WORD_EXERCISES,
  type ChoiceQuestion,
} from '../data/curriculum';
import { getMissionsForGrade } from '../lib/missionEngine';
import { formatLiteracyText, getLetterStyleClass, type LetterStyle } from '../lib/literacyFormat';
import { playFriendlyClick, playGentleSound, speakAsTeacher, stopSpeaking } from '../lib/speech';
import type { GradeYear, StudentProfile, VoiceClip } from '../types/alfamundo';
import { ConfettiBurst } from './ConfettiBurst';

interface DailyChallengeModalProps {
  student: StudentProfile;
  gradeYear?: GradeYear;
  todayKey: string;
  voiceClips: Record<string, VoiceClip>;
  letterStyle: LetterStyle;
  onCompleteDaily: (bonusStars: number) => Promise<void>;
  onClose: () => void;
}

function hashDateSeed(dateKey: string, studentId: string): number {
  const str = `${dateKey}:${studentId}`;
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function buildDailyMiniChallenge(
  dateKey: string,
  studentId: string,
  gradeYear: GradeYear = 1
): ChoiceQuestion[] {
  const seed = hashDateSeed(dateKey, `${studentId}:${gradeYear}`);
  if (gradeYear === 1) {
    const legacySeed = hashDateSeed(dateKey, studentId);
    const wordChoicePool = WORD_EXERCISES.filter((q): q is ChoiceQuestion => q.kind === 'choice');
    const q1 = LETTER_QUESTIONS[legacySeed % LETTER_QUESTIONS.length];
    const q2 = SYLLABLE_QUESTIONS[(legacySeed >> 3) % SYLLABLE_QUESTIONS.length];
    const q3 = wordChoicePool[(legacySeed >> 6) % wordChoicePool.length];
    return [q1, q2, q3];
  }

  const gradePool: ChoiceQuestion[] = [];
  for (const mission of getMissionsForGrade(gradeYear)) {
    for (const q of mission.questions) {
      if (q.kind === 'multipla_escolha' && q.options && q.options.length >= 2 && q.expectedAnswer) {
        gradePool.push({
          id: `daily_${q.id}`,
          kind: 'choice',
          territory: 'castelo',
          bimester: mission.bimester,
          bnccCode: mission.bnccCodes[0] || 'EF35LP01',
          saebCode: 'H10',
          categoryLabel: `${gradeYear}º Ano • Desafio Diário`,
          difficulty: 2,
          emoji: '✨',
          word: mission.title,
          topicTag: `${gradeYear}º ano`,
          prompt: mission.baseText ? `[${mission.baseText.title}] ${q.prompt}` : q.prompt,
          spokenPrompt: q.spokenPrompt || q.prompt,
          promptKey: `daily_${q.id}`,
          options: q.options,
          correctAnswer: q.expectedAnswer,
          hint: q.adaptedHint || q.feedback,
        });
      }
    }
  }

  if (gradePool.length >= 3) {
    const idx1 = seed % gradePool.length;
    const idx2 = (idx1 + 1 + ((seed >> 3) % Math.max(1, gradePool.length - 1))) % gradePool.length;
    const idx3 = (idx2 + 1 + ((seed >> 6) % Math.max(1, gradePool.length - 2))) % gradePool.length;
    const picked = [gradePool[idx1], gradePool[idx2], gradePool[idx3]];
    if (new Set(picked.map((p) => p.id)).size === 3) {
      return picked;
    }
    return gradePool.slice(0, 3);
  }

  const fallbackSeed = hashDateSeed(dateKey, studentId);
  const wordChoicePool = WORD_EXERCISES.filter((q): q is ChoiceQuestion => q.kind === 'choice');
  return [
    LETTER_QUESTIONS[fallbackSeed % LETTER_QUESTIONS.length],
    SYLLABLE_QUESTIONS[(fallbackSeed >> 3) % SYLLABLE_QUESTIONS.length],
    wordChoicePool[(fallbackSeed >> 6) % wordChoicePool.length],
  ];
}

export function getDailyChallengeStorageKey(studentId: string, todayKey: string): string {
  return `alfamundo_daily_done_${studentId}_${todayKey}`;
}

export function DailyChallengeModal({
  student,
  gradeYear = 1,
  todayKey,
  voiceClips,
  letterStyle,
  onCompleteDaily,
  onClose,
}: DailyChallengeModalProps) {
  const questions = useMemo(
    () => buildDailyMiniChallenge(todayKey, student.id, gradeYear),
    [todayKey, student.id, gradeYear]
  );
  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'success' | 'hint'>('idle');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);

  const timersRef = useRef<number[]>([]);
  const mountedRef = useRef(true);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimers();
      stopSpeaking();
    };
  }, []);

  const current = !finished ? questions[step] : undefined;
  const letterClass = getLetterStyleClass(letterStyle);

  useEffect(() => {
    if (finished || !current || !student.inclusiveSettings.autoRead) return undefined;
    const t = window.setTimeout(() => {
      if (!mountedRef.current) return;
      speakAsTeacher(current.spokenPrompt, {
        slow: student.inclusiveSettings.slowSpeech,
        promptKey: current.promptKey,
        voiceClips,
      });
    }, 260);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, finished, current?.id]);

  const handleSelect = (opt: string) => {
    if (!current || feedback === 'success') return;
    if (opt === current.correctAnswer) {
      clearTimers();
      playGentleSound('success');
      const praise = `Muito bem! Resposta certa: ${current.correctAnswer}!`;
      setFeedback('success');
      setFeedbackMsg(praise);

      let done = false;
      const advance = async () => {
        if (done || !mountedRef.current) return;
        done = true;
        if (step + 1 < questions.length) {
          setFeedback('idle');
          setFeedbackMsg('');
          setStep((s) => s + 1);
        } else {
          playGentleSound('celebrate');
          setFinished(true);
          try {
            window.localStorage.setItem(getDailyChallengeStorageKey(student.id, todayKey), '1');
          } catch {
            // ignore
          }
          setSaving(true);
          try {
            await onCompleteDaily(3);
          } finally {
            if (mountedRef.current) setSaving(false);
          }
        }
      };

      const safety = window.setTimeout(() => void advance(), 9000);
      timersRef.current.push(safety);

      speakAsTeacher(praise, {
        slow: student.inclusiveSettings.slowSpeech,
        promptKey: 'praise_correct',
        voiceClips,
        onEnd: () => {
          const pause = window.setTimeout(() => void advance(), 380);
          timersRef.current.push(pause);
        },
      });
    } else {
      playGentleSound('try_again');
      setFeedback('hint');
      setFeedbackMsg(`Quase lá! Dica: ${current.hint}`);
      speakAsTeacher(`Quase lá! Tente de novo. ${current.hint}`, {
        slow: true,
        voiceClips,
      });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Desafio Diário da Lumi"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-5"
    >
      <ConfettiBurst active={finished || feedback === 'success'} calmMode={student.inclusiveSettings.highContrast} />

      <div className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-[2rem] border-2 border-amber-300 bg-white p-5 shadow-xl sm:p-6">
        <button
          type="button"
          onClick={() => {
            clearTimers();
            stopSpeaking();
            onClose();
          }}
          aria-label="Fechar desafio diário"
          className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 hover:bg-slate-200"
        >
          <X className="h-5 w-5" />
        </button>

        {finished ? (
          <div className="py-4 text-center">
            <img
              src="/mascote-lumi.png"
              alt="Lumi comemorando"
              className="mx-auto h-24 w-24 object-contain animate-float-slow"
            />
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-extrabold text-emerald-800">
              <Sparkles className="h-3.5 w-3.5" />
              Desafio de Hoje Concluído!
            </span>
            <h3 className={`mt-3 text-2xl font-bold text-slate-900 sm:text-3xl ${letterClass}`}>
              {formatLiteracyText(`Arrasou, ${student.name}!`, letterStyle)}
            </h3>
            <p className="mt-1.5 text-sm font-bold text-slate-600">
              Você completou os 3 desafios rápidos da Lumi hoje e ganhou <strong>+3 ⭐</strong> de bônus!
            </p>
            {saving && <p className="mt-2 text-xs font-bold text-amber-700">Salvando suas estrelas...</p>}
            <button
              type="button"
              onClick={() => {
                playFriendlyClick();
                onClose();
              }}
              className="btn-playful mt-5 inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-6 py-3 text-sm font-extrabold text-white hover:bg-amber-600"
            >
              <Star className="h-4 w-4 fill-white" />
              <span>Voltar ao Mapa</span>
            </button>
          </div>
        ) : current ? (
          <div className="space-y-4 text-center">
            <div className="flex items-center gap-2.5 text-left">
              <img src="/mascote-lumi.png" alt="Lumi" className="h-12 w-12 object-contain" />
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-amber-700">
                  ☀️ Desafio Diário da Lumi • {step + 1} de {questions.length}
                </p>
                <p className="text-xs font-bold text-slate-500">
                  {current.categoryLabel} • {current.bnccCode}
                </p>
              </div>
            </div>

            <div className="flex gap-1.5">
              {questions.map((q, idx) => (
                <div
                  key={q.id}
                  className={`h-2 flex-1 rounded-full ${
                    idx < step ? 'bg-emerald-500' : idx === step ? 'bg-amber-500' : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>

            <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
              {current.prompt}
            </h3>

            <button
              type="button"
              disabled={feedback === 'success'}
              onClick={() =>
                speakAsTeacher(current.spokenPrompt, {
                  slow: student.inclusiveSettings.slowSpeech,
                  promptKey: current.promptKey,
                  voiceClips,
                })
              }
              className="mx-auto flex h-28 w-28 flex-col items-center justify-center rounded-3xl border-2 border-amber-300 bg-amber-50 shadow-inner transition hover:scale-105"
            >
              <span className="text-5xl">{current.emoji}</span>
              <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-900">
                <Volume2 className="h-3.5 w-3.5" /> Ouvir
              </span>
            </button>

            <div className="grid grid-cols-3 gap-2.5">
              {current.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  disabled={feedback === 'success'}
                  onClick={() => handleSelect(opt)}
                  className={`btn-playful min-h-[56px] rounded-2xl border-2 border-sky-300 bg-sky-50 px-2 py-3 text-xl font-bold text-slate-900 hover:bg-sky-100 disabled:opacity-60 sm:text-2xl ${letterClass}`}
                >
                  {formatLiteracyText(opt, letterStyle)}
                </button>
              ))}
            </div>

            {feedback !== 'idle' && (
              <div
                className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-xs font-extrabold sm:text-sm ${
                  feedback === 'success'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-amber-300 bg-amber-50 text-amber-900'
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{feedbackMsg}</span>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
