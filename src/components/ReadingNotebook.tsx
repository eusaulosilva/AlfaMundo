import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Mic,
  Play,
  Sparkles,
  Square,
  Star,
  Timer,
  Trash2,
  Volume2,
} from 'lucide-react';
import { getReadingNotebookDaysForGrade } from '../data/multiYearActivities';
import { FLUENCY_LABELS } from '../data/pedagogy';
import {
  formatFriendlyError,
  formatLiteracyText,
  getLetterStyleClass,
  type LetterStyle,
} from '../lib/literacyFormat';
import { playFriendlyClick, playGentleSound, speakAsTeacher } from '../lib/speech';
import type {
  FluencyRecord,
  GradeYear,
  ReadingEntry,
  StudentProfile,
  VoiceClip,
} from '../types/alfamundo';
import { ConfettiBurst } from './ConfettiBurst';
import { LetterStyleBar } from './LetterStyleBar';
import { ReadingDirectionGuide } from './ReadingDirectionGuide';

interface ReadingNotebookProps {
  student: StudentProfile;
  gradeYear?: GradeYear;
  todayKey: string;
  todayEntry: ReadingEntry | undefined;
  allEntries: ReadingEntry[];
  fluencyRecords: FluencyRecord[];
  voiceClips: Record<string, VoiceClip>;
  currentUserUid?: string;
  letterStyle: LetterStyle;
  showReadingGuides: boolean;
  onChangeLetterStyle: (style: LetterStyle) => void;
  onToggleReadingGuides: () => void;
  onToggleWord: (word: string, nextWords: string[], earnedNewStar: boolean) => Promise<void>;
  onSaveFluencyRecording: (input: {
    notebookTitle: string;
    promptText: string;
    mimeType: string;
    audioDataUrl: string;
  }) => Promise<void>;
  onDeleteFluencyRecording?: (recordId: string) => Promise<void>;
  onOpenTimedFluency?: () => void;
}

