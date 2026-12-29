import { useState } from 'react';
import { CheckCircle2, Compass, PlusCircle, ShieldCheck, Sparkles, Trash2 } from 'lucide-react';
import { ACTIVITY_TYPE_LABELS, findMissionByCode } from '../../lib/missionEngine';
import {
  generateAdaptiveRecommendations,
  getRecompositionCandidateMissions,
} from '../../lib/recompositionEngine';
import type {
  GradeYear,
  MissionAttemptRecord,
  MultiYearMission,
  RecompositionAssignment,
  StudentProfile,
} from '../../types/alfamundo';

interface TeacherRecompositionPanelProps {
  student: StudentProfile;
  missionAttempts: MissionAttemptRecord[];
  recompositionAssignments: RecompositionAssignment[];
  onAssignMission: (
    student: StudentProfile,
    mission: MultiYearMission,
    options: { reason: string; source: 'diagnostico_validado' | 'recomendacao_docente' }
  ) => Promise<void>;
  onRemoveAssignment: (assignmentId: string) => Promise<void>;
}

/**
 * Painel Docente do Portal da Recomposição das Aprendizagens (Etapa 7):
 * - Exibe recomendações automáticas do motor adaptativo (reforço de anos anteriores)
 *   para validação docente em 1 clique.
 * - Permite atribuir manualmente qualquer missão de anos anteriores ao estudante selecionado.
 * - Mantém privacidade total e nunca altera o ano escolar nem retira estrelas do estudante.
 */
