import { CheckCircle2, Compass, HeartHandshake, Lock, Play, ShieldCheck, Sparkles, X } from 'lucide-react';
import {
  ALFAMUNDO_INSTITUTIONAL_TITLE,
  ALFAMUNDO_PEDAGOGICAL_AUTHOR,
  getLumiPersona,
} from '../data/pedagogicalCatalog';
import { ACTIVITY_TYPE_LABELS, findMissionByCode } from '../lib/missionEngine';
import { generateAdaptiveRecommendations } from '../lib/recompositionEngine';
import type {
  GradeYear,
  MissionAttemptRecord,
  MultiYearMission,
  RecompositionAssignment,
  StudentProfile,
} from '../types/alfamundo';

interface RecompositionPortalModalProps {
  student: StudentProfile;
  missionAttempts: MissionAttemptRecord[];
  recompositionAssignments: RecompositionAssignment[];
  onStartMission: (mission: MultiYearMission) => void;
  onClose: () => void;
}

/**
 * Portal da Recomposição das Aprendizagens (visão acolhedora e privada do estudante/família).
 * - Nunca altera o ano escolar do estudante.
 * - Nunca retira estrelas, medalhas ou conquistas já obtidas.
 * - Libera atividades de anos anteriores EXCLUSIVAMENTE quando atribuídas/validadas pela professora.
 * - Também apresenta sugestões de novos desafios do próprio ano escolar no ritmo do aluno.
 */
export function RecompositionPortalModal({
  student,
  missionAttempts,
  recompositionAssignments,
  onStartMission,
  onClose,
}: RecompositionPortalModalProps) {
  const gradeYear: GradeYear = student.gradeYear || 1;
  const persona = getLumiPersona(gradeYear);

  const myAssignments = recompositionAssignments.filter((a) => a.studentId === student.id);
  const activeAssignments = myAssignments.filter((a) => a.status === 'ativa');
  const completedAssignments = myAssignments.filter((a) => a.status === 'concluida');

  const adaptiveChallenges = generateAdaptiveRecommendations(
    student,
    missionAttempts,
    myAssignments
  ).filter((rec) => rec.kind === 'novo_desafio');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-3 backdrop-blur-xs sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Portal da Recomposição das Aprendizagens"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border-2 border-teal-200 bg-white shadow-2xl">
        {/* Cabeçalho acolhedor e discreto */}
        <div className="bg-gradient-to-r from-teal-600 via-emerald-600 to-sky-600 p-5 text-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold tracking-wide text-teal-100 uppercase">
                {ALFAMUNDO_INSTITUTIONAL_TITLE}
              </p>
              <h2 className="font-display mt-1 flex items-center gap-2 text-xl font-black sm:text-2xl">
                <Compass className="h-6 w-6" />
                Portal da Recomposição &amp; Desafios
              </h2>
              <p className="mt-1 text-xs font-semibold text-teal-50">
                Espaço privado de {student.name} ({gradeYear}º ano • {student.turma}) — avance no seu ritmo com a Lumi!
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar Portal da Recomposição"
              className="rounded-xl bg-white/15 p-2 text-white transition hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              Privado (visível apenas para você e sua professora)
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1">
              <HeartHandshake className="h-3.5 w-3.5" />
              Suas estrelas e seu {gradeYear}º ano estão sempre protegidos
            </span>
          </div>
        </div>

        <div className="space-y-5 p-5">
          {/* Fala acolhedora da Lumi */}
          <div className="flex items-start gap-3 rounded-2xl border border-teal-100 bg-teal-50/70 p-3.5">
            <span className="text-2xl" aria-hidden="true">
              {persona.emoji}
            </span>
            <p className="text-xs leading-relaxed font-semibold text-teal-950 sm:text-sm">
              <strong>Lumi:</strong> Cada leitor aprende no seu próprio tempo! Aqui você encontra atividades especiais
              preparadas com carinho pela sua professora para fortalecer habilidades e novos desafios para brilhar ainda mais.
            </p>
          </div>

          {/* Seção 1: Atividades de Recomposição liberadas pela professora */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-extrabold text-slate-900 sm:text-base">
                Atividades de Apoio Liberadas pela Professora
              </h3>
              <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-extrabold text-teal-900">
                {activeAssignments.length} ativa(s)
              </span>
            </div>

            {activeAssignments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center">
                <Lock className="mx-auto mb-1.5 h-5 w-5 text-slate-400" />
                <p className="text-xs font-bold text-slate-700">
                  Nenhuma missão de reforço pendente no momento.
                </p>
                <p className="mt-1 text-[11px] font-semibold text-slate-500">
                  Quando sua professora liberar uma atividade personalizada de recomposição, ela aparecerá aqui com exclusividade para você.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {activeAssignments.map((assignment) => {
                  const mission = findMissionByCode(assignment.missionCode);
                  if (!mission) return null;
                  const typeMeta = ACTIVITY_TYPE_LABELS[mission.activityType];
                  return (
                    <div
                      key={assignment.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-teal-200 bg-white p-3.5 shadow-2xs sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md bg-teal-100 px-2 py-0.5 font-mono text-[10px] font-extrabold text-teal-900">
                            {assignment.missionCode}
                          </span>
                          <span className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold ${typeMeta.badgeClass}`}>
                            {typeMeta.emoji} {typeMeta.label}
                          </span>
                        </div>
                        <p className="text-sm font-extrabold text-slate-900">{mission.title}</p>
                        <p className="text-xs font-semibold text-slate-600">{assignment.reason}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onStartMission(mission);
                        }}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-teal-700"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Iniciar apoio
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Seção 2: Novos desafios adaptativos do próprio ano */}
          {adaptiveChallenges.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="font-display flex items-center gap-1.5 text-sm font-extrabold text-slate-900 sm:text-base">
                <Sparkles className="h-4 w-4 text-amber-500" />
                Novos Desafios no Seu Ritmo ({gradeYear}º ano)
              </h3>
              <div className="space-y-2">
                {adaptiveChallenges.map((rec) => {
                  const mission = findMissionByCode(rec.missionCode);
                  if (!mission) return null;
                  return (
                    <div
                      key={rec.missionCode}
                      className="flex flex-col justify-between gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/50 p-3.5 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <span className="rounded-md bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-extrabold text-amber-900">
                          {mission.missionCode}
                        </span>
                        <p className="mt-1 text-sm font-extrabold text-slate-900">{mission.title}</p>
                        <p className="text-xs font-semibold text-slate-600">{rec.reason}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onStartMission(mission);
                        }}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-amber-600"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Aceitar desafio
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Seção 3: Conquistas concluídas no Portal */}
          {completedAssignments.length > 0 && (
            <section className="space-y-2">
              <h3 className="text-xs font-extrabold tracking-wide text-slate-500 uppercase">
                Atividades de apoio já concluídas ({completedAssignments.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {completedAssignments.map((done) => (
                  <span
                    key={done.id}
                    className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-900"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    {done.missionCode} — {done.missionTitle}
                  </span>
                ))}
              </div>
            </section>
          )}

          <p className="border-t border-slate-100 pt-3 text-center text-[11px] font-semibold text-slate-500">
            Autoria pedagógica: <strong className="text-slate-700">{ALFAMUNDO_PEDAGOGICAL_AUTHOR}</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
