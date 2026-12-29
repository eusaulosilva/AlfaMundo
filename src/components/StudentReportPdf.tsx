import { useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Award, BookOpen, Printer, X } from 'lucide-react';
import { BNCC_SKILLS_1ANO_SEED } from '../data/bnccCatalog';
import { PHASE_LABELS } from '../data/curriculum';
import { computeStudentDescriptorMastery, SAEB_DESCRIPTORS_1ANO } from '../data/pedagogy';
import { DIAGNOSTIC_LEVEL_META } from '../lib/psychogenesisClassifier';
import type {
  AttemptLog,
  BnccSkill,
  DiagnosticSession,
  DiagnosticSurvey,
  FluencyTimedTest,
  ReadingEntry,
  StudentProfile,
} from '../types/alfamundo';

interface StudentReportPdfProps {
  student: StudentProfile;
  logs: AttemptLog[];
  readingEntries: ReadingEntry[];
  timedTests: FluencyTimedTest[];
  diagnosticSessions: DiagnosticSession[];
  surveys: DiagnosticSurvey[];
  bnccSkills?: BnccSkill[];
  teacherName?: string;
  onClose: () => void;
}

/**
 * Boletim Pedagógico Individual em formato pronto para impressão / Salvar como PDF (A4).
 * Reúne evolução psicogenética (1º–4º bimestre), curva de fluência rumo a 60 PPM, SAEB/CNCA e BNCC.
 */
