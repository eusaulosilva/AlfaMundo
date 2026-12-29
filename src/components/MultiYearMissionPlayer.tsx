import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  getLearningIndicatorLabel,
  getLumiPersona,
} from '../data/pedagogicalCatalog';
import {
  ACTIVITY_TYPE_LABELS,
  calculateMissionStars,
  evaluateLearningIndicator,
  evaluateMultifactorFluency,
  FLUENCY_EXPRESSIVENESS_LABELS,
  isMultipleChoiceOptionCorrect,
  normalizeAnswerForComparison,
} from '../lib/missionEngine';
import { playFriendlyClick, playGentleSound, speakAsTeacher } from '../lib/speech';
import type {
  FluencyExpressivenessLevel,
  LearningIndicatorId,
  MultiYearFluencyMetrics,
  MultiYearMission,
  StudentProfile,
} from '../types/alfamundo';
import { ConfettiBurst } from './ConfettiBurst';
import { getUnifiedGradeTheme } from './shared/gradeTheme';
import { UnifiedProgressBar } from './shared/UnifiedProgressBar';

export interface MultiYearMissionCompletionPayload {
  mission: MultiYearMission;
  score: number;
  totalQuestions: number;
  starsEarned: number;
  indicatorId: LearningIndicatorId;
  fluencyMetrics?: MultiYearFluencyMetrics;
  writtenResponse?: string;
  adaptedModeUsed: boolean;
}

interface MultiYearMissionPlayerProps {
  mission: MultiYearMission;
  student: StudentProfile;
  onComplete: (payload: MultiYearMissionCompletionPayload) => Promise<void> | void;
  onExit: () => void;
}

/**
 * Motor reutilizável de execução de missões multi-ano (1º ao 5º ano).
 * Suporta múltipla escolha, Ditado Mágico (TTS), ordenação, produção/revisão guiada
 * e treino de fluência leitora multifatorial (precisão, expressividade, compreensão e ritmo).
 */
