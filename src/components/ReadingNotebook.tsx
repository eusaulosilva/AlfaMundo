import { useState } from 'react';
import { BookOpen, CheckCircle2, Sparkles, Star, Volume2 } from 'lucide-react';
import { READING_NOTEBOOK_DAYS } from '../data/curriculum';
import { playGentleSound, speakAsTeacher } from '../lib/speech';
import type { ReadingEntry, StudentProfile, VoiceClip } from '../types/alfamundo';

interface ReadingNotebookProps {
  student: StudentProfile;
  todayKey: string;
  todayEntry: ReadingEntry | undefined;
  allEntries: ReadingEntry[];
  voiceClips: Record<string, VoiceClip>;
  onToggleWord: (word: string, nextWords: string[], earnedNewStar: boolean) => Promise<void>;
}

export function ReadingNotebook({
  student,
  todayKey,
  todayEntry,
  allEntries,
  voiceClips,
  onToggleWord,
}: ReadingNotebookProps) {
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [savingWord, setSavingWord] = useState<string | null>(null);
  const notebookDay = READING_NOTEBOOK_DAYS[selectedDayIdx];
  const completedSet = new Set(todayEntry?.completedWords || []);
  const completedCount = notebookDay.words.filter((w) => completedSet.has(w.word)).length;

  const studentHistory = allEntries.filter((e) => e.studentId === student.id).slice(0, 7);

  const handleToggle = async (word: string) => {
    setSavingWord(word);
    try {
      const exists = completedSet.has(word);
      const currentList = todayEntry?.completedWords || [];
      const nextWords = exists
        ? currentList.filter((w) => w !== word)
        : Array.from(new Set([...currentList, word])).slice(0, 10);

      if (!exists) {
        playGentleSound(nextWords.length === 10 ? 'celebrate' : 'success');
      }
      await onToggleWord(word, nextWords, !exists);
    } finally {
      setSavingWord(null);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-amber-50 p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
              <BookOpen className="h-3.5 w-3.5" />
              Caderno de Leitura Fônico • Plano de Curso 1º Ano ({notebookDay.cncaCycle})
            </span>
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              10 Palavras Diárias de {student.name}
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Sequência cumulativa do Método Fônico: <strong>{notebookDay.phonicFocus}</strong> ({todayKey}).
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white px-5 py-3 shadow-xs">
            <div className="text-3xl">📓</div>
            <div>
              <p className="text-xs font-bold text-slate-500">Progresso de hoje</p>
              <p className="font-display text-2xl font-bold text-emerald-700">
                {completedCount}/10 palavras
              </p>
            </div>
          </div>
        </div>

        {/* Select bimester phonics notebook list */}
        <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {READING_NOTEBOOK_DAYS.map((day, idx) => (
            <button
              key={day.id}
              type="button"
              onClick={() => setSelectedDayIdx(idx)}
              className={`rounded-2xl px-4 py-2.5 text-left text-xs font-extrabold transition ${
                selectedDayIdx === idx
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'border border-emerald-200 bg-white text-emerald-900 hover:bg-emerald-50'
              }`}
            >
              <span className="block text-[10px] opacity-80">{day.cncaCycle}</span>
              <span>{day.title}</span>
            </button>
          ))}
        </div>

        {/* Progress bar */}
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-emerald-100">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${(completedCount / 10) * 100}%` }}
          />
        </div>
        {completedCount === 10 && (
          <div className="mt-3 flex items-center gap-2 rounded-2xl bg-amber-100 px-4 py-2.5 text-sm font-extrabold text-amber-900">
            <Sparkles className="h-4 w-4 text-amber-600" />
            Parabéns! Você leu todas as 10 palavras do caderno hoje!
          </div>
        )}
      </section>

      {/* 10 Daily Words Grid */}
      <section className="grid gap-3.5 sm:grid-cols-2">
        {notebookDay.words.map((item, idx) => {
          const isDone = completedSet.has(item.word);
          return (
            <div
              key={item.word}
              className={`flex items-center justify-between gap-3 rounded-3xl border-2 p-4 shadow-xs transition ${
                isDone
                  ? 'border-emerald-400 bg-emerald-50/70'
                  : 'border-amber-200/80 bg-white hover:border-amber-300'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-amber-50 text-3xl">
                  <span>{item.emoji}</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-extrabold text-slate-400">#{idx + 1}</span>
                    <h3 className="font-display text-xl font-bold tracking-wide text-slate-900">
                      {item.word}
                    </h3>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {item.syllables.map((syl, sIdx) => (
                      <span
                        key={`${item.word}-${sIdx}`}
                        className="rounded-lg bg-sky-100 px-2 py-0.5 text-xs font-extrabold text-sky-900"
                      >
                        {syl}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-500">{item.tip}</p>
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-2">
                <button
                  type="button"
                  onClick={() =>
                    speakAsTeacher(
                      `${item.word}. ${item.syllables.join(', ')}. ${item.word}.`,
                      {
                        slow: student.inclusiveSettings.slowSpeech,
                        promptKey: item.promptKey,
                        voiceClips,
                      }
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-extrabold text-amber-900 hover:bg-amber-200"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Ouvir
                </button>
                <button
                  type="button"
                  disabled={savingWord === item.word}
                  onClick={() => void handleToggle(item.word)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                    isDone
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'border-2 border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {isDone ? 'Lida!' : 'Já li (+1 ⭐)'}
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Recent Reading Log */}
      {studentHistory.length > 0 && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Registro de Conquistas do Caderno
          </h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {studentHistory.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-xs font-bold"
              >
                <span className="text-slate-700">{entry.dateKey}</span>
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  {entry.completedCount}/10 palavras
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