export function StudentReportPdf({
  student,
  logs,
  readingEntries,
  timedTests,
  diagnosticSessions,
  surveys,
  bnccSkills = BNCC_SKILLS_1ANO_SEED,
  teacherName = 'Professora do 1º Ano',
  onClose,
}: StudentReportPdfProps) {
  const report = useMemo(() => {
    const sLogs = logs.filter((l) => l.studentId === student.id);
    const sReading = readingEntries.filter((e) => e.studentId === student.id);
    const sTests = timedTests
      .filter((t) => t.studentId === student.id)
      .slice()
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    const sDiagnostics = diagnosticSessions
      .filter((d) => d.studentId === student.id)
      .slice()
      .sort((a, b) => a.bimester - b.bimester || a.createdAt.localeCompare(b.createdAt));
    const sSurveys = surveys
      .filter((s) => s.studentId === student.id)
      .slice()
      .sort((a, b) => a.bimester - b.bimester);

    const totalQuestions = sLogs.reduce((acc, l) => acc + l.totalQuestions, 0);
    const totalScore = sLogs.reduce((acc, l) => acc + l.score, 0);
    const avgAccuracy = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;
    const bestPpm = sTests.reduce((m, t) => Math.max(m, t.ppm), 0);
    const totalWordsRead = sReading.reduce((acc, e) => acc + e.completedCount, 0);
    const activeReadingDays = sReading.filter((e) => e.completedCount > 0).length;

    const difficultWordsCount = new Map<string, number>();
    sTests.forEach((t) => {
      t.difficultWords.forEach((w) => {
        difficultWordsCount.set(w, (difficultWordsCount.get(w) || 0) + 1);
      });
    });
    const topDifficultWords = Array.from(difficultWordsCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([word]) => word);

    const practicedBncc = Array.from(
      new Set([
        ...sLogs.map((l) => l.bnccCode),
        ...sDiagnostics.flatMap((d) => d.bnccCodes),
        ...(sTests.length > 0 ? ['EF12LP01', 'EF01LP01', 'EF01LP12'] : []),
      ])
    );

    const skillLookup = new Map(bnccSkills.map((s) => [s.code, s]));
    const saebMastery = computeStudentDescriptorMastery(student, logs, surveys);

    return {
      sLogs,
      sTests: sTests.slice(-6),
      sDiagnostics,
      sSurveys,
      avgAccuracy,
      bestPpm,
      totalWordsRead,
      activeReadingDays,
      topDifficultWords,
      saebMastery,
      practicedBncc: practicedBncc
        .map((code) => skillLookup.get(code))
        .filter((s): s is BnccSkill => Boolean(s)),
    };
  }, [student, logs, readingEntries, timedTests, diagnosticSessions, surveys, bnccSkills]);

  const phaseInfo = PHASE_LABELS[student.phase];
  const issuedDate = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Boletim Pedagógico de ${student.name}`}
      className="print-modal-sheet fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 p-3 backdrop-blur-xs print:static print:inset-auto print:bg-white print:p-0 sm:p-6"
    >
      <div className="mx-auto max-w-4xl rounded-3xl bg-white shadow-2xl print:max-w-none print:rounded-none print:shadow-none">
        {/* Top action bar (hidden when printing) */}
        <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-t-3xl border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <img
              src="/icon-192.png?v=3"
              alt="Logo AlfaMundo Lumi"
              className="h-7 w-7 rounded-lg object-cover"
            />
            <span className="text-sm font-extrabold text-slate-900">
              Boletim Pedagógico Individual (PDF / Impressão A4)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-indigo-700"
            >
              <Printer className="h-4 w-4" />
              Imprimir / Salvar em PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
              Fechar
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <article className="space-y-6 p-5 text-slate-900 sm:p-8 print:p-4">
          {/* Header with Official AlfaMundo + Lumi Owl Logo */}
          <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-indigo-200 pb-4">
            <div className="flex items-center gap-3.5">
              <img
                src="/logo-alfamundo.png?v=3"
                alt="Logo Oficial AlfaMundo — Coruja Lumi"
                className="h-20 w-20 shrink-0 rounded-2xl object-cover shadow-xs ring-2 ring-lime-300"
              />
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
                  AlfaMundo • {student.gradeYear || 1}º Ano do Ensino Fundamental • Alinhado à BNCC
                </p>
                <h1 className="mt-1 font-display text-2xl font-bold text-slate-950 sm:text-3xl">
                  Boletim Pedagógico {(student.gradeYear || 1) === 1 ? 'de Alfabetização' : `— ${student.gradeYear}º Ano`}
                </h1>
                <p className="mt-1 text-xs font-semibold text-slate-600">
                  Emitido em {issuedDate} • Responsável pedagógico: {teacherName}
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5 text-right">
              <p className="text-sm font-black text-indigo-950">{student.name}</p>
              <p className="text-xs font-bold text-indigo-800">
                {student.turma}
                {student.turno ? ` • ${student.turno}` : ''}
              </p>
              <p className="mt-0.5 text-[11px] font-extrabold text-emerald-800">
                Fase atual: {phaseInfo}
              </p>
            </div>
          </header>

          {/* KPI Summary */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3">
              <p className="text-[10px] font-extrabold uppercase text-amber-800">Estrelas ganhas</p>
              <p className="mt-1 font-display text-2xl font-bold text-amber-950">
                ⭐ {student.totalStarsEarned}
              </p>
              <p className="text-[11px] font-semibold text-amber-900">
                {(student.gradeYear || 1) === 1
                  ? `${student.badges.length}/6 territórios`
                  : `Trilha ${student.gradeYear}º Ano BNCC/SAEB`}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3">
              <p className="text-[10px] font-extrabold uppercase text-emerald-800">
                Precisão nas missões
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-emerald-950">
                {report.avgAccuracy}%
              </p>
              <p className="text-[11px] font-semibold text-emerald-900">
                {report.sLogs.length} missão(ões)
              </p>
            </div>
            <div className="rounded-2xl border border-violet-200 bg-violet-50/60 p-3">
              <p className="text-[10px] font-extrabold uppercase text-violet-800">
                {(student.gradeYear || 1) === 1 ? 'Fluência (Meta 60 PPM)' : 'Fluência Leitora'}
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-violet-950">
                {report.bestPpm} PPM
              </p>
              <p className="text-[11px] font-semibold text-violet-900">
                {(student.gradeYear || 1) === 1
                  ? report.bestPpm >= 60
                    ? 'Meta de 60 PPM atingida!'
                    : `${Math.min(100, Math.round((report.bestPpm / 60) * 100))}% da meta`
                  : 'Indicador complementar (sem meta fixa)'}
              </p>
            </div>
            <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-3">
              <p className="text-[10px] font-extrabold uppercase text-sky-800">
                Caderno de Leitura
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-sky-950">
                {report.totalWordsRead} palavras
              </p>
              <p className="text-[11px] font-semibold text-sky-900">
                {report.activeReadingDays} dia(s) de treino
              </p>
            </div>
          </section>

          {/* Psychogenesis Diagnostic Evolution */}
          <section className="space-y-2.5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <Award className="h-5 w-5 text-indigo-600" />
              Evolução da Hipótese de Escrita (Sondagem BNCC — 1º ao 4º Bimestre)
            </h2>
            {report.sDiagnostics.length === 0 && report.sSurveys.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600">
                Nenhuma sondagem diagnóstica registrada para {student.name} até o momento.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-[11px] font-extrabold uppercase text-slate-700">
                    <tr>
                      <th className="px-3 py-2">Bimestre</th>
                      <th className="px-3 py-2">Tema / Data</th>
                      <th className="px-3 py-2">Escrita Registrada</th>
                      <th className="px-3 py-2">Hipótese</th>
                      <th className="px-3 py-2">Observações Docentes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {report.sDiagnostics.map((d) => {
                      const meta = DIAGNOSTIC_LEVEL_META[d.validatedHypothesis];
                      return (
                        <tr key={d.id}>
                          <td className="px-3 py-2 font-extrabold">{d.bimester}º Bim.</td>
                          <td className="px-3 py-2 font-semibold">
                            {d.semanticField}
                            <div className="text-[10px] text-slate-500">
                              {new Date(d.createdAt).toLocaleDateString('pt-BR')}
                            </div>
                          </td>
                          <td className="px-3 py-2 font-mono text-[11px]">
                            {[
                              d.wordsWritten.polissilaba,
                              d.wordsWritten.trissilaba,
                              d.wordsWritten.dissilaba,
                              d.wordsWritten.monossilaba,
                            ]
                              .filter(Boolean)
                              .join(' • ') || '—'}
                          </td>
                          <td className="px-3 py-2 font-extrabold text-indigo-900">
                            {meta.label}
                            <div className="text-[10px] font-bold text-slate-500">
                              {d.validationStatus === 'validado' ? '✓ Validado' : 'Sugestão inicial'}
                            </div>
                          </td>
                          <td className="px-3 py-2 text-slate-700">
                            {d.teacherNotes || d.suggestedReason || '—'}
                          </td>
                        </tr>
                      );
                    })}
                    {report.sSurveys.map((s) => {
                      const meta = DIAGNOSTIC_LEVEL_META[s.hypothesis];
                      return (
                        <tr key={s.id} className="bg-slate-50/50">
                          <td className="px-3 py-2 font-extrabold">{s.bimester}º Bim.</td>
                          <td className="px-3 py-2 font-semibold">{s.semanticField} (Ficha)</td>
                          <td className="px-3 py-2 font-mono text-[11px]">
                            {[
                              s.wordsWritten.polissilaba,
                              s.wordsWritten.trissilaba,
                              s.wordsWritten.dissilaba,
                              s.wordsWritten.monossilaba,
                            ]
                              .filter(Boolean)
                              .join(' • ') || '—'}
                          </td>
                          <td className="px-3 py-2 font-extrabold text-indigo-900">{meta.label}</td>
                          <td className="px-3 py-2 text-slate-700">{s.notes || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* 60 PPM Timed Fluency Chart */}
          <section className="space-y-2.5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <BookOpen className="h-5 w-5 text-violet-600" />
              Evolução da Fluência Leitora Cronometrada (Meta: 60 PPM)
            </h2>
            {report.sTests.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600">
                Ainda não há testes cronometrados de 60 PPM registrados para este estudante.
              </p>
            ) : (
              <div className="space-y-2 rounded-2xl border border-slate-200 p-4">
                {report.sTests.map((t) => {
                  const pct = Math.min(100, Math.round((t.ppm / 80) * 100));
                  return (
                    <div key={t.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="truncate">
                          {new Date(t.createdAt).toLocaleDateString('pt-BR')} — {t.bankName}
                        </span>
                        <span className={t.goalMet ? 'text-emerald-700' : 'text-violet-800'}>
                          {t.ppm} PPM ({t.accuracyPercent}% precisão)
                        </span>
                      </div>
                      <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${
                            t.goalMet ? 'bg-emerald-500' : 'bg-violet-500'
                          }`}
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                        {/* 60 PPM target marker at 75% of 80 PPM scale */}
                        <div
                          title="Meta 60 PPM"
                          className="absolute top-0 bottom-0 w-0.5 bg-amber-600"
                          style={{ left: '75%' }}
                        />
                      </div>
                    </div>
                  );
                })}
                {report.topDifficultWords.length > 0 && (
                  <p className="pt-2 text-xs font-semibold text-slate-700">
                    <strong>Palavras sugeridas para reforço de leitura:</strong>{' '}
                    {report.topDifficultWords.join(', ')}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* SAEB / CNCA Descriptor Matrix (H01–H11) */}
          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Matriz de Domínio SAEB / CNCA (1º Ano — H01 a H11)
            </h2>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {SAEB_DESCRIPTORS_1ANO.map((desc) => {
                const status = report.saebMastery[desc.code];
                const badgeClass =
                  status === 'consolidado'
                    ? 'bg-emerald-100 text-emerald-900'
                    : status === 'desenvolvimento'
                      ? 'bg-amber-100 text-amber-950'
                      : status === 'atencao'
                        ? 'bg-rose-100 text-rose-900'
                        : 'bg-slate-100 text-slate-600';
                const statusLabel =
                  status === 'consolidado'
                    ? 'Consolidado'
                    : status === 'desenvolvimento'
                      ? 'Em Desenv.'
                      : status === 'atencao'
                        ? 'Intervenção'
                        : 'Não avaliado';
                return (
                  <div
                    key={desc.code}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-[11px]"
                  >
                    <div className="min-w-0">
                      <span className="font-mono font-black text-slate-900">{desc.code}</span>
                      <span className="ml-1.5 truncate font-semibold text-slate-700">
                        {desc.shortTitle}
                      </span>
                    </div>
                    <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${badgeClass}`}>
                      {statusLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* BNCC Skills Practiced */}
          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Habilidades BNCC (1º Ano) Evidenciadas
            </h2>
            {report.practicedBncc.length === 0 ? (
              <p className="text-xs font-semibold text-slate-600">
                As habilidades BNCC aparecerão aqui conforme as atividades forem realizadas.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {report.practicedBncc.map((skill) => (
                  <div
                    key={skill.code}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 text-xs"
                  >
                    <span className="inline-block rounded-md bg-indigo-100 px-2 py-0.5 font-mono text-[11px] font-black text-indigo-900">
                      {skill.code}
                    </span>
                    <span className="ml-2 font-bold text-slate-800">{skill.knowledgeObject}</span>
                    <p className="mt-1 text-[11px] text-slate-600">{skill.description}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Signatures + Official Lumi Branded Footer */}
          <footer className="mt-8 space-y-6 border-t border-slate-200 pt-8 text-center text-xs font-bold text-slate-600">
            <div className="grid grid-cols-2 gap-8">
              <div>
                <div className="mx-auto mb-2 w-4/5 border-b border-slate-400" />
                <p>{teacherName}</p>
                <p className="text-[10px] font-semibold text-slate-500">Professora Responsável</p>
              </div>
              <div>
                <div className="mx-auto mb-2 w-4/5 border-b border-slate-400" />
                <p>Assinatura do Responsável</p>
                <p className="text-[10px] font-semibold text-slate-500">Família de {student.name}</p>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-left text-[10px] font-bold text-slate-500">
              <div className="flex items-center gap-2">
                <img
                  src="/icon-192.png?v=3"
                  alt="Logo AlfaMundo — Coruja Lumi"
                  className="h-6 w-6 rounded-md object-cover"
                />
                <span>ALFAMUNDO • MASCOTE LUMI • ALFABETIZAÇÃO 1º ANO BNCC</span>
              </div>
              <span>alfamundo.cloud.run</span>
            </div>
          </footer>
        </article>
      </div>
    </div>,
    document.body
  );
}