export function MultiYearMissionPlayer({
  mission,
  student,
  onComplete,
  onExit,
}: MultiYearMissionPlayerProps) {
  const persona = getLumiPersona(mission.gradeYear);
  const typeMeta = ACTIVITY_TYPE_LABELS[mission.activityType];
  const adaptedMode = Boolean(student.inclusiveSettings?.adaptedMode);
  const reducedMotion = Boolean(
    student.inclusiveSettings?.reducedMotion || student.inclusiveSettings?.highContrast
  );
  const slowSpeech = Boolean(student.inclusiveSettings?.slowSpeech);
  const autoRead = Boolean(student.inclusiveSettings?.autoRead);

  const [stepIdx, setStepIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [orderedTokens, setOrderedTokens] = useState<string[]>([]);
  const [checkedCriteria, setCheckedCriteria] = useState<number[]>([]);
  const [writtenNotes, setWrittenNotes] = useState<string[]>([]);

  // Multifactor fluency state
  const [fluencyRunning, setFluencyRunning] = useState(false);
  const [fluencySeconds, setFluencySeconds] = useState(0);
  const [fluencyAccuracy, setFluencyAccuracy] = useState(90);
  const [fluencyExpressiveness, setFluencyExpressiveness] =
    useState<FluencyExpressivenessLevel>('adequada');
  const [fluencyMetricsResult, setFluencyMetricsResult] = useState<
    MultiYearFluencyMetrics | undefined
  >(undefined);
  const fluencyIntervalRef = useRef<number | null>(null);

  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [completionSummary, setCompletionSummary] = useState<MultiYearMissionCompletionPayload | null>(
    null
  );

  const currentQuestion = mission.questions[stepIdx];
  const totalQuestions = mission.questions.length;

  useEffect(() => {
    if (!currentQuestion || finished) return;
    if (autoRead) {
      const textToRead = currentQuestion.spokenPrompt || currentQuestion.prompt;
      void speakAsTeacher(textToRead, { slow: slowSpeech });
    }
  }, [stepIdx, finished, autoRead, slowSpeech, currentQuestion]);

  useEffect(() => {
    return () => {
      if (fluencyIntervalRef.current !== null) {
        window.clearInterval(fluencyIntervalRef.current);
      }
    };
  }, []);

  const resetQuestionState = () => {
    setAnswered(false);
    setIsCorrect(false);
    setSelectedOption(null);
    setTypedAnswer('');
    setOrderedTokens([]);
    setCheckedCriteria([]);
    if (fluencyIntervalRef.current !== null) {
      window.clearInterval(fluencyIntervalRef.current);
      fluencyIntervalRef.current = null;
    }
    setFluencyRunning(false);
    setFluencySeconds(0);
  };

  const handleToggleFluencyTimer = () => {
    if (fluencyRunning) {
      if (fluencyIntervalRef.current !== null) {
        window.clearInterval(fluencyIntervalRef.current);
        fluencyIntervalRef.current = null;
      }
      setFluencyRunning(false);
    } else {
      setFluencyRunning(true);
      fluencyIntervalRef.current = window.setInterval(() => {
        setFluencySeconds((s) => Math.min(600, s + 1));
      }, 1000);
    }
  };

  const markAnswered = (correct: boolean) => {
    setAnswered(true);
    setIsCorrect(correct);
    if (correct) {
      setCorrectCount((c) => c + 1);
      playGentleSound('success');
    } else {
      playGentleSound('try_again');
    }
  };

  const handleSelectOption = (option: string) => {
    if (answered || !currentQuestion) return;
    playFriendlyClick();
    setSelectedOption(option);
    const expected = currentQuestion.expectedAnswer || '';
    const match = isMultipleChoiceOptionCorrect(option, expected, currentQuestion.options);
    markAnswered(match);
  };

  const handleSubmitDictation = (e: React.FormEvent) => {
    e.preventDefault();
    if (answered || !currentQuestion || !typedAnswer.trim()) return;
    const expected = currentQuestion.expectedAnswer || '';
    const strictMatch =
      normalizeAnswerForComparison(typedAnswer, false) ===
      normalizeAnswerForComparison(expected, false);
    const lenientMatch =
      adaptedMode &&
      normalizeAnswerForComparison(typedAnswer, true) ===
        normalizeAnswerForComparison(expected, true);
    markAnswered(strictMatch || lenientMatch);
  };

  const handleSubmitOrdering = () => {
    if (answered || !currentQuestion || orderedTokens.length === 0) return;
    const joined = orderedTokens.join(' ');
    const expected = currentQuestion.expectedAnswer || '';
    const match =
      normalizeAnswerForComparison(joined) === normalizeAnswerForComparison(expected);
    markAnswered(match);
  };

  const handleSubmitWriting = (e: React.FormEvent) => {
    e.preventDefault();
    if (answered || !currentQuestion || typedAnswer.trim().length < 5) return;
    setWrittenNotes((prev) => [...prev, typedAnswer.trim()]);
    const criteriaTotal = currentQuestion.writingChecklist?.length || 0;
    const criteriaMet = criteriaTotal === 0 || checkedCriteria.length >= Math.ceil(criteriaTotal * 0.6);
    markAnswered(criteriaMet);
  };

  const handleConfirmFluency = () => {
    if (answered || !currentQuestion) return;
    if (fluencyIntervalRef.current !== null) {
      window.clearInterval(fluencyIntervalRef.current);
      fluencyIntervalRef.current = null;
    }
    setFluencyRunning(false);
    const passage = currentQuestion.readingPassage || mission.baseText?.body || '';
    const wordCount = Math.max(1, passage.trim().split(/\s+/).filter(Boolean).length);
    const elapsed = Math.max(10, fluencySeconds || Math.round(wordCount * 1.1));
    const result = evaluateMultifactorFluency({
      wordCount,
      elapsedSeconds: elapsed,
      accuracyPercent: fluencyAccuracy,
      expressiveness: fluencyExpressiveness,
      comprehensionPercent: 100,
    });
    setFluencyMetricsResult(result.metrics);
    markAnswered(result.indicatorId !== 'ainda_nao_demonstrada');
  };

  const handleNext = async () => {
    playFriendlyClick();
    if (stepIdx + 1 < totalQuestions) {
      setStepIdx((i) => i + 1);
      resetQuestionState();
      return;
    }

    const finalScore = correctCount;
    const comprehensionPercent = Math.round((finalScore / Math.max(1, totalQuestions)) * 100);
    const finalFluency = fluencyMetricsResult
      ? { ...fluencyMetricsResult, comprehensionPercent }
      : undefined;

    const indicatorId = finalFluency
      ? evaluateMultifactorFluency({
          wordCount: Math.max(1, finalFluency.ppm),
          elapsedSeconds: 60,
          accuracyPercent: finalFluency.accuracyPercent,
          expressiveness: finalFluency.expressiveness,
          comprehensionPercent,
        }).indicatorId
      : evaluateLearningIndicator(finalScore, totalQuestions, adaptedMode);

    const starsEarned = calculateMissionStars(finalScore, totalQuestions, mission.starsReward);

    const payload: MultiYearMissionCompletionPayload = {
      mission,
      score: finalScore,
      totalQuestions,
      starsEarned,
      indicatorId,
      fluencyMetrics: finalFluency,
      writtenResponse: writtenNotes.length > 0 ? writtenNotes.join('\n---\n') : undefined,
      adaptedModeUsed: adaptedMode,
    };

    setCompletionSummary(payload);
    setFinished(true);
    setSaving(true);
    try {
      await onComplete(payload);
    } finally {
      setSaving(false);
    }
  };

  const theme = getUnifiedGradeTheme(mission.gradeYear);

  if (finished && completionSummary) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <ConfettiBurst active={!reducedMotion} calmMode={reducedMotion} />
        <section className="am-card-hero border-emerald-300 bg-white shadow-lg">
          <div className={`rounded-t-[calc(var(--am-radius-hero)-2px)] p-6 text-center ${theme.heroSurfaceClass}`}>
            <img
              src="/mascote-lumi.png"
              alt="Mascote Lumi comemorando"
              className="mx-auto h-20 w-20 rounded-2xl border-2 border-amber-300 bg-white object-contain p-1.5 shadow-xs"
            />
            <span className={`am-badge mt-3 font-mono ${theme.badgeClass}`}>
              {mission.missionCode}
            </span>
            <h2 className="am-heading-hero mt-2">
              Missão concluída com sucesso!
            </h2>
            <p className="am-safe-text mt-1 text-sm font-bold text-slate-700">{persona.encouragement}</p>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-center">
                <p className="text-[11px] font-extrabold uppercase text-amber-800">Estrelas</p>
                <p className="mt-1 flex items-center justify-center gap-1 font-display text-2xl font-extrabold text-amber-700">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-500" />+
                  {completionSummary.starsEarned}
                </p>
              </div>
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-3.5 text-center">
                <p className="text-[11px] font-extrabold uppercase text-indigo-800">Desafios</p>
                <p className="mt-1 font-display text-2xl font-extrabold text-indigo-900">
                  {completionSummary.score}/{completionSummary.totalQuestions}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-center">
                <p className="text-[11px] font-extrabold uppercase text-emerald-800">Indicador</p>
                <p className="am-safe-text mt-1 text-xs font-extrabold text-emerald-900">
                  {getLearningIndicatorLabel(completionSummary.indicatorId)}
                </p>
              </div>
            </div>

            {completionSummary.fluencyMetrics && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-xs font-semibold text-rose-950">
                <p className="font-extrabold">Resumo Multifatorial de Fluência Leitora:</p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <span>
                    Precisão: <strong>{completionSummary.fluencyMetrics.accuracyPercent}%</strong>
                  </span>
                  <span>
                    Compreensão:{' '}
                    <strong>{completionSummary.fluencyMetrics.comprehensionPercent}%</strong>
                  </span>
                  <span>
                    Ritmo: <strong>{completionSummary.fluencyMetrics.ppm} PPM</strong>
                  </span>
                  <span>
                    Expressividade:{' '}
                    <strong>{completionSummary.fluencyMetrics.expressiveness}</strong>
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="am-safe-text text-xs font-bold text-slate-500">
                {saving
                  ? 'Salvando progresso no Passaporte Digital...'
                  : 'Progresso registrado no Passaporte Digital!'}
              </span>
              <button
                type="button"
                onClick={onExit}
                className={`btn-playful am-btn-touch inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-extrabold sm:w-auto ${theme.primaryBtnClass}`}
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                Voltar à Trilha
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Cabeçalho da missão */}
      <section className="am-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExit}
            className="am-btn-touch inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            Voltar
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`am-badge font-mono ${theme.phaseCodeBadgeClass}`}>
              {mission.missionCode}
            </span>
            <span
              className={`am-badge border ${typeMeta.badgeClass}`}
            >
              {typeMeta.emoji} {typeMeta.label}
            </span>
            <span className="am-badge bg-slate-100 text-slate-700">
              Etapa {stepIdx + 1} de {totalQuestions}
            </span>
          </div>
        </div>

        <h2 className="am-heading-hero mt-3">
          {mission.title}
        </h2>
        <p className="am-safe-text mt-1 text-xs font-semibold text-slate-600 sm:text-sm">{mission.subtitle}</p>

        {/* Barra de progresso unificada */}
        <div className="mt-3">
          <UnifiedProgressBar
            value={stepIdx + (answered ? 1 : 0)}
            max={totalQuestions}
            label="Progresso na missão"
            trackClass={theme.progressTrackClass}
            fillClass={theme.progressFillClass}
          />
        </div>
      </section>

      {/* Texto-base (se houver) */}
      {mission.baseText && (
        <section className="am-card border-amber-200 bg-amber-50/70 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <span className="am-badge bg-amber-200/80 uppercase text-amber-950">
                {mission.baseText.genre}
              </span>
              <h3 className="am-heading-card mt-1.5">
                {mission.baseText.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() =>
                void speakAsTeacher(`${mission.baseText?.title}. ${mission.baseText?.body}`, {
                  slow: slowSpeech,
                })
              }
              className="btn-playful am-btn-touch inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-white hover:bg-amber-600 sm:w-auto"
            >
              <Volume2 className="h-4 w-4 shrink-0" />
              Ouvir texto
            </button>
          </div>
          <p className="am-safe-text mt-3 whitespace-pre-line text-sm font-semibold leading-relaxed text-slate-800 sm:text-base">
            {mission.baseText.body}
          </p>
          {mission.baseText.sourceNote && (
            <p className="am-safe-text mt-2 text-[11px] font-semibold italic text-slate-500">
              {mission.baseText.sourceNote}
            </p>
          )}
        </section>
      )}

      {/* Área do desafio atual */}
      {currentQuestion && (
        <section className="am-card space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <p className="am-heading-section flex-1">
              {currentQuestion.prompt}
            </p>
            <button
              type="button"
              onClick={() =>
                void speakAsTeacher(currentQuestion.spokenPrompt || currentQuestion.prompt, {
                  slow: slowSpeech,
                })
              }
              className="am-btn-touch inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-2xl border-2 border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100 sm:w-auto"
            >
              <Volume2 className="h-4 w-4 shrink-0" />
              Ouvir comando
            </button>
          </div>

          {/* Dica do modo adaptado */}
          {adaptedMode && currentQuestion.adaptedHint && (
            <div className="flex items-start gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs font-bold text-sky-950">
              <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
              <span>
                <strong>Dica da Lumi (Modo Adaptado):</strong> {currentQuestion.adaptedHint}
              </span>
            </div>
          )}

          {/* Tipo 1: Múltipla Escolha */}
          {currentQuestion.kind === 'multipla_escolha' && currentQuestion.options && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedOption === opt;
                const isExpected = isMultipleChoiceOptionCorrect(
                  opt,
                  currentQuestion.expectedAnswer || '',
                  currentQuestion.options
                );
                let styleClass =
                  'border-slate-200 bg-slate-50 text-slate-900 hover:border-indigo-300 hover:bg-indigo-50/60';
                if (answered) {
                  if (isExpected) {
                    styleClass = 'border-emerald-400 bg-emerald-50 text-emerald-950';
                  } else if (isSelected) {
                    styleClass = 'border-rose-400 bg-rose-50 text-rose-950';
                  } else {
                    styleClass = 'border-slate-200 bg-slate-50/50 text-slate-400';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={answered}
                    onClick={() => handleSelectOption(opt)}
                    className={`min-h-[48px] break-words rounded-2xl border-2 px-4 py-3 text-left text-sm font-extrabold transition ${styleClass}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {/* Tipo 2: Ditado Mágico (com alternativa acessível no modo adaptado) */}
          {currentQuestion.kind === 'ditado' && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() =>
                  void speakAsTeacher(
                    currentQuestion.spokenPrompt || currentQuestion.expectedAnswer || '',
                    { slow: true }
                  )
                }
                className="btn-playful am-btn-touch inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-violet-700 sm:w-auto"
              >
                <Volume2 className="h-4 w-4 shrink-0" />
                Ouvir palavra/frase do Ditado Mágico
              </button>

              {adaptedMode && currentQuestion.options && currentQuestion.options.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs font-extrabold text-sky-800">
                    Resposta assistida (Modo Adaptado) — escolha a grafia correta:
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {currentQuestion.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={answered}
                        onClick={() => handleSelectOption(opt)}
                        className="am-btn-touch am-safe-text rounded-2xl border-2 border-sky-200 bg-sky-50/60 px-4 py-3 text-left text-sm font-extrabold text-slate-900 hover:border-sky-400 disabled:opacity-70"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitDictation} className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    disabled={answered}
                    value={typedAnswer}
                    onChange={(e) => setTypedAnswer(e.target.value)}
                    placeholder="Digite o que você ouviu..."
                    className="min-h-[48px] flex-1 rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-base font-extrabold text-slate-900 outline-none focus:border-violet-500 focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={answered || !typedAnswer.trim()}
                    className="btn-playful am-btn-touch rounded-2xl bg-violet-600 px-5 py-3 text-sm font-extrabold text-white hover:bg-violet-700 disabled:opacity-50"
                  >
                    Conferir
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Tipo 3: Ordenação de palavras/sílabas */}
          {currentQuestion.kind === 'ordenacao' && currentQuestion.orderTokens && (
            <div className="space-y-3">
              <div className="flex min-h-[56px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 p-3">
                {orderedTokens.length === 0 ? (
                  <span className="text-xs font-bold text-slate-400">
                    Clique nas peças abaixo na ordem correta...
                  </span>
                ) : (
                  orderedTokens.map((tok, i) => (
                    <button
                      key={`${tok}-${i}`}
                      type="button"
                      disabled={answered}
                      onClick={() => setOrderedTokens((prev) => prev.filter((_, idx) => idx !== i))}
                      className="am-btn-touch am-safe-text rounded-xl bg-indigo-600 px-3.5 py-2 text-left text-sm font-extrabold text-white shadow-xs"
                    >
                      {tok}
                    </button>
                  ))
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {currentQuestion.orderTokens.map((tok, idx) => {
                  const usedCount = orderedTokens.filter((t) => t === tok).length;
                  const totalCount =
                    currentQuestion.orderTokens?.filter((t) => t === tok).length || 0;
                  const disabled = answered || usedCount >= totalCount;
                  return (
                    <button
                      key={`${tok}-${idx}`}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        playFriendlyClick();
                        setOrderedTokens((prev) => [...prev, tok]);
                      }}
                      className="am-btn-touch am-safe-text rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 text-left text-sm font-extrabold text-slate-800 hover:border-indigo-400 disabled:opacity-40"
                    >
                      {tok}
                    </button>
                  );
                })}
              </div>

              {!answered && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={orderedTokens.length === 0}
                    onClick={handleSubmitOrdering}
                    className="btn-playful am-btn-touch rounded-2xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    Verificar ordem
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderedTokens([])}
                    className="am-btn-touch inline-flex items-center gap-1 rounded-2xl border-2 border-slate-200 px-3.5 py-2.5 text-xs font-extrabold text-slate-600 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                    Limpar
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Tipo 4: Produção e Revisão Guiada */}
          {currentQuestion.kind === 'producao_guiada' && (
            <form onSubmit={handleSubmitWriting} className="space-y-3">
              <textarea
                rows={4}
                disabled={answered}
                value={typedAnswer}
                onChange={(e) => setTypedAnswer(e.target.value)}
                placeholder="Escreva aqui seu texto ou versão revisada..."
                maxLength={1200}
                className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 p-3.5 text-sm font-semibold text-slate-900 outline-none focus:border-amber-500 focus:bg-white"
              />
              {currentQuestion.writingChecklist && currentQuestion.writingChecklist.length > 0 && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-1.5">
                  <p className="text-xs font-extrabold text-amber-950">
                    Lista de revisão antes de enviar:
                  </p>
                  {currentQuestion.writingChecklist.map((item, idx) => (
                    <label
                      key={item}
                      className="flex min-h-[36px] items-center gap-2.5 text-xs font-bold text-amber-900"
                    >
                      <input
                        type="checkbox"
                        disabled={answered}
                        checked={checkedCriteria.includes(idx)}
                        onChange={(e) => {
                          setCheckedCriteria((prev) =>
                            e.target.checked ? [...prev, idx] : prev.filter((x) => x !== idx)
                          );
                        }}
                        className="h-4 w-4 shrink-0"
                      />
                      <span className="am-safe-text">{item}</span>
                    </label>
                  ))}
                </div>
              )}
              {!answered && (
                <button
                  type="submit"
                  disabled={typedAnswer.trim().length < 5}
                  className="btn-playful am-btn-touch w-full rounded-2xl bg-amber-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-amber-700 disabled:opacity-50 sm:w-auto"
                >
                  Registrar produção textual
                </button>
              )}
            </form>
          )}

          {/* Tipo 5: Fluência Leitora Multifatorial (sem meta fixa única de PPM) */}
          {currentQuestion.kind === 'fluencia_leitura' && (
            <div className="space-y-3">
              {currentQuestion.readingPassage && (
                <div className="am-safe-text rounded-2xl border-2 border-rose-200 bg-rose-50/50 p-4 text-base font-bold leading-relaxed text-slate-900">
                  {currentQuestion.readingPassage}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={answered}
                  onClick={handleToggleFluencyTimer}
                  className={`btn-playful am-btn-touch inline-flex w-full items-center justify-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-extrabold text-white sm:w-auto ${
                    fluencyRunning ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {fluencyRunning ? <Square className="h-3.5 w-3.5 shrink-0" /> : <Play className="h-3.5 w-3.5 shrink-0" />}
                  {fluencyRunning ? `Parar leitura (${fluencySeconds}s)` : `Iniciar leitura em voz alta (${fluencySeconds}s)`}
                </button>
                <span className="am-safe-text text-xs font-bold text-slate-500">
                  Avaliamos precisão, expressividade, compreensão e ritmo juntos.
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700">
                    Precisão na leitura ({fluencyAccuracy}%)
                  </label>
                  <input
                    type="range"
                    min={40}
                    max={100}
                    step={5}
                    disabled={answered}
                    value={fluencyAccuracy}
                    onChange={(e) => setFluencyAccuracy(Number(e.target.value))}
                    className="mt-2 h-8 w-full"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-700">
                    Expressividade e pontuação
                  </label>
                  <select
                    disabled={answered}
                    value={fluencyExpressiveness}
                    onChange={(e) =>
                      setFluencyExpressiveness(e.target.value as FluencyExpressivenessLevel)
                    }
                    className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
                  >
                    {(Object.keys(FLUENCY_EXPRESSIVENESS_LABELS) as FluencyExpressivenessLevel[]).map(
                      (key) => (
                        <option key={key} value={key}>
                          {FLUENCY_EXPRESSIVENESS_LABELS[key]}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              {!answered && (
                <button
                  type="button"
                  onClick={handleConfirmFluency}
                  className="btn-playful am-btn-touch w-full rounded-2xl bg-rose-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-rose-700 sm:w-auto"
                >
                  Concluir leitura e avançar
                </button>
              )}
            </div>
          )}

          {/* Feedback da Lumi + botão Avançar */}
          {answered && (
            <div
              role="status"
              className={`rounded-2xl border-2 p-4 ${
                isCorrect
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-amber-300 bg-amber-50 text-amber-950'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {isCorrect ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                )}
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-sm font-extrabold">
                    {isCorrect ? 'Muito bem! ✨' : 'Quase lá! Veja a dica da Lumi:'}
                  </p>
                  <p className="am-safe-text text-xs font-semibold sm:text-sm">{currentQuestion.feedback}</p>
                </div>
              </div>

              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => void handleNext()}
                  className={`btn-playful am-btn-touch inline-flex w-full items-center justify-center gap-1.5 rounded-2xl px-5 py-2.5 text-sm font-extrabold sm:w-auto ${theme.primaryBtnClass}`}
                >
                  <Sparkles className="h-4 w-4 shrink-0" />
                  {stepIdx + 1 < totalQuestions ? 'Próximo desafio' : 'Concluir missão'}
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
