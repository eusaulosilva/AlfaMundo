import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Pencil,
  Play,
  Send,
  Sparkles,
  Trash2,
  TrendingUp,
  Volume2,
} from 'lucide-react';
import {
  DIAGNOSTIC_LEVEL_META,
  DIAGNOSTIC_LEVEL_ORDER,
  hypothesisToLiteracyPhase,
} from '../lib/psychogenesisClassifier';
import { formatFriendlyError } from '../lib/literacyFormat';
import { speakAsTeacher } from '../lib/speech';
import type {
  BimesterNumber,
  DiagnosticHypothesis,
  DiagnosticSession,
  LiteracyPhase,
  StudentProfile,
  VoiceClip,
} from '../types/alfamundo';
import { InteractiveDiagnostic } from './InteractiveDiagnostic';

interface TeacherDiagnosticReviewProps {
  activeStudent: StudentProfile;
  sessions: DiagnosticSession[];
  voiceClips: Record<string, VoiceClip>;
  currentUserUid?: string;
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
  onValidateSession: (
    sessionId: string,
    input: {
      validatedHypothesis: DiagnosticHypothesis;
      teacherNotes: string;
      syncStudentId?: string;
      syncPhase?: LiteracyPhase;
    }
  ) => Promise<void>;
  onDeleteSession: (sessionId: string) => Promise<void>;
}

