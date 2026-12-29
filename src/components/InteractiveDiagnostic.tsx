import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import { getDiagnosticDecksForGrade } from '../data/multiYearActivities';
import {
  classifyPsychogenesis,
  DIAGNOSTIC_BNCC_CODES,
  DIAGNOSTIC_LEVEL_META,
  DIAGNOSTIC_LEVEL_ORDER,
  type DiagnosticDictationDeck,
} from '../lib/psychogenesisClassifier';
import { formatFriendlyError } from '../lib/literacyFormat';
import { playFriendlyClick, playGentleSound, speakAsTeacher, stopSpeaking } from '../lib/speech';
import type {
  BimesterNumber,
  DiagnosticHypothesis,
  DiagnosticSession,
  GradeYear,
  StudentProfile,
  VoiceClip,
} from '../types/alfamundo';
import { ChildKeyboard } from './ChildKeyboard';
import { ConfettiBurst } from './ConfettiBurst';

interface InteractiveDiagnosticProps {
  student: StudentProfile;
  gradeYear?: GradeYear;
  voiceClips: Record<string, VoiceClip>;
  sessions: DiagnosticSession[];
  currentUserUid?: string;
  isTeacherMode?: boolean;
  onSaveSession: (input: {
    bimester: BimesterNumber;
    semanticField: string;
    targetWords: {
      polissilaba: string;
      trissilaba: string;
      dissilaba: string;
      monossilaba: string;
    };
    targetSentence: string;
    wordsWritten: {
      polissilaba: string;
      trissilaba: string;
      dissilaba: string;
      monossilaba: string;
    };
    sentenceWritten: string;
    suggestedHypothesis: DiagnosticHypothesis;
    suggestedReason: string;
  }) => Promise<void>;
  onDeleteSession?: (sessionId: string) => Promise<void>;
  onExit?: () => void;
}

