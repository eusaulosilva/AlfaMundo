import { useEffect, useState } from 'react';
import { FileText, Printer } from 'lucide-react';
import {
  generatePedagogicalInterventions,
  PHASE_LABELS,
  READING_NOTEBOOK_DAYS,
  TERRITORIES,
} from '../data/curriculum';
import { ALL_GRADE_YEARS } from '../data/pedagogicalCatalog';
import {
  computeStudentDescriptorMastery,
  FLUENCY_LABELS,
  HYPOTHESIS_LABELS,
  SAEB_DESCRIPTORS_1ANO,
} from '../data/pedagogy';
import { getMissionsForGrade } from '../lib/missionEngine';
import type {
  AttemptLog,
  BimesterNumber,
  DiagnosticSession,
  DiagnosticSurvey,
  FluencyRecord,
  FluencyTimedTest,
  GradeYear,
  ReadingEntry,
  StudentProfile,
} from '../types/alfamundo';
import { MultiYearPrintableSheet } from './MultiYearPrintableSheet';

import {
  GLUED_SENTENCES_WORKSHEET,
  INITIAL_SYLLABLE_WORKSHEET,
  LETTERS_H01_H03_WORKSHEET,
  MINIMAL_PAIRS_WORKSHEET,
  PRINTABLE_SHEET_OPTIONS,
  RHYME_PAIRS_WORKSHEET,
  SAEB_SIMULADO_WORKSHEET,
  SENTENCE_TRAIN_WORKSHEET,
  WORD_BUILD_WORKSHEET,
  type SheetKind,
} from "../data/printableWorksheets";

export {
  GLUED_SENTENCES_WORKSHEET,
  INITIAL_SYLLABLE_WORKSHEET,
  LETTERS_H01_H03_WORKSHEET,
  MINIMAL_PAIRS_WORKSHEET,
  PRINTABLE_SHEET_OPTIONS,
  RHYME_PAIRS_WORKSHEET,
  SAEB_SIMULADO_WORKSHEET,
  SENTENCE_TRAIN_WORKSHEET,
  WORD_BUILD_WORKSHEET,
  type SaebSimuladoQuestion,
  type SheetKind,
} from "../data/printableWorksheets";

export type PrintableBatchScope = 'single' | 'all' | 'blank' | `turma:${string}`;

interface PrintableStudioProps {
  student: StudentProfile;
  students?: StudentProfile[];
  teacherName?: string;
  attemptLogs: AttemptLog[];
  readingEntries: ReadingEntry[];
  surveys: DiagnosticSurvey[];
  diagnosticSessions?: DiagnosticSession[];
  fluencyRecords: FluencyRecord[];
  timedTests?: FluencyTimedTest[];
  initialSheet?: SheetKind;
  printScope?: PrintableBatchScope;
  onChangePrintScope?: (scope: PrintableBatchScope) => void;
}

const MASTERY_TEXT = {
  consolidado: 'Consolidado',
  desenvolvimento: 'Em Desenvolvimento',
  atencao: 'Em Intervenção',
  pendente: 'Não avaliado',
} as const;

