import { Clock, Sparkles, TrendingUp } from 'lucide-react';
import { PHASE_LABELS } from '../data/curriculum';
import { HOME_GUIDANCE_BY_PHASE } from '../lib/whatsappSummary';
import type {
  DiagnosticSession,
  DiagnosticSurvey,
  FluencyTimedTest,
  LiteracyPhase,
  StudentProfile,
} from '../types/alfamundo';

interface ParentEvolutionChartsProps {
  student: StudentProfile;
  timedTests: FluencyTimedTest[];
  diagnosticSessions: DiagnosticSession[];
  surveys: DiagnosticSurvey[];
}

const PHASE_STEPS: { id: LiteracyPhase; short: string; emoji: string }[] = [
  { id: 'pre_silabico', short: 'Pré-silábico', emoji: '🌱' },
  { id: 'silabico', short: 'Silábico', emoji: '🌿' },
  { id: 'silabico_alfabetico', short: 'Siláb.-Alfab.', emoji: '🌳' },
  { id: 'alfabetico', short: 'Alfabético', emoji: '🌟' },
];

export function ParentEvolutionCharts({
  student,
  timedTests,
  diagnosticSessions,
  surveys,
}: ParentEvolutionChartsProps) {
  const studentTests = [...timedTests]
    .filter((t) => t.studentId === student.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .slice(-8);

  const guide = HOME_GUIDANCE_BY_PHASE[student.phase] || HOME_GUIDANCE_BY_PHASE.silabico;
  const currentPhaseIdx = Math.max(
    0,
    PHASE_STEPS.findIndex((p) => p.id === student.phase)
  );

  // Build SVG polyline points for PPM curve (goal = 60 PPM)
  const chartW = 360;
  const chartH = 128;
  const padX = 24;
  const padY = 18;
  const maxPpm = Math.max(70, ...studentTests.map((t) => t.ppm + 8));
  const goalY = chartH - padY - (60 / maxPpm) * (chartH - padY * 2);

  const points = studentTests.map((t, idx) => {
    const x =
      studentTests.length === 1
        ? chartW / 2
        : padX + (idx / (studentTests.length - 1)) * (chartW - padX * 2);
    const y = chartH - padY - (Math.min(t.ppm, maxPpm) / maxPpm) * (chartH - padY * 2);
    return { x, y, ppm: t.ppm, date: t.createdAt.slice(5, 10).split('-').reverse().join('/') };
  });

  const polylineStr = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const studentDiagnosticsCount =
    diagnosticSessions.filter((d) => d.studentId === student.id).length +
    surveys.filter((s) => s.studentId === student.id).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* PPM Fluency Progression Chart */}
        <section className="rounded-3xl border-2 border-sky-200 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-1.5 font-display text-base font-bold text-slate-900">
                <TrendingUp className="h-4 w-4 text-sky-600" />
                Evolução da Fluência (Meta: 60 PPM)
              </h3>
              <p className="text-xs font-semibold text-slate-500">
                Palavras lidas corretamente por minuto nas últimas avaliações.
              </p>
            </div>
            {studentTests.length > 0 && (
              <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-extrabold text-sky-900">
                Último: {studentTests[studentTests.length - 1].ppm} PPM
              </span>
            )}
          </div>

          {studentTests.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-sky-200 bg-sky-50/60 p-4 text-center text-xs font-bold text-sky-900">
              Ainda não há testes de Fluência 60 PPM registrados para {student.name}. Assim que fizer o primeiro treino de 1 minuto, a curva aparecerá aqui!
            </div>
          ) : (
            <div className="mt-3">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="h-36 w-full overflow-visible"
                role="img"
                aria-label="Gráfico de evolução de palavras por minuto"
              >
                {/* 60 PPM goal line */}
                <line
                  x1={padX}
                  x2={chartW - padX}
                  y1={goalY}
                  y2={goalY}
                  stroke="#10b981"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
                <text x={chartW - padX} y={goalY - 4} textAnchor="end" fontSize="9" fill="#047857" fontWeight="700">
                  Meta 60 PPM
                </text>

                {/* Baseline */}
                <line
                  x1={padX}
                  x2={chartW - padX}
                  y1={chartH - padY}
                  y2={chartH - padY}
                  stroke="#e2e8f0"
                  strokeWidth="1.5"
                />

                {points.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={polylineStr}
                  />
                )}

                {points.map((pt, i) => (
                  <g key={i}>
                    <circle cx={pt.x} cy={pt.y} r="5" fill="#0284c7" stroke="#fff" strokeWidth="2" />
                    <text x={pt.x} y={pt.y - 9} textAnchor="middle" fontSize="10" fill="#0f172a" fontWeight="800">
                      {pt.ppm}
                    </text>
                    <text x={pt.x} y={chartH - 3} textAnchor="middle" fontSize="9" fill="#64748b" fontWeight="700">
                      {pt.date}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          )}
        </section>

        {/* Psychogenesis Literacy Milestone Timeline */}
        <section className="rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-1.5 font-display text-base font-bold text-slate-900">
                <Sparkles className="h-4 w-4 text-amber-500" />
                Jornada da Alfabetização (BNCC)
              </h3>
              <p className="text-xs font-semibold text-slate-500">
                Etapa atual de {student.name}: <strong>{PHASE_LABELS[student.phase]}</strong>
              </p>
            </div>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-extrabold text-amber-900">
              {studentDiagnosticsCount} sondagem(ns)
            </span>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-2">
            {PHASE_STEPS.map((step, idx) => {
              const reached = idx <= currentPhaseIdx;
              const isCurrent = idx === currentPhaseIdx;
              return (
                <div
                  key={step.id}
                  className={`flex flex-col items-center rounded-2xl border-2 p-2.5 text-center transition ${
                    isCurrent
                      ? 'border-amber-400 bg-amber-50 shadow-xs'
                      : reached
                        ? 'border-emerald-200 bg-emerald-50/70'
                        : 'border-slate-100 bg-slate-50 opacity-65'
                  }`}
                >
                  <span className="text-2xl">{step.emoji}</span>
                  <span className="mt-1 text-[10px] font-extrabold leading-tight text-slate-800">
                    {step.short}
                  </span>
                  <span className="mt-1 text-[9px] font-extrabold uppercase tracking-wide text-slate-500">
                    {isCurrent ? 'Atual' : reached ? 'Conquistado' : 'Próximo'}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="mt-3 rounded-2xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
            🎯 <strong>Objetivo nesta etapa:</strong> {guide.goal}
          </p>
        </section>
      </div>

      {/* Personalized "5 Minutes a Day at Home" Practical Family Guide */}
      <section className="rounded-3xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50/80 via-white to-amber-50/60 p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
              <Clock className="h-3.5 w-3.5" />
              Roteiro Personalizado para {student.name}
            </span>
            <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
              🏡 Guia Prático: 5 Minutos por Dia em Casa
            </h3>
            <p className="text-xs font-bold text-emerald-900/80">{guide.headline}</p>
          </div>
        </div>

        <ol className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {guide.fiveMinRoutine.map((tip, idx) => (
            <li
              key={idx}
              className="rounded-2xl border border-emerald-200 bg-white p-3.5 text-xs font-semibold text-slate-700 shadow-2xs"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-extrabold text-emerald-900">
                {idx + 1}
              </span>
              <p className="mt-1.5 leading-relaxed">{tip}</p>
            </li>
          ))}
        </ol>

        <p className="mt-3 text-xs font-extrabold text-emerald-950">
          📱 Sugestão no AlfaMundo hoje: <span className="font-bold text-slate-700">{guide.recommendedAppAction}</span>
        </p>
      </section>
    </div>
  );
}