export function InteractiveDiagnostic({
  student,
  gradeYear = 1,
  voiceClips,
  sessions,
  currentUserUid,
  isTeacherMode = false,
  onSaveSession,
  onDeleteSession,
  onExit,
}: InteractiveDiagnosticProps) {
  const gradeDecks = useMemo(() => getDiagnosticDecksForGrade(gradeYear), [gradeYear]);
  const [selectedDeckId, setSelectedDeckId] = useState<string>(gradeDecks[0].id);
  const [stage, setStage] = useState<'intro' | 'dictation' | 'done'>('intro');
  const [stepIdx, setStepIdx] = useState<number>(0); // 0..3 = 4 words, 4 = sentence
  const [answers, setAnswers] = useState<{
    polissilaba: string;
    trissilaba: string;
    dissilaba: string;
    monossilaba: string;
    sentence: string;
  }>({
    polissilaba: '',
    trissilaba: '',
    dissilaba: '',
    monossilaba: '',
    sentence: '',
  });
  const [saving, setSaving] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [lastResult, setLastResult] = useState<{
    hypothesis: DiagnosticHypothesis;
    reason: string;
  } | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const [nativeKeyboardEnabled, setNativeKeyboardEnabled] = useState(gradeYear >= 2);

  useEffect(() => {
    setSelectedDeckId(gradeDecks[0].id);
    setStage('intro');
    setNativeKeyboardEnabled(gradeYear >= 2);
  }, [gradeDecks, gradeYear]);

  const deck: DiagnosticDictationDeck = useMemo(
    () => gradeDecks.find((d) => d.id === selectedDeckId) || gradeDecks[0],
    [gradeDecks, selectedDeckId]
  );

  const studentSessions = useMemo(
    () => sessions.filter((s) => s.studentId === student.id),
    [sessions, student.id]
  );

  const isSentenceStep = stepIdx === 4;
  const currentWordSpec = !isSentenceStep ? deck.words[stepIdx] : null;
  const currentFieldKey: keyof typeof answers = isSentenceStep
    ? 'sentence'
    : (currentWordSpec?.slot || 'polissilaba');
  const currentValue = answers[currentFieldKey];

  const speakCurrentStep = () => {
    if (isSentenceStep) {
      speakAsTeacher(deck.sentence.spokenPrompt, {
        slow: student.inclusiveSettings.slowSpeech,
        promptKey: deck.sentence.promptKey,
        voiceClips,
      });
    } else if (currentWordSpec) {
      speakAsTeacher(currentWordSpec.spokenPrompt, {
        slow: student.inclusiveSettings.slowSpeech,
        promptKey: currentWordSpec.promptKey,
        voiceClips,
      });
    }
  };

  useEffect(() => {
    if (stage !== 'dictation') return undefined;
    const timer = window.setTimeout(() => {
      speakCurrentStep();
    }, 240);
    return () => {
      window.clearTimeout(timer);
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, stepIdx, selectedDeckId]);

  const startDictation = () => {
    playFriendlyClick();
    setAnswers({
      polissilaba: '',
      trissilaba: '',
      dissilaba: '',
      monossilaba: '',
      sentence: '',
    });
    setStepIdx(0);
    setFeedbackMsg(null);
    setLastResult(null);
    setStage('dictation');
  };

  const appendChar = (char: string) => {
    playFriendlyClick();
    const maxLen = isSentenceStep ? 120 : 40;
    setAnswers((prev) => {
      const next = (prev[currentFieldKey] + char).slice(0, maxLen);
      return { ...prev, [currentFieldKey]: next };
    });
  };

  const handleBackspace = () => {
    setAnswers((prev) => ({
      ...prev,
      [currentFieldKey]: prev[currentFieldKey].slice(0, -1),
    }));
  };

  const handleFinishDictation = async () => {
    stopSpeaking();
    const wordsWritten = {
      polissilaba: answers.polissilaba.trim().toUpperCase(),
      trissilaba: answers.trissilaba.trim().toUpperCase(),
      dissilaba: answers.dissilaba.trim().toUpperCase(),
      monossilaba: answers.monossilaba.trim().toUpperCase(),
    };
    const sentenceWritten = answers.sentence.trim().toUpperCase();
    const analysis = classifyPsychogenesis(deck, wordsWritten);
    setLastResult({
      hypothesis: analysis.suggestedHypothesis,
      reason: analysis.suggestedReason,
    });
    setStage('done');
    playGentleSound('celebrate');
    setCelebrating(true);
    window.setTimeout(() => setCelebrating(false), 2200);

    setSaving(true);
    setFeedbackMsg(null);
    try {
      await onSaveSession({
        bimester: deck.bimester,
        semanticField: deck.semanticField,
        targetWords: {
          polissilaba: deck.words[0].word,
          trissilaba: deck.words[1].word,
          dissilaba: deck.words[2].word,
          monossilaba: deck.words[3].word,
        },
        targetSentence: deck.sentence.text,
        wordsWritten,
        sentenceWritten,
        suggestedHypothesis: analysis.suggestedHypothesis,
        suggestedReason: analysis.suggestedReason,
      });
      setFeedbackMsg({
        type: 'ok',
        text: `Sondagem salva no histórico de ${student.name}! A professora poderá visualizar cada escrita e validar a fase.`,
      });
    } catch (err) {
      setFeedbackMsg({
        type: 'err',
        text: formatFriendlyError(err, 'Não foi possível salvar a sondagem agora.'),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <ConfettiBurst active={celebrating} calmMode={student.inclusiveSettings.highContrast} />

      {/* INTRO / THEME PICKER */}
      {stage === 'intro' && (
        <>
          <section className="rounded-[2rem] border-2 border-indigo-300 bg-gradient-to-br from-indigo-50 via-white to-amber-50 p-4 shadow-sm sm:p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {onExit && (
                    <button
                      type="button"
                      onClick={onExit}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-white px-3 py-1 text-xs font-extrabold text-slate-700 shadow-2xs hover:bg-slate-100"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Voltar
                    </button>
                  )}
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-extrabold text-indigo-900">
                    <ClipboardCheck className="h-3.5 w-3.5" />
                    {gradeYear === 1
                      ? `Sondagem Diagnóstica • BNCC ${DIAGNOSTIC_BNCC_CODES.join(' • ')}`
                      : `Sondagem Ortográfica & Textual • ${gradeYear}º Ano (BNCC)`}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                  ✏️ {gradeYear === 1 ? 'Ditado Mágico Ilustrado' : `Ditado Mágico — ${gradeYear}º Ano`} — {student.name}
                </h2>
                <p className="max-w-2xl text-xs font-bold text-slate-600 sm:text-sm">
                  {isTeacherMode
                    ? gradeYear === 1
                      ? 'Aplique o ditado de 4 palavras do mesmo campo semântico (polissílaba → monossílaba) + 1 frase. O sistema sugere a hipótese inicial para você validar.'
                      : `Aplique a sondagem ortográfica do ${gradeYear}º ano (4 palavras-chave + 1 frase contextual) e acompanhe a evolução bimestral do estudante.`
                    : 'Ouça a Lumi falar cada palavra e escreva com tranquilidade! Não precisa ter medo de errar — assim a professora descobre como ajudar você a avançar ainda mais!'}
                </p>
              </div>
              <button
                type="button"
                onClick={startDictation}
                className="btn-playful inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3.5 text-sm font-extrabold text-white hover:bg-indigo-700 md:w-auto sm:text-base"
              >
                <Sparkles className="h-5 w-5" />
                <span>Começar Ditado ({deck.semanticField})</span>
              </button>
            </div>

            {/* Semantic field deck selector */}
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {gradeDecks.map((d) => {
                const active = d.id === deck.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      playFriendlyClick();
                      setSelectedDeckId(d.id);
                    }}
                    className={`min-h-[76px] rounded-2xl border-2 p-3.5 text-left transition active:scale-95 ${
                      active
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                        : 'border-indigo-200 bg-white text-slate-800 hover:border-indigo-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-extrabold uppercase ${
                          active ? 'text-indigo-100' : 'text-indigo-700'
                        }`}
                      >
                        {d.bimester}º Bimestre
                      </span>
                      <span className="text-2xl">{d.themeEmoji}</span>
                    </div>
                    <p className="mt-0.5 font-display text-sm font-bold leading-snug sm:text-base">
                      {d.semanticField}
                    </p>
                    <p
                      className={`mt-0.5 text-[11px] font-semibold ${
                        active ? 'text-indigo-100' : 'text-slate-500'
                      }`}
                    >
                      4 palavras + 1 frase
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 5 Psychogenesis Levels Legend (Helpful for Parents & Teachers) */}
          <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
            <h3 className="font-display text-base font-bold text-slate-900 sm:text-lg">
              {gradeYear === 1
                ? '🌟 As 5 Fases da Escrita no 1º Ano (Psicogênese — BNCC)'
                : `🌟 Referência de Escrita & Acompanhamento (${gradeYear}º Ano — BNCC)`}
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {DIAGNOSTIC_LEVEL_ORDER.map((lvl) => {
                const meta = DIAGNOSTIC_LEVEL_META[lvl];
                return (
                  <div
                    key={lvl}
                    className={`rounded-2xl border ${meta.colorBorder} ${meta.colorBg} p-3 text-xs`}
                  >
                    <p className={`font-extrabold ${meta.colorText}`}>
                      {meta.step}. {meta.emoji} {meta.label}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-slate-700">
                      {meta.pedagogicalTip}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {/* ACTIVE ILLUSTRATED DICTATION STAGE */}
      {stage === 'dictation' && (
        <section className="mx-auto max-w-2xl animate-pop-in space-y-4 rounded-[2rem] border-2 border-indigo-300 bg-white p-4 shadow-md sm:p-6">
          {/* Progress header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setStage('intro');
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-200"
            >
              <ArrowLeft className="h-4 w-4" />
              Sair
            </button>
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-extrabold text-indigo-900">
              {deck.themeEmoji} {deck.semanticField} • Etapa {stepIdx + 1} de 5
            </span>
            <button
              type="button"
              onClick={speakCurrentStep}
              className="btn-playful inline-flex min-h-[38px] items-center gap-1.5 rounded-2xl bg-amber-500 px-4 py-1.5 text-xs font-extrabold text-white hover:bg-amber-600"
            >
              <Volume2 className="h-4 w-4" />
              Ouvir de Novo
            </button>
          </div>

          {/* 5-step visual bar */}
          <div className="flex items-center gap-1.5">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className={`h-2.5 flex-1 rounded-full transition-all ${
                  idx < stepIdx ? 'bg-emerald-500' : idx === stepIdx ? 'bg-indigo-500' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>

          {/* Illustration + Audio Prompt (NEVER displays target spelling to the child!) */}
          <div className="space-y-3 text-center">
            <p className="text-xs font-extrabold uppercase tracking-wide text-indigo-700">
              {isSentenceStep
                ? 'Etapa Final • Frase com a palavra do tema'
                : `Palavra ${stepIdx + 1} de 4 • ${currentWordSpec?.slotLabel}`}
            </p>

            <button
              type="button"
              onClick={speakCurrentStep}
              className="mx-auto flex h-32 w-32 flex-col items-center justify-center rounded-3xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-amber-50 shadow-inner transition hover:scale-105 active:scale-95 sm:h-36 sm:w-36"
              title="Toque para ouvir a palavra ditada"
            >
              <span className="text-6xl sm:text-7xl">
                {isSentenceStep ? deck.sentence.emoji : currentWordSpec?.emoji}
              </span>
              <span className="mt-1 text-[11px] font-extrabold text-indigo-900">
                🔊 Toque para ouvir
              </span>
            </button>

            <h3 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
              {isSentenceStep
                ? 'Escreva do seu jeitinho a frase que você ouviu!'
                : 'Escreva do seu jeitinho o nome desta figura!'}
            </h3>
            {isTeacherMode && (
              <p className="inline-block rounded-xl bg-amber-50 px-3 py-1 text-[11px] font-extrabold text-amber-900">
                👩‍🏫 Referência docente (não ler letra por letra):{' '}
                {isSentenceStep ? deck.sentence.text : currentWordSpec?.word}
              </p>
            )}
          </div>

          {/* Child Writing Display (No mobile autocorrect by default to preserve authentic EF01LP02 spelling) */}
          <div className="space-y-2">
            <input
              type="text"
              value={currentValue}
              readOnly={!nativeKeyboardEnabled}
              inputMode={nativeKeyboardEnabled ? 'text' : 'none'}
              onChange={(e) => {
                if (!nativeKeyboardEnabled) return;
                const maxLen = isSentenceStep ? 120 : 40;
                const val = e.target.value.toUpperCase().slice(0, maxLen);
                setAnswers((prev) => ({ ...prev, [currentFieldKey]: val }));
              }}
              placeholder={isSentenceStep ? 'TOQUE NAS LETRAS PARA ESCREVER A FRASE...' : 'TOQUE NAS LETRAS ABAIXO...'}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-label="Campo de escrita espontânea sem corretor"
              className="font-literacy-bastao w-full rounded-2xl border-2 border-indigo-300 bg-indigo-50/40 px-4 py-4 text-center text-2xl font-bold tracking-wider text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none sm:text-3xl"
            />
            <p className="text-center text-[11px] font-bold text-slate-500">
              {nativeKeyboardEnabled
                ? 'Teclado do aparelho liberado (o teclado infantil abaixo também continua funcionando).'
                : 'Toque nas letrinhas grandes abaixo! O corretor do celular fica desligado para registrar a escrita real da criança.'}
            </p>
          </div>

          <ChildKeyboard
            onChar={appendChar}
            onBackspace={handleBackspace}
            onClear={() =>
              setAnswers((prev) => ({ ...prev, [currentFieldKey]: '' }))
            }
            allowSpace={true}
            nativeKeyboardEnabled={nativeKeyboardEnabled}
            onToggleNativeKeyboard={() => setNativeKeyboardEnabled((v) => !v)}
          />

          {/* Step Navigation */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              Anterior
            </button>

            {stepIdx < 4 ? (
              <button
                type="button"
                onClick={() => {
                  playFriendlyClick();
                  setStepIdx((s) => s + 1);
                }}
                className="btn-playful inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-2.5 text-sm font-extrabold text-white hover:bg-indigo-700"
              >
                <span>{stepIdx === 3 ? 'Ir para a Frase' : 'Próxima Figura'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleFinishDictation()}
                className="btn-playful inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-5 w-5" />
                <span>Concluir Ditado!</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* COMPLETION & SUGGESTED CLASSIFICATION SUMMARY */}
      {stage === 'done' && lastResult && (
        <section className="mx-auto max-w-2xl animate-pop-in space-y-4 rounded-[2rem] border-2 border-emerald-300 bg-white p-5 text-center shadow-md sm:p-7">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-100 text-5xl shadow-inner animate-float-slow">
            {DIAGNOSTIC_LEVEL_META[lastResult.hypothesis].emoji}
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-extrabold text-emerald-900">
            <Sparkles className="h-3.5 w-3.5" />
            Ditado Concluído! (+2 ⭐)
          </span>
          <h3 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Parabéns, {student.name}!
          </h3>
          <p className="text-sm font-bold text-slate-600">
            Você escreveu todas as palavras com muito capricho!
          </p>

          <div
            className={`rounded-2xl border-2 p-4 text-left ${DIAGNOSTIC_LEVEL_META[lastResult.hypothesis].colorBorder} ${DIAGNOSTIC_LEVEL_META[lastResult.hypothesis].colorBg}`}
          >
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-600">
              Sugestão inicial de fase (sujeita à validação da Professora)
            </p>
            <p
              className={`mt-1 font-display text-xl font-bold ${DIAGNOSTIC_LEVEL_META[lastResult.hypothesis].colorText}`}
            >
              {DIAGNOSTIC_LEVEL_META[lastResult.hypothesis].emoji}{' '}
              {DIAGNOSTIC_LEVEL_META[lastResult.hypothesis].label}
            </p>
            <p className="mt-1 text-xs font-bold text-slate-700">{lastResult.reason}</p>
            <p className="mt-2 rounded-xl bg-white/80 px-3 py-2 text-xs font-semibold text-slate-700">
              💡 <strong>Próximo passo pedagógico:</strong>{' '}
              {DIAGNOSTIC_LEVEL_META[lastResult.hypothesis].pedagogicalTip}
            </p>
          </div>

          {saving && (
            <p className="text-xs font-bold text-amber-700">Salvando sondagem no histórico...</p>
          )}

          {feedbackMsg && (
            <div
              role={feedbackMsg.type === 'err' ? 'alert' : 'status'}
              className={`break-words rounded-2xl border px-4 py-3 text-xs font-bold ${
                feedbackMsg.type === 'err'
                  ? 'border-rose-200 bg-rose-50 text-rose-900'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-900'
              }`}
            >
              {feedbackMsg.text}
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:flex sm:justify-center">
            <button
              type="button"
              onClick={() => setStage('intro')}
              className="btn-playful rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-indigo-700"
            >
              Fazer Outro Tema
            </button>
            {onExit && (
              <button
                type="button"
                onClick={onExit}
                className="btn-playful rounded-2xl border-2 border-slate-200 bg-white px-6 py-3 text-sm font-extrabold text-slate-700 hover:bg-slate-50"
              >
                Voltar ao Mapa
              </button>
            )}
          </div>
        </section>
      )}

      {/* YEAR-LONG DIAGNOSTIC EVOLUTION TIMELINE */}
      <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
        <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
          📈 Linha do Tempo da Alfabetização — {student.name} ({studentSessions.length})
        </h3>
        <p className="text-xs font-semibold text-slate-500">
          Histórico de sondagens realizadas ao longo do ano letivo (BNCC EF01LP02 / EF01LP05–EF01LP08).
        </p>

        {studentSessions.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-center text-xs font-semibold text-slate-500">
            Nenhuma sondagem interativa salva ainda para {student.name}.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {studentSessions.map((sess) => {
              const activeLevel = sess.validatedHypothesis || sess.suggestedHypothesis;
              const meta = DIAGNOSTIC_LEVEL_META[activeLevel];
              const progressPct = Math.round((meta.step / 5) * 100);
              const canDelete =
                Boolean(onDeleteSession) &&
                (sess.ownerId === currentUserUid || sess.parentUid === currentUserUid);

              return (
                <div
                  key={sess.id}
                  className={`rounded-2xl border-2 p-4 text-xs ${meta.colorBorder} ${meta.colorBg}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-slate-700">
                          {new Date(sess.createdAt).toLocaleDateString('pt-BR')} • {sess.bimester}º Bim
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-indigo-800">
                          Tema: {sess.semanticField}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                            sess.validationStatus === 'validado'
                              ? 'bg-emerald-600 text-white'
                              : 'bg-amber-200 text-amber-950'
                          }`}
                        >
                          {sess.validationStatus === 'validado'
                            ? '✓ Validado pela Professora'
                            : '⏳ Aguardando validação docente'}
                        </span>
                      </div>
                      <p className={`mt-1.5 font-display text-base font-bold ${meta.colorText}`}>
                        {meta.emoji} {meta.label}
                      </p>
                    </div>

                    {canDelete && onDeleteSession && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm('Remover esta sondagem do histórico?')) return;
                          await onDeleteSession(sess.id);
                        }}
                        className="rounded-xl bg-white/80 p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Excluir sondagem"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {/* Step evolution meter (1..5) */}
                  <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-white/80">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 via-sky-500 to-emerald-500"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(['polissilaba', 'trissilaba', 'dissilaba', 'monossilaba'] as const).map(
                      (slot) => (
                        <div key={slot} className="rounded-xl bg-white/90 px-2.5 py-1.5">
                          <span className="block text-[10px] font-bold text-slate-500">
                            Ditada: {sess.targetWords[slot]}
                          </span>
                          <span className="font-display text-sm font-bold text-slate-900">
                            {sess.wordsWritten[slot] || '—'}
                          </span>
                        </div>
                      )
                    )}
                  </div>

                  {sess.sentenceWritten && (
                    <p className="mt-2 rounded-xl bg-white/90 px-3 py-1.5 text-xs font-bold text-slate-800">
                      Frase escrita: <span className="font-display">{sess.sentenceWritten}</span>
                    </p>
                  )}

                  {sess.teacherNotes && (
                    <p className="mt-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-800">
                      👩‍🏫 <strong>Observação da Professora:</strong> {sess.teacherNotes}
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