export function PrintableStudio({
  student,
  students = [],
  teacherName = 'Professora Kátia Valeria Rocha',
  attemptLogs,
  readingEntries,
  surveys,
  diagnosticSessions = [],
  fluencyRecords,
  timedTests = [],
  initialSheet = 'boletim',
  printScope: controlledScope,
  onChangePrintScope,
}: PrintableStudioProps) {
  const [studioMode, setStudioMode] = useState<'legacy_1ano' | 'multi_year'>('legacy_1ano');
  const [multiYearGrade, setMultiYearGrade] = useState<GradeYear>(student.gradeYear || 2);
  const [multiYearBimester, setMultiYearBimester] = useState<BimesterNumber | 0>(0);
  const [selectedMissionCode, setSelectedMissionCode] = useState<string>('');
  const [sheetKind, setSheetKind] = useState<SheetKind>(initialSheet);
  const [internalScope, setInternalScope] = useState<PrintableBatchScope>('single');
  const [schoolName, setSchoolName] = useState('Escola Municipal — Projeto AlfaMundo');
  const [teacherLabel, setTeacherLabel] = useState(teacherName);
  const [uppercaseSheet, setUppercaseSheet] = useState(true);
  const [showSaebAnswerKey, setShowSaebAnswerKey] = useState(false);
  const [notebookBimesterIdx, setNotebookBimesterIdx] = useState(0);

  const multiYearMissionsAll = getMissionsForGrade(multiYearGrade);
  const multiYearMissionsFiltered =
    multiYearBimester === 0
      ? multiYearMissionsAll
      : multiYearMissionsAll.filter((m) => m.bimester === multiYearBimester);
  const selectedMultiYearMission =
    multiYearMissionsFiltered.find((m) => m.missionCode === selectedMissionCode) ||
    multiYearMissionsFiltered[0] ||
    null;

  const printScope = controlledScope ?? internalScope;
  const setPrintScope = (next: PrintableBatchScope) => {
    setInternalScope(next);
    onChangePrintScope?.(next);
  };

  useEffect(() => {
    setSheetKind(initialSheet);
  }, [initialSheet]);

  useEffect(() => {
    if (teacherName) {
      setTeacherLabel(teacherName);
    }
  }, [teacherName]);

  const todayBr = new Date().toLocaleDateString('pt-BR');
  const roster = students.length > 0 ? students : [student];
  const uniqueTurmas = Array.from(new Set(roster.map((s) => s.turma).filter(Boolean)));
  const sheetOptions = PRINTABLE_SHEET_OPTIONS;
  const isReport = studioMode === 'legacy_1ano' && sheetKind === 'boletim';

  // Blank xerox template only applies to activity worksheets (Boletim requires student data)
  const effectiveScope: PrintableBatchScope =
    isReport && printScope === 'blank' ? 'single' : printScope;

  const sheetsToRender: Array<StudentProfile | null> =
    effectiveScope === 'blank'
      ? [null]
      : effectiveScope === 'all'
        ? roster
        : effectiveScope.startsWith('turma:')
          ? roster.filter((s) => s.turma === effectiveScope.slice(6))
          : [student];

  const finalSheets = sheetsToRender.length > 0 ? sheetsToRender : [student];

  return (
    <div className="space-y-6">
      {/* Controls (hidden when printing) */}
      <section className="no-print rounded-3xl border-2 border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-900">
              <FileText className="h-3.5 w-3.5" />
              Boletim Pedagógico & Atividades Impressas A4 (1º ao 5º Ano)
            </span>
            <h2 className="mt-2 font-display text-xl font-bold text-slate-900 sm:text-2xl">
              Estúdio de Impressão — AlfaMundo (A4 / PDF)
            </h2>
            <p className="text-xs font-semibold text-slate-600 sm:text-sm">
              Emita o <strong>Boletim Pedagógico Individual BNCC/SAEB</strong>, fichas temáticas do
              1º ano ou <strong>Folhas A4 sincronizadas com código único (1º ao 5º ano)</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 self-start rounded-2xl bg-slate-900 px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-slate-800 sm:w-auto"
          >
            <Printer className="h-4 w-4" />
            {effectiveScope === 'blank'
              ? 'Imprimir / PDF (Em branco)'
              : finalSheets.length > 1
                ? `Imprimir / PDF (${finalSheets.length} alunos)`
                : 'Imprimir / Salvar PDF'}
          </button>
        </div>

        {/* Mode switcher: 1º Ano clássico vs Multi-Ano 1º ao 5º */}
        <div className="mt-4 grid grid-cols-1 gap-2 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setStudioMode('legacy_1ano')}
            className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              studioMode === 'legacy_1ano'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white text-indigo-950 hover:bg-indigo-100'
            }`}
          >
            📄 1º Ano — Boletim + 9 Fichas Temáticas
          </button>
          <button
            type="button"
            onClick={() => setStudioMode('multi_year')}
            className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              studioMode === 'multi_year'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white text-indigo-950 hover:bg-indigo-100'
            }`}
          >
            🖨️ Fichas A4 Multi-Ano (1º ao 5º Ano • Código Único AM-X-FX-MXX)
          </button>
        </div>

        {/* Batch scope selector: 1 student, All students, Specific Turma, or Blank template */}
        <div className="mt-4 rounded-2xl border-2 border-amber-200 bg-amber-50/70 p-3.5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <label
              htmlFor="printable-batch-scope"
              className="text-xs font-extrabold text-amber-950"
            >
              👥 Alunos na impressão / PDF:
            </label>
            <select
              id="printable-batch-scope"
              value={effectiveScope}
              onChange={(e) => setPrintScope(e.target.value as PrintableBatchScope)}
              className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-extrabold text-slate-900 sm:w-auto sm:min-w-[270px]"
            >
              <option value="single">
                👤 Apenas {student.name} ({student.turma})
              </option>
              {roster.length > 1 && (
                <option value="all">
                  👥 Todos os alunos ({roster.length} folhas A4 em lote)
                </option>
              )}
              {uniqueTurmas.length > 1 &&
                uniqueTurmas.map((t) => {
                  const count = roster.filter((s) => s.turma === t).length;
                  return (
                    <option key={t} value={`turma:${t}`}>
                      🏫 Somente turma {t} ({count} {count === 1 ? 'folha' : 'folhas'})
                    </option>
                  );
                })}
              {!isReport && (
                <option value="blank">📄 Modelo em branco (para cópias / xerox da turma)</option>
              )}
            </select>
          </div>
          {finalSheets.length > 1 && (
            <p className="mt-2 text-[11px] font-bold text-amber-900">
              ✅ Modo Lote ativo: o PDF será gerado com <strong>{finalSheets.length} páginas</strong>{' '}
              — 1 folha personalizada por aluno com quebra de página automática!
            </p>
          )}
        </div>

        {studioMode === 'multi_year' ? (
          <div className="mt-5 space-y-3 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {ALL_GRADE_YEARS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setMultiYearGrade(g);
                    setSelectedMissionCode('');
                  }}
                  className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition ${
                    multiYearGrade === g
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'border border-indigo-200 bg-white text-indigo-950 hover:bg-indigo-100'
                  }`}
                >
                  {g}º Ano ({getMissionsForGrade(g).length})
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-bold text-slate-700">
                <span>Filtrar por bimestre</span>
                <select
                  value={multiYearBimester}
                  onChange={(e) => {
                    setMultiYearBimester(Number(e.target.value) as BimesterNumber | 0);
                    setSelectedMissionCode('');
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-900"
                >
                  <option value={0}>Todos os bimestres ({multiYearMissionsAll.length} missões)</option>
                  <option value={1}>1º Bimestre</option>
                  <option value={2}>2º Bimestre</option>
                  <option value={3}>3º Bimestre</option>
                  <option value={4}>4º Bimestre</option>
                </select>
              </label>

              <label className="space-y-1 text-xs font-bold text-slate-700">
                <span>Selecionar missão oficial (código único)</span>
                <select
                  value={selectedMultiYearMission?.missionCode || ''}
                  onChange={(e) => setSelectedMissionCode(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-900"
                >
                  {multiYearMissionsFiltered.map((m) => (
                    <option key={m.missionCode} value={m.missionCode}>
                      {m.missionCode} — {m.title} ({m.bimester}º Bim.)
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {sheetOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSheetKind(opt.id)}
                  className={`min-h-[42px] rounded-2xl border-2 px-3 py-2.5 text-xs font-extrabold transition ${
                    sheetKind === opt.id
                      ? 'border-sky-500 bg-sky-50 text-sky-950'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="Nome da escola"
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold"
              />
              <input
                type="text"
                value={teacherLabel}
                onChange={(e) => setTeacherLabel(e.target.value)}
                placeholder="Nome da professora"
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold"
              />
              {sheetKind === 'caderno' && (
                <select
                  value={notebookBimesterIdx}
                  onChange={(e) => setNotebookBimesterIdx(Number(e.target.value))}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
                >
                  {READING_NOTEBOOK_DAYS.map((day, idx) => (
                    <option key={day.id} value={idx}>
                      {day.title}
                    </option>
                  ))}
                </select>
              )}
              {sheetKind === 'simulado_saeb' && (
                <label className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-900">
                  <input
                    type="checkbox"
                    checked={showSaebAnswerKey}
                    onChange={(e) => setShowSaebAnswerKey(e.target.checked)}
                    className="h-4 w-4 accent-indigo-600"
                  />
                  Incluir Gabarito + Descritores SAEB
                </label>
              )}
              <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={uppercaseSheet}
                  onChange={(e) => setUppercaseSheet(e.target.checked)}
                  className="h-4 w-4 accent-sky-600"
                />
                Usar LETRA BASTÃO nas fichas
              </label>
            </div>
          </>
        )}
      </section>

      {/* Printable A4 Sheet(s) — Multi-Year mode or Legacy 1º Ano */}
      {studioMode === 'multi_year' && selectedMultiYearMission
        ? finalSheets.map((targetStudent, sheetIdx) => {
            const sheetStudent: StudentProfile = targetStudent || {
              ...student,
              name: '____________________________________',
              turma: `${multiYearGrade}º Ano`,
            };
            const isLastSheet = sheetIdx === finalSheets.length - 1;
            return (
              <div
                key={`my-${targetStudent ? targetStudent.id : 'blank'}-${selectedMultiYearMission.missionCode}`}
                className={!isLastSheet ? 'print-page-break' : ''}
              >
                <MultiYearPrintableSheet
                  mission={selectedMultiYearMission}
                  student={sheetStudent}
                  teacherName={teacherLabel}
                />
              </div>
            );
          })
        : finalSheets.map((targetStudent, sheetIdx) => {
        const sheetStudent = targetStudent || student;
        const isBlankTemplate = targetStudent === null;
        const isLastSheet = sheetIdx === finalSheets.length - 1;
        const masteryMap = computeStudentDescriptorMastery(sheetStudent, attemptLogs, surveys);
        const studentSurveys = surveys.filter((s) => s.studentId === sheetStudent.id);
        const studentDiagnostics = diagnosticSessions.filter(
          (d) => d.studentId === sheetStudent.id
        );
        const studentFluency = fluencyRecords.filter((f) => f.studentId === sheetStudent.id);
        const studentTimedTests = timedTests.filter((t) => t.studentId === sheetStudent.id);
        const latestFluency = studentFluency[0];
        const bestPpm = studentTimedTests.reduce((max, t) => Math.max(max, t.ppm), 0);
        const totalWordsRead = readingEntries
          .filter((e) => e.studentId === sheetStudent.id)
          .reduce((acc, e) => acc + e.completedCount, 0);
        const interventions = generatePedagogicalInterventions(sheetStudent, attemptLogs);

        return (
          <article
            key={targetStudent ? targetStudent.id : 'blank-template'}
            className={`print-only-sheet mx-auto max-w-[210mm] overflow-x-hidden rounded-3xl border-2 border-slate-300 bg-white p-4 shadow-md sm:p-8 print:overflow-visible print:p-0 ${
              !isReport && uppercaseSheet ? 'uppercase tracking-wide' : ''
            } ${!isLastSheet ? 'print-page-break' : ''}`}
          >
            {finalSheets.length > 1 && (
              <div className="no-print mb-3 flex items-center justify-between rounded-xl bg-slate-100 px-3 py-1.5 text-[11px] font-extrabold text-slate-600">
                <span>
                  Folha {sheetIdx + 1} de {finalSheets.length} — {sheetStudent.name} (
                  {sheetStudent.turma})
                </span>
                <span>Quebra de página A4 automática</span>
              </div>
            )}

            {/* Official School Header with AlfaMundo + Lumi Owl Logo */}
            <header className="border-b-2 border-slate-800 pb-3">
              <div className="flex flex-col items-start justify-between gap-3 sm:flex-row print:flex-row">
                <div className="flex items-center gap-3">
                  <img
                    src="/logo-alfamundo.png?v=3"
                    alt="Logo Oficial AlfaMundo — Coruja Lumi"
                    className="h-14 w-14 shrink-0 rounded-2xl object-cover ring-2 ring-lime-300 sm:h-20 sm:w-20 print:h-16 print:w-16"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold text-slate-600 sm:text-xs">
                      {schoolName}
                    </p>
                    <h1 className="font-display text-lg font-bold leading-tight text-slate-900 sm:text-2xl print:text-xl">
                      {isReport
                        ? 'BOLETIM PEDAGÓGICO INDIVIDUAL — ALFAMUNDO (1º ANO)'
                        : sheetKind === 'simulado_saeb'
                          ? 'SIMULADO SAEB / CNCA — ALFAMUNDO (1º ANO)'
                          : 'ALFAMUNDO — ATIVIDADE COMPLEMENTAR (1º ANO)'}
                    </h1>
                    <p className="text-xs font-bold text-slate-700">{teacherLabel}</p>
                  </div>
                </div>
                <div className="shrink-0 self-start rounded-xl border border-slate-800 px-3 py-1.5 text-left text-[11px] font-extrabold sm:text-right print:text-right">
                  <p>BNCC + SAEB / CNCA</p>
                  <p>DATA: {todayBr}</p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 text-xs font-bold sm:grid-cols-3 print:grid-cols-3">
                <div className="border-b border-slate-400 pb-1">
                  ESTUDANTE:{' '}
                  <span className="text-slate-900">
                    {isBlankTemplate ? '____________________________' : sheetStudent.name}
                  </span>
                </div>
                <div className="border-b border-slate-400 pb-1">
                  TURMA:{' '}
                  <span className="text-slate-900">
                    {isBlankTemplate ? '______________' : sheetStudent.turma}
                  </span>
                </div>
                <div className="border-b border-slate-400 pb-1">
                  FASE:{' '}
                  <span className="text-slate-900">
                    {isBlankTemplate ? '______________' : PHASE_LABELS[sheetStudent.phase]}
                  </span>
                </div>
              </div>
            </header>

            <div className="mt-5 space-y-5 print:mt-4 print:space-y-3.5">
              {/* 1. BOLETIM PEDAGÓGICO INDIVIDUAL BNCC/SAEB */}
              {sheetKind === 'boletim' && (
                <>
                  <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-center text-xs sm:grid-cols-4 print:grid-cols-4">
                    <div>
                      <p className="font-bold text-slate-500">Estrelas</p>
                      <p className="font-display text-lg font-bold">
                        {sheetStudent.totalStarsEarned}
                      </p>
                    </div>
                <div>
                  <p className="font-bold text-slate-500">Medalhas</p>
                  <p className="font-display text-lg font-bold">
                    {sheetStudent.badges.length}/{TERRITORIES.length}
                  </p>
                </div>
                <div>
                  <p className="font-bold text-slate-500">Palavras Lidas</p>
                  <p className="font-display text-lg font-bold">{totalWordsRead}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-500">Fluência Leitora</p>
                  <p className="text-[11px] font-extrabold text-slate-800">
                    {bestPpm > 0
                      ? `${bestPpm} PPM (meta 60)`
                      : latestFluency
                        ? FLUENCY_LABELS[latestFluency.fluencyLevel]
                        : 'Em avaliação'}
                  </p>
                </div>
              </div>

              <div>
                <h2 className="font-display text-sm font-bold text-slate-900 sm:text-base">
                  1. Matriz de Domínio — Descritores SAEB / CNCA (1º Ano)
                </h2>
                <div className="mt-1.5 overflow-x-auto print:overflow-visible">
                  <table className="w-full border-collapse border border-slate-300 text-left text-[10.5px]">
                    <thead className="bg-slate-100">
                      <tr>
                        <th className="border border-slate-300 px-2 py-1 font-extrabold">Código</th>
                        <th className="border border-slate-300 px-2 py-1 font-extrabold">Habilidade / BNCC</th>
                        <th className="border border-slate-300 px-2 py-1 font-extrabold">Situação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {SAEB_DESCRIPTORS_1ANO.map((d) => (
                        <tr key={d.code}>
                          <td className="border border-slate-300 px-2 py-1 font-extrabold">
                            {d.code} ({d.bimester}ºB)
                          </td>
                          <td className="border border-slate-300 px-2 py-1">
                            <strong>{d.shortTitle}</strong> ({d.bncc}) — {d.description}
                          </td>
                          <td className="border border-slate-300 px-2 py-1 font-bold">
                            {MASTERY_TEXT[masteryMap[d.code]]}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h2 className="font-display text-sm font-bold text-slate-900 sm:text-base">
                  2. Evolução da Sondagem Diagnóstica Bimestral (Emília Ferreiro)
                </h2>
                <div className="mt-1.5 grid grid-cols-2 gap-2 text-[10.5px] sm:grid-cols-4 print:grid-cols-4">
                  {[1, 2, 3, 4].map((b) => {
                    const diag = studentDiagnostics.find((item) => item.bimester === b);
                    const survey = studentSurveys.find((item) => item.bimester === b);
                    const hyp = diag?.validatedHypothesis || survey?.hypothesis;
                    const sentence = diag?.sentenceWritten || survey?.sentenceWritten;
                    return (
                      <div key={b} className="rounded-xl border border-slate-300 p-2">
                        <p className="font-extrabold">{b}º Bimestre</p>
                        <p className="mt-0.5 font-bold text-slate-800">
                          {hyp ? HYPOTHESIS_LABELS[hyp] : 'Não registrado'}
                        </p>
                        {diag && (
                          <p className="text-[9.5px] font-bold text-emerald-700">
                            {diag.validationStatus === 'validado' ? '✓ Validado' : 'Sugestão'}
                          </p>
                        )}
                        {sentence && (
                          <p className="mt-0.5 truncate text-[9.5px] text-slate-600">"{sentence}"</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="font-display text-sm font-bold text-slate-900 sm:text-base">
                  3. Recomendações Pedagógicas e Parceria com a Família
                </h2>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-[11px] text-slate-700">
                  {interventions.slice(0, 3).map((item, i) => (
                    <li key={i}>
                      <strong>{item.title}:</strong> {item.recommendation}
                    </li>
                  ))}
                  {latestFluency?.teacherFeedback && (
                    <li>
                      <strong>Recado da Professora sobre a Leitura:</strong> "
                      {latestFluency.teacherFeedback}"
                    </li>
                  )}
                </ul>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 pt-4 text-center text-xs font-bold sm:grid-cols-2 sm:gap-8 print:grid-cols-2 print:gap-8">
                <div className="border-t border-slate-700 pt-1.5">
                  {teacherLabel}
                  <span className="block text-[10px] font-normal text-slate-500">
                    Professora Regente — 1º Ano
                  </span>
                </div>
                <div className="border-t border-slate-700 pt-1.5">
                  Assinatura do(a) Responsável
                  <span className="block text-[10px] font-normal text-slate-500">
                    Ciente do acompanhamento pedagógico
                  </span>
                </div>
              </div>
            </>
          )}

          {/* 1B. SIMULADO OFICIAL SAEB / CNCA (10 questões A/B/C/D cobrindo H01–H11) */}
          {sheetKind === 'simulado_saeb' && (
            <>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  SIMULADO DIAGNÓSTICO SAEB / CNCA — LÍNGUA PORTUGUESA 1º ANO (H01 A H11)
                </h2>
                <p className="text-[11px] text-slate-600">
                  OUÇA OU LEIA CADA QUESTÃO COM ATENÇÃO E MARQUE UM <strong>X</strong> APENAS NA
                  ALTERNATIVA CORRETA (A, B, C OU D).
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 print:grid-cols-2">
                {SAEB_SIMULADO_WORKSHEET.map((q) => {
                  const letters = ['A', 'B', 'C', 'D'] as const;
                  const preserveCase = q.saebCode === 'H02';
                  return (
                    <div
                      key={q.number}
                      className="rounded-xl border-2 border-slate-300 p-2.5 text-[11px]"
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <p className="font-extrabold leading-snug text-slate-900">
                          {q.number}. {q.prompt}
                        </p>
                        {showSaebAnswerKey && (
                          <span className="shrink-0 rounded bg-indigo-100 px-1.5 py-0.5 font-mono text-[9px] font-black text-indigo-900">
                            {q.saebCode}
                          </span>
                        )}
                      </div>
                      {q.stimulus && (
                        <p className="mt-1 rounded-lg bg-slate-100 px-2 py-1 text-center font-display text-sm font-bold text-slate-900">
                          {q.stimulus}
                        </p>
                      )}
                      <div
                        className={`mt-1.5 grid grid-cols-1 gap-1 font-bold text-slate-800 sm:grid-cols-2 print:grid-cols-2 ${
                          preserveCase ? 'normal-case tracking-normal' : ''
                        }`}
                      >
                        {q.options.map((opt, idx) => {
                          const isCorrect = showSaebAnswerKey && idx === q.correctIndex;
                          return (
                            <div
                              key={idx}
                              className={`flex items-start gap-1 rounded-md border px-1.5 py-0.5 ${
                                isCorrect
                                  ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                                  : 'border-slate-300'
                              }`}
                            >
                              <span className="shrink-0 font-mono text-[10px] font-black">
                                ({letters[idx]})
                              </span>
                              <span className="break-words">{opt}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {showSaebAnswerKey && (
                <div className="rounded-xl border-2 border-indigo-300 bg-indigo-50/70 p-2.5 text-[10px] font-bold text-indigo-950">
                  <p className="font-extrabold">GABARITO OFICIAL DA PROFESSORA (SAEB / CNCA + BNCC):</p>
                  <div className="mt-1 grid grid-cols-2 gap-1.5 sm:grid-cols-5 print:grid-cols-5">
                    {SAEB_SIMULADO_WORKSHEET.map((q) => (
                      <span
                        key={q.number}
                        className="rounded border border-indigo-200 bg-white px-1.5 py-0.5 text-center font-mono"
                      >
                        Q{q.number}: <strong>{['A', 'B', 'C', 'D'][q.correctIndex]}</strong> ({q.saebCode})
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* 1C. LETRAS, FORMATOS E DIREÇÃO DA ESCRITA (H01, H02 E H03 — SAEB/CNCA) */}
          {sheetKind === 'letras' && (
            <>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg print:text-lg">
                  FLORESTA DAS LETRAS — LETRAS × SÍMBOLOS, MAIÚSCULA/MINÚSCULA E DIREÇÃO (H01–H03)
                </h2>
                <p className="text-xs text-slate-600">
                  ATIVIDADE PREPARATÓRIA SAEB/CNCA — CICLO I (EF01LP01 • EF01LP04 • EF01LP10 • EF01LP11).
                </p>
              </div>

              {/* Parte 1: H01 Letras x Símbolos */}
              <div className="rounded-2xl border-2 border-slate-300 p-3.5">
                <p className="text-xs font-extrabold text-slate-900">
                  1. (H01) CIRCULE APENAS AS <strong>LETRAS DO ALFABETO</strong> (NÃO CIRCULE NÚMEROS NEM SÍMBOLOS):
                </p>
                <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-5 print:grid-cols-5">
                  {LETTERS_H01_H03_WORKSHEET.symbolGrid.map((cell, idx) => (
                    <div
                      key={idx}
                      className="flex h-11 items-center justify-center rounded-xl border-2 border-slate-700 font-display text-xl font-bold text-slate-900"
                    >
                      {cell.token}
                    </div>
                  ))}
                </div>
              </div>

              {/* Parte 2: H02 Maiúscula x Minúscula */}
              <div className="rounded-2xl border-2 border-slate-300 p-3.5">
                <p className="text-xs font-extrabold text-slate-900">
                  2. (H02) LIGUE CADA LETRA <strong>MAIÚSCULA</strong> À MESMA LETRA <strong>MINÚSCULA</strong>:
                </p>
                <div className="mt-2.5 space-y-2 px-1 sm:px-4 print:px-4">
                  {LETTERS_H01_H03_WORKSHEET.casePairs.map((pair) => (
                    <div key={pair.upper} className="flex items-center justify-between gap-4 sm:gap-8 print:gap-8">
                      <div className="flex w-24 items-center justify-between rounded-xl border-2 border-slate-700 px-3 py-1.5 font-display text-lg font-bold sm:w-28 sm:px-4 print:w-28 print:px-4">
                        <span>{pair.upper}</span>
                        <span aria-hidden="true">●</span>
                      </div>
                      <div className="flex-1" aria-hidden="true" />
                      <div className="flex w-24 items-center justify-between rounded-xl border-2 border-slate-700 px-3 py-1.5 font-display text-lg font-bold normal-case tracking-normal sm:w-28 sm:px-4 print:w-28 print:px-4">
                        <span aria-hidden="true">●</span>
                        <span>{pair.lowerRight}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Parte 3: H03 Direção da Leitura */}
              <div className="rounded-2xl border-2 border-slate-300 bg-slate-50 p-3.5">
                <p className="text-xs font-extrabold text-slate-900">
                  3. (H03) PASSE O LÁPIS NA SETA MOSTRANDO POR ONDE COMEÇAMOS A LER A PARLENDA:
                </p>
                <div className="mt-2 flex flex-col items-start gap-2 text-sm font-bold text-slate-800 sm:flex-row sm:items-center sm:gap-3 print:flex-row print:items-center">
                  <span className="shrink-0 rounded-lg border-2 border-slate-800 bg-white px-2.5 py-1 text-xs font-extrabold">
                    ESQUERDA ➜ DIREITA
                  </span>
                  <span>UM, DOIS, FEIJÃO COM ARROZ. TRÊS, QUATRO, FEIJÃO NO PRATO!</span>
                </div>
              </div>
            </>
          )}

          {/* 2. SÍLABAS (H06) — Somente sílabas iniciais reais correspondentes a cada figura */}
          {sheetKind === 'silabas' && (
            <>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg print:text-lg">
                  ILHA DAS SÍLABAS — CIRCULE A SÍLABA INICIAL E ESCREVA A PALAVRA (EF01LP06 • H06)
                </h2>
                <p className="text-xs text-slate-600">
                  FALE O NOME DE CADA FIGURA DEVAGAR, CIRCULE A SÍLABA INICIAL CERTA E ESCREVA A
                  PALAVRA NA LINHA.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 print:grid-cols-2">
                {INITIAL_SYLLABLE_WORKSHEET.map((item) => (
                  <div key={item.id} className="overflow-hidden rounded-2xl border-2 border-slate-300 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-4xl" role="img" aria-label={item.word}>
                        {item.emoji}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {item.options.map((opt) => (
                          <span
                            key={opt}
                            className="flex h-10 min-w-10 items-center justify-center rounded-xl border-2 border-slate-800 px-2.5 font-display text-sm font-bold"
                          >
                            {opt}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-3.5 border-b-2 border-dashed border-slate-500 pt-3.5 text-[10px] text-slate-400">
                      ESCREVA A PALAVRA:
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* 3. RODA DAS RIMAS (H05) — 6 pares reais embaralhados, sem linha pontilhada enganosa */}
          {sheetKind === 'rimas' && (
            <>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg print:text-lg">
                  RODA DAS RIMAS — LIGUE AS FIGURAS QUE TERMINAM COM O MESMO SOM (EF01LP08 • H05)
                </h2>
                <p className="text-xs text-slate-600">
                  FALE EM VOZ ALTA OS NOMES DA COLUNA DA ESQUERDA E TRACE UMA LINHA ATÉ A PALAVRA
                  QUE RIMA À DIREITA.
                </p>
              </div>
              <div className="space-y-3.5">
                {RHYME_PAIRS_WORKSHEET.map((pair) => (
                  <div key={pair.id} className="flex items-center justify-between gap-3 px-0 sm:gap-8 sm:px-4 print:gap-8 print:px-4">
                    <div className="flex w-[44%] items-center justify-between rounded-xl border-2 border-slate-700 px-2.5 py-2.5 font-display text-sm font-bold sm:w-52 sm:px-4 sm:py-3 sm:text-lg print:w-52 print:px-4 print:py-3 print:text-lg">
                      <span className="truncate">
                        {pair.leftEmoji} {pair.leftWord}
                      </span>
                      <span className="shrink-0" aria-hidden="true">●</span>
                    </div>
                    <div className="flex-1" aria-hidden="true" />
                    <div className="flex w-[44%] items-center justify-between rounded-xl border-2 border-slate-700 px-2.5 py-2.5 font-display text-sm font-bold sm:w-52 sm:px-4 sm:py-3 sm:text-lg print:w-52 print:px-4 print:py-3 print:text-lg">
                      <span className="shrink-0" aria-hidden="true">●</span>
                      <span className="truncate">
                        {pair.rightEmoji} {pair.rightWord}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* 4. PARES MÍNIMOS (MÉTODO FÔNICO — EF01LP09) — 6 pares reais F/V, P/B e T/D */}
          {sheetKind === 'pares' && (
            <>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg print:text-lg">
                  OFICINA FÔNICA — PARES MÍNIMOS F/V, P/B E T/D (EF01LP09 • H07)
                </h2>
                <p className="text-xs text-slate-600">
                  COLOQUE A MÃO NA GARGANTA PARA SENTIR SE O SOM VIBRA! PINTE A PALAVRA CERTA PARA
                  CADA FIGURA E COPIE NA LINHA.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 print:grid-cols-2">
                {MINIMAL_PAIRS_WORKSHEET.map((item) => (
                  <div key={item.id} className="overflow-hidden rounded-2xl border-2 border-slate-300 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-4xl" role="img" aria-label={item.correct}>
                        {item.emoji}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-xl border-2 border-slate-800 px-3 py-1.5 font-display text-base font-bold">
                          {item.a}
                        </span>
                        <span className="rounded-xl border-2 border-slate-800 px-3 py-1.5 font-display text-base font-bold">
                          {item.b}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 text-[10px] font-bold text-slate-500">PISTA: {item.cue}</p>
                    <div className="mt-3 border-b-2 border-dashed border-slate-500 pt-3 text-[10px] text-slate-400">
                      ESCREVA A PALAVRA CERTA:
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* 5. MONTAR PALAVRAS — 6 palavras progressivas (CV, trissílabas, dígrafo CH e encontro PR) */}
          {sheetKind === 'palavras' && (
            <>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg print:text-lg">
                  REINO DAS PALAVRAS — JUNTE AS SÍLABAS E FORME A PALAVRA (EF01LP08 • H07/H08)
                </h2>
                <p className="text-xs text-slate-600">
                  LEIA AS SÍLABAS EMBARALHADAS, DESCUBRA A PALAVRA DA FIGURA E ESCREVA NO ESPAÇO AO
                  LADO.
                </p>
              </div>
              <div className="space-y-3.5">
                {WORD_BUILD_WORKSHEET.map((q, idx) => (
                  <div
                    key={q.id}
                    className="flex flex-col items-stretch justify-between gap-3 rounded-2xl border-2 border-slate-300 p-3.5 sm:flex-row sm:items-center print:flex-row print:items-center"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs font-extrabold">{idx + 1}.</span>
                      <span className="text-3xl sm:text-4xl print:text-4xl" role="img" aria-label={q.word}>
                        {q.emoji}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {q.scrambled.map((syl, sIdx) => (
                          <span
                            key={sIdx}
                            className="rounded-xl border-2 border-slate-700 px-3 py-1.5 font-display text-base font-bold sm:text-lg print:text-lg"
                          >
                            {syl}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="w-full border-b-2 border-slate-700 pt-4 text-[10px] text-slate-400 sm:w-52 print:w-52">
                      ESCREVA A PALAVRA:
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* 6. TESOURINHA DAS FRASES (H04) */}
          {sheetKind === 'tesourinha' && (
            <>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg print:text-lg">
                  TESOURINHA DAS FRASES — SEPARE AS PALAVRAS COM UM TRAÇO E COPIE (EF01LP12 • H04)
                </h2>
                <p className="text-xs text-slate-600">
                  AS PALAVRAS GRUDARAM! FAÇA UM RISCO ( | ) ONDE DEVE TER ESPAÇO E REESCREVA A FRASE
                  ABAIXO.
                </p>
              </div>
              <div className="space-y-4">
                {GLUED_SENTENCES_WORKSHEET.map((item) => (
                  <div key={item.id} className="rounded-2xl border-2 border-slate-300 p-4">
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <span className="shrink-0 text-2xl">{item.emoji}</span>
                      <p className="break-all font-display text-base font-bold tracking-[0.12em] sm:text-2xl sm:tracking-[0.2em] print:text-2xl print:tracking-[0.2em]">
                        {item.glued}
                      </p>
                    </div>
                    <div className="mt-5 border-b-2 border-slate-700 pt-2 text-[10px] text-slate-400">
                      REESCREVA A FRASE COM ESPAÇOS:
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* 7. TREM DAS FRASES (H09) — 5 frases completas genuinamente embaralhadas */}
          {sheetKind === 'frases' && (
            <>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg print:text-lg">
                  TREM DAS FRASES — ORGANIZE AS PALAVRAS E ESCREVA A FRASE (EF01LP12 • H09)
                </h2>
                <p className="text-xs text-slate-600">
                  COLOQUE OS VAGÕES NA ORDEM CORRETA, DEIXANDO ESPAÇO ENTRE AS PALAVRAS.
                </p>
              </div>
              <div className="space-y-4">
                {SENTENCE_TRAIN_WORKSHEET.map((q, idx) => (
                  <div key={q.id} className="rounded-2xl border-2 border-slate-300 p-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold">{idx + 1}. 🚂</span>
                      <span className="text-2xl">{q.emoji}</span>
                      {q.scrambled.map((w, i) => (
                        <span
                          key={i}
                          className="rounded-lg border-2 border-slate-700 px-2.5 py-1 font-display text-xs font-bold sm:px-3 sm:text-sm print:px-3 print:text-sm"
                        >
                          {w}
                        </span>
                      ))}
                    </div>
                    <div className="mt-5 border-b-2 border-slate-700 pt-2 text-[10px] text-slate-400">
                      ESCREVA A FRASE NA ORDEM CERTA:
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* 8. GÊNEROS TEXTUAIS: BILHETE & CONVITE (H10/H11) — Agora inclui os DOIS gêneros! */}
          {sheetKind === 'generos' && (
            <>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg print:text-lg">
                  VILA DAS HISTÓRIAS — LEITURA DE BILHETE E CONVITE (EF01LP16 • H10 / H11)
                </h2>
                <p className="text-xs text-slate-600">
                  LEIA OS DOIS TEXTOS COM ATENÇÃO E RESPONDA ÀS PERGUNTAS.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 print:grid-cols-2">
                <div className="rounded-2xl border-2 border-slate-700 bg-slate-50 p-4 text-xs font-bold">
                  <p className="mb-1.5 text-[10px] font-extrabold text-slate-500">TEXTO 1</p>
                  <p>QUERIDA TURMA DO 1º ANO,</p>
                  <p className="mt-1.5">
                    AMANHÃ TRAGAM O CADERNO DE LEITURA PARA A NOSSA RODA DE HISTÓRIAS!
                  </p>
                  <p className="mt-2">UM ABRAÇO, {teacherLabel}.</p>
                </div>

                <div className="rounded-2xl border-2 border-slate-700 bg-amber-50/50 p-4 text-xs font-bold">
                  <p className="mb-1.5 text-[10px] font-extrabold text-slate-500">TEXTO 2</p>
                  <p>🎂 VENHA COMEMORAR MEUS 7 ANOS!</p>
                  <p className="mt-1.5">LOCAL: PARQUE DAS FLORES.</p>
                  <p className="mt-1">DIA: SÁBADO, ÀS 15 HORAS.</p>
                  <p className="mt-1.5">COM CARINHO, LUCAS.</p>
                </div>
              </div>

              <div className="space-y-3.5 text-xs font-bold">
                <div>
                  <p>1. O TEXTO 1 É UM:</p>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                    <span>( ) BILHETE</span>
                    <span>( ) RECEITA DE BOLO</span>
                    <span>( ) LISTA DE COMPRAS</span>
                  </p>
                </div>
                <div>
                  <p>2. O QUE AS CRIANÇAS DEVEM LEVAR AMANHÃ (TEXTO 1)?</p>
                  <div className="mt-4 w-full max-w-80 border-b-2 border-slate-700" />
                </div>
                <div>
                  <p>3. O TEXTO 2 É UM:</p>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                    <span>( ) CONVITE DE ANIVERSÁRIO</span>
                    <span>( ) CONTO DE FADAS</span>
                    <span>( ) POEMA</span>
                  </p>
                </div>
                <div>
                  <p>4. ONDE E QUE DIA VAI SER A FESTA DO LUCAS (TEXTO 2)?</p>
                  <div className="mt-4 w-full max-w-80 border-b-2 border-slate-700" />
                </div>
                <div>
                  <p>5. DESENHE O SEU CADERNO DE LEITURA OU A FESTA NO PARQUE:</p>
                  <div className="mt-2 h-24 rounded-2xl border-2 border-dashed border-slate-500" />
                </div>
              </div>
            </>
          )}

          {/* 9. CADERNO DE LEITURA 10 PALAVRAS */}
          {sheetKind === 'caderno' && (
            <>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg print:text-lg">
                  CADERNO DE LEITURA — {READING_NOTEBOOK_DAYS[notebookBimesterIdx].title} (EF01LP05)
                </h2>
                <p className="text-xs text-slate-600">
                  FOCO FÔNICO: {READING_NOTEBOOK_DAYS[notebookBimesterIdx].phonicFocus}. LEIA EM VOZ
                  ALTA, SEPARE AS SÍLABAS E PINTE A ESTRELA!
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 print:grid-cols-2">
                {READING_NOTEBOOK_DAYS[notebookBimesterIdx].words.map((w, idx) => (
                  <div
                    key={w.word}
                    className="flex items-center justify-between rounded-xl border-2 border-slate-300 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{w.emoji}</span>
                      <div>
                        <p className="font-display text-lg font-bold">
                          {idx + 1}. {w.word}
                        </p>
                        <p className="text-xs text-slate-500">
                          SÍLABAS: {w.syllables.map(() => '_____').join(' - ')}
                        </p>
                      </div>
                    </div>
                    <span className="text-xl" aria-label="Estrela para colorir">
                      ☆
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <footer className="mt-6 flex flex-col items-start justify-between gap-2 border-t border-slate-300 pt-3 text-[10px] font-bold text-slate-500 sm:flex-row sm:items-center print:mt-4 print:flex-row print:items-center">
          <div className="flex items-center gap-2">
            <img
              src="/icon-192.png?v=3"
              alt="Logo AlfaMundo — Coruja Lumi"
              className="h-6 w-6 shrink-0 rounded-md object-cover"
            />
            <span>ALFAMUNDO • MASCOTE LUMI — PROJETO PEDAGÓGICO AUTORAL • 1º ANO EF</span>
          </div>
          <span className="shrink-0">
            {isReport
              ? 'ALINHADO À BNCC, SAEB E CNCA (MEC)'
              : 'CONQUISTA DO DIA: ( ) ⭐ ( ) ⭐⭐ ( ) ⭐⭐⭐'}
          </span>
        </footer>
      </article>
        );
      })}
    </div>
  );
}
