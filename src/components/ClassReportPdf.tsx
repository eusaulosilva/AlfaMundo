import { Printer, X } from 'lucide-react';
import { PHASE_LABELS } from '../data/curriculum';
import { computeStudentDescriptorMastery, SAEB_DESCRIPTORS_1ANO } from '../data/pedagogy';
import type {
  AttemptLog,
  DiagnosticSurvey,
  FluencyTimedTest,
  LiteracyPhase,
  ReadingEntry,
  StudentProfile,
} from '../types/alfamundo';

interface ClassReportPdfProps {
  students: StudentProfile[];
  selectedTurma: string;
  teacherName: string;
  attemptLogs: AttemptLog[];
  timedTests: FluencyTimedTest[];
  readingEntries: ReadingEntry[];
  surveys: DiagnosticSurvey[];
  onClose: () => void;
}

const PHASE_ORDER: LiteracyPhase[] = [
  'pre_silabico',
  'silabico',
  'silabico_alfabetico',
  'alfabetico',
];

export function ClassReportPdf({
  students,
  selectedTurma,
  teacherName,
  attemptLogs,
  timedTests,
  readingEntries,
  surveys,
  onClose,
}: ClassReportPdfProps) {
  const turmaStudents =
    selectedTurma === 'todas'
      ? students
      : students.filter((s) => s.turma === selectedTurma);

  const totalStudents = turmaStudents.length;
  const phaseCounts: Record<LiteracyPhase, number> = {
    pre_silabico: 0,
    silabico: 0,
    silabico_alfabetico: 0,
    alfabetico: 0,
  };
  for (const s of turmaStudents) {
    phaseCounts[s.phase] = (phaseCounts[s.phase] || 0) + 1;
  }

  const studentBestPpm = turmaStudents.map((s) => {
    const tests = timedTests.filter((t) => t.studentId === s.id);
    return tests.reduce((m, t) => Math.max(m, t.ppm), 0);
  });
  const evaluatedPpm = studentBestPpm.filter((v) => v > 0);
  const avgPpm =
    evaluatedPpm.length > 0
      ? Math.round(evaluatedPpm.reduce((a, b) => a + b, 0) / evaluatedPpm.length)
      : 0;
  const reachedGoalCount = studentBestPpm.filter((v) => v >= 60).length;

  // Collective SAEB/CNCA H01-H11 summary across all students in the selected class
  const saebSummary = SAEB_DESCRIPTORS_1ANO.map((desc) => {
    let consolidado = 0;
    let desenvolvimento = 0;
    let atencao = 0;
    for (const s of turmaStudents) {
      const matrix = computeStudentDescriptorMastery(s, attemptLogs, surveys);
      const status = matrix[desc.code];
      if (status === 'consolidado') consolidado += 1;
      else if (status === 'desenvolvimento') desenvolvimento += 1;
      else atencao += 1;
    }
    return { desc, consolidado, desenvolvimento, atencao };
  });

  const priorityDescriptors = [...saebSummary]
    .sort((a, b) => b.atencao - a.atencao)
    .slice(0, 3);

  const generatedDate = new Date().toLocaleDateString('pt-BR');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mapa Consolidado da Turma em PDF"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/65 p-3 backdrop-blur-xs sm:p-6 print:static print:overflow-visible print:bg-white print:p-0"
    >
      <div className="mx-auto max-w-4xl rounded-3xl bg-white p-5 shadow-2xl sm:p-8 print:max-w-none print:rounded-none print:p-0 print:shadow-none">
        {/* Non-print action bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 print:hidden">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              📊 Mapa Consolidado da Turma (A4 / PDF)
            </h2>
            <p className="text-xs font-bold text-slate-500">
              Pronto para imprimir ou salvar como PDF no navegador para reuniões pedagógicas e coordenação.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-playful inline-flex min-h-[42px] items-center gap-2 rounded-2xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-sky-700"
            >
              <Printer className="h-4 w-4" />
              <span>Imprimir / Salvar PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 hover:bg-slate-200"
              aria-label="Fechar relatório da turma"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable A4 Sheet */}
        <div className="space-y-5 text-slate-900">
          {/* Official Lumi Masthead */}
          <header className="flex items-center justify-between gap-4 border-b-2 border-amber-400 pb-3">
            <div className="flex items-center gap-3">
              <img
                src="/mascote-lumi.png"
                alt="AlfaMundo"
                className="h-14 w-14 rounded-2xl border border-amber-200 bg-amber-50 p-1 object-contain"
              />
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700">
                  AlfaMundo • 1º ao 5º Ano do Ensino Fundamental • BNCC &amp; SAEB/CNCA
                </p>
                <h1 className="font-display text-2xl font-bold text-slate-900">
                  Mapa Consolidado da Turma — {selectedTurma === 'todas' ? 'Todas as Turmas' : selectedTurma}
                </h1>
                <p className="text-xs font-bold text-slate-600">
                  Educador(a): {teacherName} • Emitido em {generatedDate}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-extrabold text-sky-700">{totalStudents}</p>
              <p className="text-[11px] font-bold text-slate-500">Estudantes</p>
            </div>
          </header>

          {/* Summary KPI Row */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 print:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[10px] font-extrabold uppercase text-slate-500">Alfabéticos</p>
              <p className="mt-0.5 text-xl font-extrabold text-emerald-700">
                {phaseCounts.alfabetico}{' '}
                <span className="text-xs font-bold text-slate-500">
                  ({totalStudents ? Math.round((phaseCounts.alfabetico / totalStudents) * 100) : 0}%)
                </span>
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[10px] font-extrabold uppercase text-slate-500">Silábico / Transição</p>
              <p className="mt-0.5 text-xl font-extrabold text-sky-700">
                {phaseCounts.silabico + phaseCounts.silabico_alfabetico}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[10px] font-extrabold uppercase text-slate-500">Média Fluência</p>
              <p className="mt-0.5 text-xl font-extrabold text-amber-700">
                {avgPpm > 0 ? `${avgPpm} PPM` : '—'}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[10px] font-extrabold uppercase text-slate-500">Meta 60 PPM</p>
              <p className="mt-0.5 text-xl font-extrabold text-violet-700">
                {reachedGoalCount}/{totalStudents}
              </p>
            </div>
          </section>

          {/* Distribution by Psychogenesis Phase */}
          <section className="rounded-2xl border border-slate-200 p-4">
            <h2 className="text-sm font-extrabold text-slate-900">
              1. Distribuição por Hipótese da Psicogênese da Escrita (BNCC EF01LP02/05–08)
            </h2>
            <div className="mt-3 space-y-2">
              {PHASE_ORDER.map((phase) => {
                const count = phaseCounts[phase];
                const pct = totalStudents ? Math.round((count / totalStudents) * 100) : 0;
                return (
                  <div key={phase} className="flex items-center gap-3 text-xs">
                    <span className="w-36 shrink-0 font-extrabold text-slate-700">
                      {PHASE_LABELS[phase]}
                    </span>
                    <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          phase === 'alfabetico'
                            ? 'bg-emerald-500'
                            : phase === 'silabico_alfabetico'
                              ? 'bg-sky-500'
                              : phase === 'silabico'
                                ? 'bg-amber-400'
                                : 'bg-rose-400'
                        }`}
                        style={{ width: `${Math.max(count > 0 ? 6 : 0, pct)}%` }}
                      />
                    </div>
                    <span className="w-20 shrink-0 text-right font-extrabold text-slate-700">
                      {count} ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Individual Roster Table */}
          <section className="rounded-2xl border border-slate-200 p-4">
            <h2 className="text-sm font-extrabold text-slate-900">
              2. Panorama Individual dos Estudantes
            </h2>
            {turmaStudents.length === 0 ? (
              <p className="mt-2 text-xs font-bold text-slate-500">Nenhum estudante nesta turma.</p>
            ) : (
              <div className="mt-2 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                      <th className="py-2 pr-2">Estudante</th>
                      <th className="py-2 pr-2">Turma</th>
                      <th className="py-2 pr-2">Hipótese Atual</th>
                      <th className="py-2 pr-2 text-center">Estrelas</th>
                      <th className="py-2 pr-2 text-center">Missões</th>
                      <th className="py-2 pr-2 text-center">Palavras</th>
                      <th className="py-2 text-right">Melhor PPM</th>
                    </tr>
                  </thead>
                  <tbody>
                    {turmaStudents.map((s) => {
                      const sLogs = attemptLogs.filter((l) => l.studentId === s.id);
                      const sPpm = timedTests
                        .filter((t) => t.studentId === s.id)
                        .reduce((m, t) => Math.max(m, t.ppm), 0);
                      const sWords = readingEntries
                        .filter((r) => r.studentId === s.id)
                        .reduce((acc, r) => acc + r.completedCount, 0);
                      return (
                        <tr key={s.id} className="border-b border-slate-100">
                          <td className="py-1.5 pr-2 font-extrabold text-slate-900">{s.name}</td>
                          <td className="py-1.5 pr-2 font-semibold text-slate-600">{s.turma}</td>
                          <td className="py-1.5 pr-2 font-bold text-sky-800">{PHASE_LABELS[s.phase]}</td>
                          <td className="py-1.5 pr-2 text-center font-bold">{s.totalStarsEarned} ⭐</td>
                          <td className="py-1.5 pr-2 text-center font-bold">{sLogs.length}</td>
                          <td className="py-1.5 pr-2 text-center font-bold">{sWords}</td>
                          <td className="py-1.5 text-right font-extrabold">
                            {sPpm > 0 ? `${sPpm} PPM` : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Collective SAEB / CNCA H01-H11 Matrix */}
          <section className="rounded-2xl border border-slate-200 p-4">
            <h2 className="text-sm font-extrabold text-slate-900">
              3. Matriz Coletiva SAEB / CNCA (H01–H11) & Prioridades de Intervenção
            </h2>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 print:grid-cols-2">
              {saebSummary.map(({ desc, consolidado, desenvolvimento, atencao }) => (
                <div
                  key={desc.code}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-[11px]"
                >
                  <div className="min-w-0">
                    <span className="font-extrabold text-slate-900">{desc.code}</span>{' '}
                    <span className="font-semibold text-slate-600">— {desc.shortTitle}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 font-extrabold">
                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-800">
                      ✓ {consolidado}
                    </span>
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800">
                      ◐ {desenvolvimento}
                    </span>
                    <span className="rounded bg-rose-100 px-1.5 py-0.5 text-rose-800">
                      ! {atencao}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {priorityDescriptors.length > 0 && totalStudents > 0 && (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs">
                <p className="font-extrabold text-amber-950">
                  🎯 Foco coletivo sugerido para o próximo plano semanal:
                </p>
                <p className="mt-1 font-semibold text-amber-900">
                  {priorityDescriptors
                    .map((p) => `${p.desc.code} (${p.desc.shortTitle} — ${p.atencao} em atenção)`)
                    .join(' • ')}
                </p>
              </div>
            )}
          </section>

          <footer className="flex items-center justify-between border-t border-slate-200 pt-2 text-[10px] font-bold text-slate-400">
            <span>AlfaMundo — Plataforma do 1º ao 5º Ano (BNCC &amp; SAEB/CNCA)</span>
            <span>alfamundo.cloud.run</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