export function TeacherRecompositionPanel({
  student,
  missionAttempts,
  recompositionAssignments,
  onAssignMission,
  onRemoveAssignment,
}: TeacherRecompositionPanelProps) {
  const gradeYear: GradeYear = student.gradeYear || 1;
  const studentAssignments = recompositionAssignments.filter((a) => a.studentId === student.id);
  const candidateMissions = getRecompositionCandidateMissions(gradeYear);
  const recommendations = generateAdaptiveRecommendations(
    student,
    missionAttempts,
    studentAssignments
  );
  const reinforcementRecs = recommendations.filter((r) => r.kind === 'reforco_recomposicao');
  const nextChallenges = recommendations.filter((r) => r.kind === 'novo_desafio');

  const [selectedCode, setSelectedCode] = useState<string>(candidateMissions[0]?.missionCode || '');
  const [customReason, setCustomReason] = useState<string>(
    'Atividade de recomposição recomendada para fortalecer leitura e compreensão no seu ritmo.'
  );
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleAssign = async (
    mission: MultiYearMission,
    reason: string,
    source: 'diagnostico_validado' | 'recomendacao_docente'
  ) => {
    setBusyCode(mission.missionCode);
    setFeedback(null);
    try {
      await onAssignMission(student, mission, { reason, source });
      setFeedback(`Missão ${mission.missionCode} liberada no Portal da Recomposição de ${student.name}.`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Não foi possível liberar a missão agora.');
    } finally {
      setBusyCode(null);
    }
  };

  return (
    <section className="space-y-4 rounded-3xl border border-teal-200 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display flex items-center gap-2 text-lg font-extrabold text-teal-950">
            <Compass className="h-5 w-5 text-teal-600" />
            Portal da Recomposição &amp; Recomendações Adaptativas
          </h3>
          <p className="mt-0.5 text-xs font-semibold text-slate-600">
            Estudante selecionado: <strong>{student.name}</strong> ({gradeYear}º ano • {student.turma}).
            Atividades liberadas aqui ficam visíveis apenas para este aluno, sem alterar seu ano escolar nem retirar estrelas.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-[11px] font-extrabold text-teal-900">
          <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
          Privacidade garantida
        </span>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900">
          {feedback}
        </div>
      )}

      {gradeYear === 1 ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs font-semibold text-amber-950">
          <strong>{student.name}</strong> está matriculado no <strong>1º ano</strong> (ano inicial da trilha).
          Para reforço no 1º ano, utilize diretamente o controle de liberação bimestral, o Quadro Fônico e o Ditado Mágico do 1º ano.
          A liberação de missões de anos anteriores no Portal da Recomposição aplica-se a estudantes do 2º ao 5º ano.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Coluna 1: Recomendações automáticas do motor adaptativo */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-slate-700 uppercase">
              <Sparkles className="h-4 w-4 text-teal-600" />
              Sugestões Automáticas de Reforço (validação docente)
            </h4>
            {reinforcementRecs.length === 0 ? (
              <p className="text-xs font-semibold text-slate-500">
                Todas as sugestões prioritárias de reforço já foram atribuídas ou o aluno está em dia.
              </p>
            ) : (
              <div className="space-y-2.5">
                {reinforcementRecs.map((rec) => {
                  const mission = findMissionByCode(rec.missionCode);
                  if (!mission) return null;
                  const meta = ACTIVITY_TYPE_LABELS[mission.activityType];
                  return (
                    <div
                      key={rec.missionCode}
                      className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded bg-teal-100 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-teal-900">
                            {rec.missionCode}
                          </span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-700">
                            {rec.targetGradeYear}º ano
                          </span>
                          <span className={`rounded border px-1.5 py-0.5 text-[10px] font-extrabold ${meta.badgeClass}`}>
                            {meta.emoji} {meta.label}
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={busyCode === rec.missionCode}
                          onClick={() =>
                            void handleAssign(mission, rec.reason, 'diagnostico_validado')
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-extrabold text-white transition hover:bg-teal-700 disabled:opacity-50"
                        >
                          <PlusCircle className="h-3.5 w-3.5" />
                          {busyCode === rec.missionCode ? 'Liberando...' : 'Validar e Liberar'}
                        </button>
                      </div>
                      <p className="mt-1.5 text-xs font-extrabold text-slate-900">{rec.missionTitle}</p>
                      <p className="mt-0.5 text-[11px] font-semibold text-slate-600">{rec.reason}</p>
                    </div>
                  );
                })}
              </div>
            )}

            {nextChallenges.length > 0 && (
              <div className="border-t border-slate-200 pt-3">
                <p className="text-[11px] font-extrabold text-amber-800">
                  Próximos desafios sugeridos no {gradeYear}º ano (autonomia):
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {nextChallenges.map((c) => (
                    <span
                      key={c.missionCode}
                      className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-900"
                    >
                      {c.missionCode}: {c.missionTitle}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Coluna 2: Seleção manual e atribuições ativas/concluídas */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <h4 className="text-xs font-extrabold tracking-wide text-slate-700 uppercase">
              Liberar Missão Específica de Anos Anteriores
            </h4>
            {candidateMissions.length > 0 ? (
              <div className="space-y-2">
                <select
                  value={selectedCode}
                  onChange={(e) => setSelectedCode(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
                >
                  {candidateMissions.map((m) => (
                    <option key={m.missionCode} value={m.missionCode}>
                      [{m.gradeYear}º ano] {m.missionCode} — {m.title}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  maxLength={300}
                  placeholder="Observação acolhedora para o aluno/família..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
                />
                <button
                  type="button"
                  disabled={!selectedCode || busyCode === selectedCode}
                  onClick={() => {
                    const mission = findMissionByCode(selectedCode);
                    if (mission) {
                      void handleAssign(mission, customReason, 'recomendacao_docente');
                    }
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                >
                  <PlusCircle className="h-4 w-4" />
                  Liberar no Portal de {student.name}
                </button>
              </div>
            ) : (
              <p className="text-xs font-semibold text-slate-500">
                Nenhuma missão de ano anterior registrada para este nível.
              </p>
            )}

            {/* Lista de atribuições do aluno */}
            <div className="border-t border-slate-200 pt-3">
              <p className="mb-2 text-[11px] font-extrabold text-slate-700">
                Missões no Portal de {student.name} ({studentAssignments.length})
              </p>
              {studentAssignments.length === 0 ? (
                <p className="text-[11px] font-semibold text-slate-500">
                  Nenhuma missão atribuída ainda.
                </p>
              ) : (
                <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
                  {studentAssignments.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] font-extrabold text-teal-900">
                            {a.missionCode}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                              a.status === 'concluida'
                                ? 'bg-emerald-100 text-emerald-900'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {a.status === 'concluida' ? (
                              <span className="inline-flex items-center gap-0.5">
                                <CheckCircle2 className="h-3 w-3" />
                                Concluída
                              </span>
                            ) : (
                              'Ativa'
                            )}
                          </span>
                        </div>
                        <p className="truncate font-bold text-slate-800">{a.missionTitle}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onRemoveAssignment(a.id)}
                        title="Remover do Portal da Recomposição"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