export function ReadingNotebook({
  student,
  gradeYear = 1,
  todayKey,
  todayEntry,
  allEntries,
  fluencyRecords,
  voiceClips,
  currentUserUid,
  letterStyle,
  showReadingGuides,
  onChangeLetterStyle,
  onToggleReadingGuides,
  onToggleWord,
  onSaveFluencyRecording,
  onDeleteFluencyRecording,
  onOpenTimedFluency,
}: ReadingNotebookProps) {
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [savingWord, setSavingWord] = useState<string | null>(null);
  const [deletingAudioId, setDeletingAudioId] = useState<string | null>(null);
  const [celebrating, setCelebrating] = useState(false);

  // Voice reading recorder state (Fluência Leitora)
  const [isRecording, setIsRecording] = useState(false);
  const [recorderMessage, setRecorderMessage] = useState<string | null>(null);
  const [recorderIsError, setRecorderIsError] = useState(false);
  const [savingAudio, setSavingAudio] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    setSelectedDayIdx(0);
  }, [gradeYear]);

  const notebookDays = getReadingNotebookDaysForGrade(gradeYear);
  const notebookDay = notebookDays[selectedDayIdx] || notebookDays[0];
  const completedSet = new Set(todayEntry?.completedWords || []);
  const completedCount = notebookDay.words.filter((w) => completedSet.has(w.word)).length;
  const letterClass = getLetterStyleClass(letterStyle);

  const studentHistory = allEntries.filter((e) => e.studentId === student.id).slice(0, 7);
  const studentFluency = fluencyRecords.filter((r) => r.studentId === student.id).slice(0, 3);
  const samplePromptWords = notebookDay.words
    .slice(0, 5)
    .map((w) => w.word)
    .join(' • ');
  const sampleSpacedSentence = notebookDay.words
    .slice(0, 5)
    .map((w) => w.word)
    .join(' ');

  const triggerCelebration = () => {
    setCelebrating(true);
    window.setTimeout(() => setCelebrating(false), 1900);
  };

  const handleToggle = async (word: string) => {
    setSavingWord(word);
    try {
      const exists = completedSet.has(word);
      const currentList = todayEntry?.completedWords || [];
      const nextWords = exists
        ? currentList.filter((w) => w !== word)
        : Array.from(new Set([...currentList, word])).slice(0, 10);

      if (!exists) {
        const hitTen = nextWords.length === 10;
        playGentleSound(hitTen ? 'celebrate' : 'success');
        if (hitTen) {
          triggerCelebration();
        }
      }
      await onToggleWord(word, nextWords, !exists);
    } finally {
      setSavingWord(null);
    }
  };

  const startReadingRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setRecorderIsError(true);
      setRecorderMessage('Este navegador não oferece suporte à gravação pelo microfone.');
      return;
    }

    try {
      setRecorderIsError(false);
      setRecorderMessage(
        '🎙️ Gravando! Leia com calma as palavras destacadas acima (até 12 segundos)...'
      );
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/mp4';

      const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 20000 });
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          if (!dataUrl || dataUrl.length > 350000) {
            setRecorderIsError(true);
            setRecorderMessage('Gravação um pouco longa. Tente gravar até 10 segundos!');
            return;
          }
          setSavingAudio(true);
          try {
            await onSaveFluencyRecording({
              notebookTitle: notebookDay.title,
              promptText: samplePromptWords,
              mimeType,
              audioDataUrl: dataUrl,
            });
            playGentleSound('celebrate');
            triggerCelebration();
            setRecorderIsError(false);
            setRecorderMessage(
              '🌟 Leitura enviada para a Professora Kátia! Você ganhou +2 estrelas pela coragem!'
            );
          } catch (err) {
            setRecorderIsError(true);
            setRecorderMessage(
              formatFriendlyError(
                err,
                'Não foi possível salvar a leitura agora. Atualize a página e tente novamente.'
              )
            );
          } finally {
            setSavingAudio(false);
          }
        };
        reader.readAsDataURL(blob);
      };

      recorderRef.current = recorder;
      setIsRecording(true);
      recorder.start();

      window.setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
          setIsRecording(false);
        }
      }, 12000);
    } catch {
      setRecorderIsError(true);
      setRecorderMessage('Permita o uso do microfone no navegador para gravar sua leitura.');
      setIsRecording(false);
    }
  };

  const stopReadingRecording = () => {
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <ConfettiBurst active={celebrating} calmMode={student.inclusiveSettings.highContrast} />

      <section className="rounded-[2rem] border-2 border-emerald-300 bg-gradient-to-br from-emerald-50 via-white to-amber-50 p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
              <BookOpen className="h-3.5 w-3.5" />
              Caderno de Leitura • {gradeYear}º Ano ({notebookDay.cncaCycle})
            </span>
            <h2 className={`text-2xl font-bold text-slate-900 sm:text-3xl ${letterClass}`}>
              {formatLiteracyText(`10 Palavras de ${student.name}`, letterStyle)}
            </h2>
            <p className="text-xs font-bold text-slate-600 sm:text-sm">
              {gradeYear === 1 ? 'Foco fônico' : 'Foco pedagógico'}: <strong>{notebookDay.phonicFocus}</strong> ({todayKey}).
            </p>
          </div>

          <div className="flex items-center gap-3 self-start rounded-2xl border-2 border-emerald-200 bg-white px-4 py-3 shadow-xs md:self-auto">
            <div className="text-3xl">📓</div>
            <div>
              <p className="text-[11px] font-extrabold text-slate-500">Leituras de hoje</p>
              <p className="font-display text-2xl font-bold text-emerald-700">
                {completedCount}/10 ⭐
              </p>
            </div>
          </div>
        </div>

        {/* Responsive bimester notebook selector: 2 cols mobile, 4 cols desktop */}
        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {notebookDays.map((day, idx) => (
            <button
              key={day.id}
              type="button"
              onClick={() => {
                playFriendlyClick();
                setSelectedDayIdx(idx);
              }}
              className={`min-h-[56px] rounded-2xl px-4 py-2.5 text-left text-xs font-extrabold transition active:scale-95 ${
                selectedDayIdx === idx
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'border-2 border-emerald-200 bg-white text-emerald-950 hover:bg-emerald-50'
              }`}
            >
              <span className="block text-[10px] opacity-80">{day.cncaCycle}</span>
              <span className="mt-0.5 block">{day.title}</span>
            </button>
          ))}
        </div>

        {/* Illustrated Progress Bar */}
        <div className="mt-4 space-y-1.5">
          <div className="h-4 overflow-hidden rounded-full bg-emerald-100 p-0.5 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-500 to-amber-400 transition-all duration-400"
              style={{ width: `${Math.max(4, (completedCount / 10) * 100)}%` }}
            />
          </div>
          {completedCount === 10 && (
            <div className="flex items-center gap-2 rounded-2xl bg-amber-100 px-4 py-2.5 text-sm font-extrabold text-amber-950">
              <Sparkles className="h-4 w-4 shrink-0 text-amber-600" />
              <span>🎉 Parabéns! Você leu todas as 10 palavras do caderno hoje!</span>
            </div>
          )}
        </div>
      </section>

      {/* BNCC EF01LP11 & EF01LP01 Controls */}
      <LetterStyleBar
        letterStyle={letterStyle}
        onChangeLetterStyle={onChangeLetterStyle}
        showReadingGuides={showReadingGuides}
        onToggleReadingGuides={onToggleReadingGuides}
      />

      {showReadingGuides && (
        <ReadingDirectionGuide sampleSentence={sampleSpacedSentence} letterStyle={letterStyle} />
      )}

      {/* Fluency Voice Recorder Card (Estudante + Pais -> Professora Kátia) */}
      <section className="overflow-hidden rounded-[2rem] border-2 border-sky-300 bg-gradient-to-r from-sky-50 via-white to-violet-50 p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-0.5 text-[11px] font-extrabold text-sky-900">
              <Mic className="h-3.5 w-3.5" />
              Leitura em Voz Alta • Fluência Leitora
            </span>
            <h3 className="font-display text-xl font-bold text-slate-900">
              Grave sua leitura para a Professora Kátia ouvir!
            </h3>
            <p className="text-xs font-bold text-slate-600 sm:text-sm">
              Leia devagar estas 5 palavras:{' '}
              <strong className={`text-base text-sky-950 ${letterClass}`}>
                {formatLiteracyText(samplePromptWords, letterStyle)}
              </strong>
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center md:shrink-0">
            {isRecording ? (
              <button
                type="button"
                onClick={stopReadingRecording}
                className="btn-playful inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-sm font-extrabold text-white hover:bg-rose-700 md:w-auto"
              >
                <Square className="h-4 w-4 fill-white" />
                <span>Parar e Enviar Leitura</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={savingAudio}
                onClick={() => void startReadingRecording()}
                className="btn-playful inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 px-5 py-3 text-sm font-extrabold text-white hover:bg-sky-700 disabled:opacity-60 md:w-auto"
              >
                <Mic className="h-5 w-5" />
                <span>{savingAudio ? 'Enviando...' : 'Gravar Minha Leitura (+2 ⭐)'}</span>
              </button>
            )}
            {onOpenTimedFluency && (
              <button
                type="button"
                onClick={() => {
                  playFriendlyClick();
                  onOpenTimedFluency();
                }}
                className="btn-playful inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-violet-300 bg-white px-4 py-3 text-sm font-extrabold text-violet-900 hover:bg-violet-50 md:w-auto"
              >
                <Timer className="h-5 w-5 text-violet-600" />
                <span>Treino 60 PPM</span>
              </button>
            )}
          </div>
        </div>

        {recorderMessage && (
          <div
            role={recorderIsError ? 'alert' : 'status'}
            className={`mt-3 overflow-hidden break-words rounded-2xl border-2 px-4 py-3 text-xs font-bold sm:text-sm ${
              recorderIsError
                ? 'border-rose-200 bg-rose-50 text-rose-900'
                : 'border-sky-200 bg-white text-sky-950'
            }`}
          >
            {recorderMessage}
          </div>
        )}

        {studentFluency.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {studentFluency.map((rec) => {
              const canDelete =
                Boolean(onDeleteFluencyRecording) &&
                (rec.ownerId === currentUserUid ||
                  rec.parentUid === currentUserUid ||
                  rec.fluencyLevel === 'pendente');

              return (
                <div
                  key={rec.id}
                  className="rounded-2xl border border-sky-200 bg-white p-3.5 text-xs shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate font-extrabold text-slate-800">
                      {rec.notebookTitle}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const audio = new Audio(rec.audioDataUrl);
                          void audio.play().catch(() => undefined);
                        }}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-900 hover:bg-sky-200"
                      >
                        <Play className="h-3.5 w-3.5 fill-sky-800" />
                        Ouvir
                      </button>
                      {canDelete && onDeleteFluencyRecording && (
                        <button
                          type="button"
                          disabled={deletingAudioId === rec.id}
                          onClick={async () => {
                            if (!window.confirm('Apagar esta gravação de leitura?')) return;
                            setDeletingAudioId(rec.id);
                            try {
                              await onDeleteFluencyRecording(rec.id);
                              setRecorderIsError(false);
                              setRecorderMessage('Gravação removida.');
                            } catch (err) {
                              setRecorderIsError(true);
                              setRecorderMessage(
                                formatFriendlyError(err, 'Não foi possível apagar esta gravação agora.')
                              );
                            } finally {
                              setDeletingAudioId(null);
                            }
                          }}
                          title="Apagar áudio"
                          aria-label="Apagar áudio gravado"
                          className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-2 text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-1.5 text-[11px] font-bold text-emerald-700">
                    {FLUENCY_LABELS[rec.fluencyLevel]}
                  </p>
                  {rec.teacherFeedback && (
                    <p className="mt-1.5 break-words rounded-xl bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-950">
                      💌 Profª: "{rec.teacherFeedback}"
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 10 Daily Words Grid — Responsive stacking on narrow phones */}
      <section className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {notebookDay.words.map((item, idx) => {
          const isDone = completedSet.has(item.word);
          return (
            <div
              key={item.word}
              className={`flex flex-col justify-between gap-3 rounded-3xl border-2 p-4 shadow-xs transition sm:flex-row sm:items-center ${
                isDone
                  ? 'border-emerald-400 bg-emerald-50/75'
                  : 'border-amber-200 bg-white hover:border-amber-300'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-15 w-15 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-3xl shadow-inner">
                  <span>{item.emoji}</span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-extrabold text-slate-400">#{idx + 1}</span>
                    <h3 className={`text-2xl font-bold text-slate-900 ${letterClass}`}>
                      {formatLiteracyText(item.word, letterStyle)}
                    </h3>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {item.syllables.map((syl, sIdx) => (
                      <span
                        key={`${item.word}-${sIdx}`}
                        className={`rounded-xl bg-sky-100 px-2.5 py-0.5 text-sm font-extrabold text-sky-950 ${letterClass}`}
                      >
                        {formatLiteracyText(syl, letterStyle)}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-500">{item.tip}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:flex-col sm:items-end">
                <button
                  type="button"
                  onClick={() =>
                    speakAsTeacher(
                      `${item.word.toLowerCase()}. Em sílabas: ${item.syllables.join(', ')}. ${item.word.toLowerCase()}.`,
                      {
                        slow: student.inclusiveSettings.slowSpeech,
                        promptKey: item.promptKey,
                        voiceClips,
                      }
                    )
                  }
                  className="btn-playful inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl bg-amber-100 px-3.5 py-2 text-xs font-extrabold text-amber-950 hover:bg-amber-200"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Ouvir</span>
                </button>
                <button
                  type="button"
                  disabled={savingWord === item.word}
                  onClick={() => void handleToggle(item.word)}
                  className={`btn-playful inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-extrabold ${
                    isDone
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'border-2 border-emerald-400 bg-white text-emerald-900 hover:bg-emerald-50'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{isDone ? 'Lida! ✓' : 'Já li (+1 ⭐)'}</span>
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
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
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