export function TeacherDiagnosticReview({
  activeStudent,
  sessions,
  voiceClips,
  currentUserUid,
  onSaveSession,
  onValidateSession,
  onDeleteSession,
}: TeacherDiagnosticReviewProps) {
  const [subMode, setSubMode] = useState<'review' | 'apply'>('review');
  const [scopeFilter, setScopeFilter] = useState<'aluno' | 'turma'>('turma');
  const [statusFilter, setStatusFilter] = useState<'todas' | 'pendente'>('todas');
  const [drafts, setDrafts] = useState<
    Record<string, { hypothesis: DiagnosticHypothesis; notes: string; syncPhase: boolean }>
  >({});
  const [editingIds, setEditingIds] = useState<Record<string, boolean>>({});
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const pendingCount = useMemo(
    () => sessions.filter((s) => s.validationStatus === 'pendente').length,
    [sessions]
  );

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      if (scopeFilter === 'aluno' && s.studentId !== activeStudent.id) return false;
      if (statusFilter === 'pendente' && s.validationStatus !== 'pendente') return false;
      return true;
    });
  }, [sessions, scopeFilter, statusFilter, activeStudent.id]);

  // Chronological timeline for active student (oldest -> newest)
  const studentTimeline = useMemo(() => {
    return sessions
      .filter((s) => s.studentId === activeStudent.id)
      .slice()
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }, [sessions, activeStudent.id]);

  const getDraft = (s: DiagnosticSession) =>
    drafts[s.id] || {
      hypothesis: s.validatedHypothesis || s.suggestedHypothesis,
      notes: s.teacherNotes || '',
      syncPhase: true,
    };

  return (
    <div className="space-y-5">
      {/* Top Mode Switcher & KPIs */}
      <section className="rounded-3xl border border-indigo-200 bg-white p-4 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-extrabold text-indigo-900">
              <ClipboardCheck className="h-3.5 w-3.5" />
              Diagnóstico Psicogenético BNCC • EF01LP02 / EF01LP05–EF01LP08
            </span>
            <h3 className="mt-2 font-display text-xl font-bold text-slate-900 sm:text-2xl">
              Sondagem Interativa & Validação Docente
            </h3>
            <p className="mt-1 text-xs font-semibold text-slate-600 sm:text-sm">
              Visualize as escritas espontâneas das crianças, valide ou ajuste a fase manualmente,
              registre observações e acompanhe a evolução ao longo do ano.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSubMode('review')}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-extrabold transition ${
                subMode === 'review'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                Validar Sondagens ({sessions.length}
                {pendingCount > 0 ? ` • ${pendingCount} pend.` : ''})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSubMode('apply')}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-extrabold transition ${
                subMode === 'apply'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'border border-indigo-300 bg-indigo-50 text-indigo-900 hover:bg-indigo-100'
              }`}
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Aplicar Ditado ({activeStudent.name})</span>
            </button>
          </div>
        </div>

        {notice && (
          <div
            role={notice.type === 'err' ? 'alert' : 'status'}
            className={`mt-4 break-words rounded-2xl border px-4 py-3 text-xs font-bold ${
              notice.type === 'err'
                ? 'border-rose-200 bg-rose-50 text-rose-900'
                : 'border-emerald-200 bg-emerald-50 text-emerald-900'
            }`}
          >
            {notice.text}
          </div>
        )}
      </section>

      {subMode === 'apply' ? (
        <InteractiveDiagnostic
          student={activeStudent}
          voiceClips={voiceClips}
          sessions={sessions}
          currentUserUid={currentUserUid}
          isTeacherMode
          onSaveSession={onSaveSession}
          onDeleteSession={onDeleteSession}
        />
      ) : (
        <>
          {/* Year-Long Evolution Trajectory for Active Student */}
          <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                <TrendingUp className="h-5 w-5 text-indigo-600" />
                Evolução Anual de {activeStudent.name}
              </h4>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-extrabold text-slate-700">
                {studentTimeline.length}{' '}
                {studentTimeline.length === 1 ? 'sondagem registrada' : 'sondagens registradas'}
              </span>
            </div>

            {studentTimeline.length === 0 ? (
              <p className="mt-3 rounded-2xl bg-slate-50 p-4 text-center text-xs font-semibold text-slate-500">
                Ainda não há sondagens interativas para {activeStudent.name}. Clique em{' '}
                <strong>Aplicar Ditado</strong> acima ou peça para a família realizar na Área da
                Criança!
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {studentTimeline.map((sess, idx) => {
                  const lvl = sess.validatedHypothesis || sess.suggestedHypothesis;
                  const meta = DIAGNOSTIC_LEVEL_META[lvl];
                  const pct = Math.round((meta.step / 5) * 100);
                  return (
                    <div
                      key={sess.id}
                      className={`rounded-2xl border-2 p-3.5 text-xs ${meta.colorBorder} ${meta.colorBg}`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px] font-extrabold text-slate-600">
                        <span>
                          #{idx + 1} • {new Date(sess.createdAt).toLocaleDateString('pt-BR')}
                        </span>
                        <span>{sess.bimester}º Bim</span>
                      </div>
                      <p className={`mt-1 font-display text-sm font-bold ${meta.colorText}`}>
                        {meta.emoji} {meta.label}
                      </p>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/80">
                        <div
                          className="h-full rounded-full bg-indigo-600"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-[10px] font-bold text-slate-600">
                        {sess.validationStatus === 'validado' ? '✓ Validado' : '⏳ Sugestão inicial'}{' '}
                        • {sess.semanticField}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Filters + Validation Queue */}
          <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setScopeFilter('turma')}
                  className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-extrabold ${
                    scopeFilter === 'turma'
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  Toda a Turma ({sessions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setScopeFilter('aluno')}
                  className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-extrabold ${
                    scopeFilter === 'aluno'
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  Somente {activeStudent.name} ({studentTimeline.length})
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setStatusFilter('todas')}
                  className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-extrabold ${
                    statusFilter === 'todas'
                      ? 'bg-amber-500 text-white'
                      : 'border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  Todas
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('pendente')}
                  className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-extrabold ${
                    statusFilter === 'pendente'
                      ? 'bg-rose-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  Pendentes ({pendingCount})
                </button>
              </div>
            </div>

            {filteredSessions.length === 0 ? (
              <p className="mt-4 rounded-2xl bg-slate-50 p-6 text-center text-xs font-semibold text-slate-500">
                Nenhuma sondagem encontrada para este filtro.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {filteredSessions.map((sess) => {
                  const draft = getDraft(sess);
                  const suggestedMeta = DIAGNOSTIC_LEVEL_META[sess.suggestedHypothesis];
                  const validatedMeta = DIAGNOSTIC_LEVEL_META[draft.hypothesis];

                  return (
                    <div
                      key={sess.id}
                      className="rounded-3xl border-2 border-slate-200 bg-slate-50/60 p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-display text-base font-bold text-slate-900">
                              {sess.studentName}
                            </span>
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-slate-600 shadow-2xs">
                              {new Date(sess.createdAt).toLocaleString('pt-BR')} • {sess.bimester}º
                              Bim
                            </span>
                            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-extrabold text-indigo-900">
                              Tema: {sess.semanticField}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                                sess.validationStatus === 'validado'
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-amber-200 text-amber-950'
                              }`}
                            >
                              {sess.validationStatus === 'validado' ? '✓ Validado' : '⏳ Pendente'}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-semibold text-slate-600">
                            <Sparkles className="mr-1 inline h-3.5 w-3.5 text-amber-500" />
                            Sugestão inicial:{' '}
                            <strong>
                              {suggestedMeta.emoji} {suggestedMeta.label}
                            </strong>{' '}
                            — {sess.suggestedReason}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Excluir esta sondagem de ${sess.studentName}?`))
                              return;
                            try {
                              await onDeleteSession(sess.id);
                              setNotice({ type: 'ok', text: 'Sondagem excluída.' });
                            } catch (err) {
                              setNotice({
                                type: 'err',
                                text: formatFriendlyError(err, 'Erro ao excluir sondagem.'),
                              });
                            }
                          }}
                          className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Excluir sondagem"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Expected vs Written Side-by-Side Comparison */}
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                        {(
                          [
                            ['polissilaba', 'Polissílaba'],
                            ['trissilaba', 'Trissílaba'],
                            ['dissilaba', 'Dissílaba'],
                            ['monossilaba', 'Monossílaba'],
                          ] as const
                        ).map(([slot, label]) => (
                          <div
                            key={slot}
                            className="rounded-2xl border border-slate-200 bg-white p-3 text-xs"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[10px] font-extrabold uppercase text-slate-500">
                                {label}
                              </span>
                              <button
                                type="button"
                                onClick={() => speakAsTeacher(sess.targetWords[slot], { voiceClips })}
                                className="rounded-lg bg-amber-50 p-1 text-amber-800 hover:bg-amber-100"
                                title="Ouvir palavra ditada"
                              >
                                <Volume2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <p className="mt-1 text-[11px] font-bold text-slate-500">
                              Ditada: <strong className="text-slate-800">{sess.targetWords[slot]}</strong>
                            </p>
                            <p className="mt-0.5 font-display text-lg font-bold text-indigo-900">
                              {sess.wordsWritten[slot] || '(em branco)'}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-2.5 rounded-2xl border border-slate-200 bg-white p-3 text-xs">
                        <p className="text-[11px] font-bold text-slate-500">
                          Frase ditada:{' '}
                          <strong className="text-slate-800">{sess.targetSentence}</strong>
                        </p>
                        <p className="mt-0.5 font-display text-base font-bold text-indigo-900">
                          Escrita da criança: {sess.sentenceWritten || '(em branco)'}
                        </p>
                      </div>

                      {/* Teacher Manual Phase Validation & Notes */}
                      {sess.validationStatus === 'validado' && !editingIds[sess.id] ? (
                        <div className="mt-3 rounded-2xl border-2 border-emerald-200 bg-emerald-50/90 p-3.5 sm:p-4">
                          <div className="flex flex-wrap items-start justify-between gap-2.5">
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Parecer Validado pela Professora
                                </span>
                                <span
                                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${
                                    DIAGNOSTIC_LEVEL_META[sess.validatedHypothesis].colorBorder
                                  } ${DIAGNOSTIC_LEVEL_META[sess.validatedHypothesis].colorBg} ${
                                    DIAGNOSTIC_LEVEL_META[sess.validatedHypothesis].colorText
                                  }`}
                                >
                                  {DIAGNOSTIC_LEVEL_META[sess.validatedHypothesis].emoji}{' '}
                                  {DIAGNOSTIC_LEVEL_META[sess.validatedHypothesis].label}
                                </span>
                              </div>
                              {sess.teacherNotes ? (
                                <p className="text-xs font-semibold text-emerald-950">
                                  <strong>Observações:</strong> {sess.teacherNotes}
                                </p>
                              ) : (
                                <p className="text-[11px] font-semibold text-emerald-800">
                                  Fase salva e sincronizada no histórico anual de {sess.studentName}.
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setDrafts((prev) => ({
                                  ...prev,
                                  [sess.id]: {
                                    hypothesis: sess.validatedHypothesis || sess.suggestedHypothesis,
                                    notes: sess.teacherNotes || '',
                                    syncPhase: true,
                                  },
                                }));
                                setEditingIds((prev) => ({ ...prev, [sess.id]: true }));
                              }}
                              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-extrabold text-emerald-900 hover:bg-emerald-100"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Editar parecer
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
                            <label className="block space-y-1">
                              <span className="text-[11px] font-extrabold text-slate-700">
                                Validar ou ajustar fase da escrita:
                              </span>
                              <select
                                value={draft.hypothesis}
                                onChange={(e) =>
                                  setDrafts((prev) => ({
                                    ...prev,
                                    [sess.id]: {
                                      ...draft,
                                      hypothesis: e.target.value as DiagnosticHypothesis,
                                    },
                                  }))
                                }
                                className={`w-full rounded-xl border-2 px-3 py-2 text-xs font-extrabold ${validatedMeta.colorBorder} ${validatedMeta.colorBg} ${validatedMeta.colorText}`}
                              >
                                {DIAGNOSTIC_LEVEL_ORDER.map((lvl) => (
                                  <option key={lvl} value={lvl}>
                                    {DIAGNOSTIC_LEVEL_META[lvl].emoji} {DIAGNOSTIC_LEVEL_META[lvl].label}
                                  </option>
                                ))}
                              </select>
                            </label>

                            <label className="block space-y-1 lg:col-span-2">
                              <span className="text-[11px] font-extrabold text-slate-700">
                                Observações pedagógicas da professora:
                              </span>
                              <input
                                type="text"
                                maxLength={500}
                                value={draft.notes}
                                onChange={(e) =>
                                  setDrafts((prev) => ({
                                    ...prev,
                                    [sess.id]: { ...draft, notes: e.target.value },
                                  }))
                                }
                                placeholder="Ex.: Fez leitura apontada identificando sílabas; reforçar família silábica do S e P..."
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold"
                              />
                            </label>
                          </div>

                          {cardErrors[sess.id] && (
                            <p
                              role="alert"
                              className="mt-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-900"
                            >
                              {cardErrors[sess.id]}
                            </p>
                          )}

                          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700">
                              <input
                                type="checkbox"
                                checked={draft.syncPhase}
                                onChange={(e) =>
                                  setDrafts((prev) => ({
                                    ...prev,
                                    [sess.id]: { ...draft, syncPhase: e.target.checked },
                                  }))
                                }
                                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                              />
                              <span>Atualizar também a fase atual no perfil de {sess.studentName}</span>
                            </label>

                            <div className="flex flex-wrap items-center gap-2">
                              {sess.validationStatus === 'validado' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingIds((prev) => ({ ...prev, [sess.id]: false }))
                                  }
                                  className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
                                >
                                  Cancelar
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={savingId === sess.id}
                                onClick={async () => {
                                  setSavingId(sess.id);
                                  setNotice(null);
                                  setCardErrors((prev) => {
                                    const next = { ...prev };
                                    delete next[sess.id];
                                    return next;
                                  });
                                  try {
                                    await onValidateSession(sess.id, {
                                      validatedHypothesis: draft.hypothesis,
                                      teacherNotes: draft.notes,
                                      syncStudentId: draft.syncPhase ? sess.studentId : undefined,
                                      syncPhase: draft.syncPhase
                                        ? hypothesisToLiteracyPhase(draft.hypothesis)
                                        : undefined,
                                    });
                                    setEditingIds((prev) => ({ ...prev, [sess.id]: false }));
                                    setDrafts((prev) => {
                                      const next = { ...prev };
                                      delete next[sess.id];
                                      return next;
                                    });
                                    setNotice({
                                      type: 'ok',
                                      text: `Fase de ${sess.studentName} validada como "${DIAGNOSTIC_LEVEL_META[draft.hypothesis].label}"!`,
                                    });
                                  } catch (err) {
                                    const friendly = formatFriendlyError(
                                      err,
                                      'Erro ao validar sondagem.'
                                    );
                                    setCardErrors((prev) => ({ ...prev, [sess.id]: friendly }));
                                    setNotice({ type: 'err', text: friendly });
                                  } finally {
                                    setSavingId(null);
                                  }
                                }}
                                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60 sm:flex-initial"
                              >
                                <Send className="h-3.5 w-3.5" />
                                <span>
                                  {savingId === sess.id
                                    ? 'Validando...'
                                    : sess.validationStatus === 'validado'
                                      ? 'Salvar Alteração'
                                      : 'Validar Fase & Salvar Parecer'}
                                </span>
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
