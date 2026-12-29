import { useMemo, useState } from 'react';
import {
  BarChart3,
  ClipboardCheck,
  Download,
  FileText,
  NotebookPen,
  Printer,
  Search,
  Trash2,
} from 'lucide-react';
import {
  getLearningIndicatorLabel,
  LEARNING_INDICATORS,
} from '../../data/pedagogicalCatalog';
import {
  findMissionByCode,
  FLUENCY_EXPRESSIVENESS_LABELS,
  getAllRegisteredMissions,
} from '../../lib/missionEngine';
import {
  buildManualPrintScore,
  buildTeacherReportCsv,
  downloadCsvFile,
  summarizeLearningIndicators,
} from '../../lib/teacherReportsExport';
import type {
  GradeYear,
  LearningIndicatorId,
  MissionAttemptRecord,
  MultiYearMission,
  PedagogicalIntervention,
  StudentProfile,
} from '../../types/alfamundo';
import { MultiYearPrintableSheet } from '../MultiYearPrintableSheet';

interface TeacherMultiYearOperationsPanelProps {
  teacherName: string;
  students: StudentProfile[];
  activeStudent: StudentProfile;
  missionAttempts: MissionAttemptRecord[];
  interventions: PedagogicalIntervention[];
  onRecordManualPrintAttempt: (input: {
    student: StudentProfile;
    mission: MultiYearMission;
    indicatorId: LearningIndicatorId;
    score: number;
    starsEarned: number;
    teacherNote: string;
  }) => Promise<void>;
  onCreateIntervention: (input: {
    scope: 'aluno' | 'turma';
    studentId?: string;
    studentName?: string;
    turma: string;
    gradeYear: GradeYear;
    date: string;
    focusSkill: string;
    indicatorBefore?: LearningIndicatorId;
    notes: string;
  }) => Promise<void>;
  onDeleteIntervention: (id: string) => Promise<void>;
}

/**
 * Painel Docente Expandido (Etapa 8 — Itens 9 e 10):
 * - Desempenho individual e coletivo pelos 3 indicadores oficiais + evolução de fluência multifatorial;
 * - Exportação de planilha (.csv compatível com Excel) e geração de atividade PDF A4 com código único AM-...;
 * - Sincronização Impresso → Digital (busca por código AM-... e registro manual contabilizando progresso/estrelas);
 * - Registro de Intervenções Pedagógicas por aluno ou turma (privado e persistido).
 */
export function TeacherMultiYearOperationsPanel({
  teacherName,
  students,
  activeStudent,
  missionAttempts,
  interventions,
  onRecordManualPrintAttempt,
  onCreateIntervention,
  onDeleteIntervention,
}: TeacherMultiYearOperationsPanelProps) {
  const allMissions = useMemo(() => getAllRegisteredMissions(), []);
  const studentAttempts = useMemo(
    () => missionAttempts.filter((a) => a.studentId === activeStudent.id),
    [missionAttempts, activeStudent.id]
  );

  const collectiveSummary = useMemo(
    () => summarizeLearningIndicators(missionAttempts),
    [missionAttempts]
  );
  const individualSummary = useMemo(
    () => summarizeLearningIndicators(studentAttempts),
    [studentAttempts]
  );

  const fluencyHistory = useMemo(
    () => studentAttempts.filter((a) => Boolean(a.fluencyMetrics)).slice(0, 6),
    [studentAttempts]
  );

  // Estado: Sincronização Impresso -> Digital e PDF A4
  const defaultCode =
    allMissions.find((m) => m.gradeYear === (activeStudent.gradeYear || 2))?.missionCode ||
    allMissions[0]?.missionCode ||
    'AM-2-F1-M01';
  const [missionCodeInput, setMissionCodeInput] = useState(defaultCode);
  const [manualIndicator, setManualIndicator] = useState<LearningIndicatorId>('realiza_com_autonomia');
  const [manualNote, setManualNote] = useState('');
  const [savingManual, setSavingManual] = useState(false);
  const [manualFeedback, setManualFeedback] = useState<string | null>(null);
  const [showPrintableSheet, setShowPrintableSheet] = useState(false);

  const resolvedMission = useMemo(
    () => findMissionByCode(missionCodeInput),
    [missionCodeInput]
  );

  // Estado: Intervenções Pedagógicas
  const [invScope, setInvScope] = useState<'aluno' | 'turma'>('aluno');
  const [invDate, setInvDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [invFocusSkill, setInvFocusSkill] = useState('');
  const [invIndicator, setInvIndicator] = useState<LearningIndicatorId>('realiza_com_apoio');
  const [invNotes, setInvNotes] = useState('');
  const [savingInv, setSavingInv] = useState(false);
  const [invFeedback, setInvFeedback] = useState<string | null>(null);

  const handleExportCsv = () => {
    const csv = buildTeacherReportCsv({
      students,
      missionAttempts,
      interventions,
      teacherName,
    });
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadCsvFile(`alfamundo-relatorio-${dateStamp}.csv`, csv);
  };

  const handleSubmitManualPrint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedMission) {
      setManualFeedback('Código de missão não encontrado. Verifique o formato AM-[ANO]-F[FASE]-M[NUMERO].');
      return;
    }
    setSavingManual(true);
    setManualFeedback(null);
    try {
      const { score, starsEarned } = buildManualPrintScore(
        manualIndicator,
        resolvedMission.questions.length,
        resolvedMission.starsReward
      );
      await onRecordManualPrintAttempt({
        student: activeStudent,
        mission: resolvedMission,
        indicatorId: manualIndicator,
        score,
        starsEarned,
        teacherNote:
          manualNote.trim() || 'Atividade realizada no caderno impresso e sincronizada pela professora.',
      });
      setManualNote('');
      setManualFeedback(
        `Sincronizado! ${resolvedMission.missionCode} registrada para ${activeStudent.name} (+${starsEarned} estrelas, indicador: ${getLearningIndicatorLabel(manualIndicator)}).`
      );
    } catch (err) {
      setManualFeedback(
        err instanceof Error ? err.message : 'Não foi possível registrar o resultado impresso.'
      );
    } finally {
      setSavingManual(false);
    }
  };

  const handleSubmitIntervention = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invFocusSkill.trim() || !invNotes.trim()) {
      setInvFeedback('Preencha a habilidade/foco e as observações da intervenção.');
      return;
    }
    setSavingInv(true);
    setInvFeedback(null);
    try {
      await onCreateIntervention({
        scope: invScope,
        studentId: invScope === 'aluno' ? activeStudent.id : undefined,
        studentName: invScope === 'aluno' ? activeStudent.name : undefined,
        turma: activeStudent.turma,
        gradeYear: activeStudent.gradeYear || 1,
        date: invDate,
        focusSkill: invFocusSkill,
        indicatorBefore: invIndicator,
        notes: invNotes,
      });
      setInvFocusSkill('');
      setInvNotes('');
      setInvFeedback('Intervenção pedagógica registrada com segurança.');
    } catch (err) {
      setInvFeedback(
        err instanceof Error ? err.message : 'Erro ao salvar intervenção pedagógica.'
      );
    } finally {
      setSavingInv(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* 1. Desempenho Individual & Coletivo (3 Indicadores Oficiais) + Exportação */}
      <section className="space-y-4 rounded-3xl border border-indigo-200 bg-white p-5 shadow-xs print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display flex items-center gap-2 text-lg font-extrabold text-indigo-950">
              <BarChart3 className="h-5 w-5 text-indigo-600" />
              Desempenho Multi-Ano (1º ao 5º) &amp; Exportação
            </h3>
            <p className="mt-0.5 text-xs font-semibold text-slate-600">
              Acompanhamento pelos 3 indicadores oficiais de aprendizagem — aluno selecionado:{' '}
              <strong>{activeStudent.name}</strong> ({activeStudent.gradeYear || 1}º ano • {activeStudent.turma}).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-emerald-700"
            >
              <Download className="h-4 w-4" />
              Exportar Planilha (.csv)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300 bg-indigo-50 px-3.5 py-2 text-xs font-extrabold text-indigo-900 transition hover:bg-indigo-100"
            >
              <FileText className="h-4 w-4" />
              Imprimir / Salvar PDF
            </button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">
              Individual — {activeStudent.name} ({individualSummary.total} missões)
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5">
                <p className="text-lg font-black text-emerald-800">
                  {individualSummary.realiza_com_autonomia}
                </p>
                <p className="text-[10px] font-bold text-emerald-900">Com autonomia</p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5">
                <p className="text-lg font-black text-amber-800">
                  {individualSummary.realiza_com_apoio}
                </p>
                <p className="text-[10px] font-bold text-amber-900">Com apoio</p>
              </div>
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5">
                <p className="text-lg font-black text-rose-800">
                  {individualSummary.ainda_nao_demonstrada}
                </p>
                <p className="text-[10px] font-bold text-rose-900">Ainda não dem.</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-extrabold tracking-wide text-slate-600 uppercase">
              Coletivo — Suas Turmas ({collectiveSummary.total} registros)
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5">
                <p className="text-lg font-black text-emerald-800">
                  {collectiveSummary.realiza_com_autonomia}
                </p>
                <p className="text-[10px] font-bold text-emerald-900">Com autonomia</p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5">
                <p className="text-lg font-black text-amber-800">
                  {collectiveSummary.realiza_com_apoio}
                </p>
                <p className="text-[10px] font-bold text-amber-900">Com apoio</p>
              </div>
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5">
                <p className="text-lg font-black text-rose-800">
                  {collectiveSummary.ainda_nao_demonstrada}
                </p>
                <p className="text-[10px] font-bold text-rose-900">Ainda não dem.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Evolução da fluência leitora multifatorial */}
        {fluencyHistory.length > 0 && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-3.5">
            <p className="text-xs font-extrabold text-rose-950">
              Evolução da Fluência Leitora Multifatorial — {activeStudent.name}
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {fluencyHistory.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-rose-200 bg-white p-2.5 text-[11px]"
                >
                  <p className="font-mono font-extrabold text-rose-900">
                    {item.missionCode} • {item.createdAt.slice(0, 10)}
                  </p>
                  <p className="mt-1 font-semibold text-slate-700">
                    Ritmo: <strong>{item.fluencyMetrics?.ppm} PPM</strong> • Precisão:{' '}
                    <strong>{item.fluencyMetrics?.accuracyPercent}%</strong> • Comp.:{' '}
                    <strong>{item.fluencyMetrics?.comprehensionPercent}%</strong>
                  </p>
                  {item.fluencyMetrics?.expressiveness && (
                    <p className="mt-0.5 text-[10px] font-semibold text-slate-600">
                      {FLUENCY_EXPRESSIVENESS_LABELS[item.fluencyMetrics.expressiveness]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 2. Integração Material Impresso A4 + Sincronização Impresso -> Digital */}
      <section className="space-y-4 rounded-3xl border border-amber-200 bg-white p-5 shadow-xs">
        <div className="print:hidden">
          <h3 className="font-display flex items-center gap-2 text-lg font-extrabold text-amber-950">
            <ClipboardCheck className="h-5 w-5 text-amber-600" />
            Material Impresso A4 &amp; Registro Manual (Impresso → Digital)
          </h3>
          <p className="mt-0.5 text-xs font-semibold text-slate-600">
            Localize qualquer missão pelo código único <code>AM-[ANO]-F[FASE]-M[NUMERO]</code> para gerar a
            folha em PDF A4 ou lançar manualmente o resultado feito no caderno impresso (contabilizando estrelas e
            habilidades sem exigir repetição digital).
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-2 print:hidden">
          {/* Busca / seleção pelo código único */}
          <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <label className="block text-xs font-extrabold text-slate-700">
              1. Localizar missão pelo Código Único (ex: AM-3-F2-M01)
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={missionCodeInput}
                  onChange={(e) => setMissionCodeInput(e.target.value.toUpperCase())}
                  placeholder="AM-3-F2-M01"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-8 font-mono text-xs font-extrabold text-slate-900"
                />
              </div>
              <select
                aria-label="Selecionar missão cadastrada"
                value={resolvedMission?.missionCode || ''}
                onChange={(e) => setMissionCodeInput(e.target.value)}
                className="max-w-[200px] rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-800"
              >
                <option value="">Escolher da lista...</option>
                {allMissions.map((m) => (
                  <option key={m.missionCode} value={m.missionCode}>
                    {m.missionCode} — {m.title}
                  </option>
                ))}
              </select>
            </div>

            {resolvedMission ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs">
                <p className="font-extrabold text-amber-950">
                  {resolvedMission.missionCode} — {resolvedMission.title}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-amber-900">
                  {resolvedMission.gradeYear}º ano • Fase {resolvedMission.phaseNumber} •{' '}
                  {resolvedMission.bimester}º bimestre • BNCC: {resolvedMission.bnccCodes.join(', ')}
                </p>
                <button
                  type="button"
                  onClick={() => setShowPrintableSheet((v) => !v)}
                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-[11px] font-extrabold text-white shadow-xs transition hover:bg-indigo-700"
                >
                  <Printer className="h-3.5 w-3.5" />
                  {showPrintableSheet ? 'Ocultar folha A4' : 'Gerar Folha PDF A4 desta Missão'}
                </button>
              </div>
            ) : (
              <p className="text-xs font-semibold text-rose-700">
                Nenhuma missão encontrada com o código informado.
              </p>
            )}
          </div>

          {/* Registro manual impresso -> digital */}
          <form
            onSubmit={handleSubmitManualPrint}
            className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
          >
            <p className="text-xs font-extrabold text-slate-700">
              2. Lançar resultado do Caderno Impresso para {activeStudent.name}
            </p>
            <select
              value={manualIndicator}
              onChange={(e) => setManualIndicator(e.target.value as LearningIndicatorId)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
            >
              {LEARNING_INDICATORS.map((ind) => (
                <option key={ind.id} value={ind.id}>
                  Indicador: {ind.rotulo}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={manualNote}
              onChange={(e) => setManualNote(e.target.value)}
              maxLength={400}
              placeholder="Observação do caderno impresso (ex: realizou com autonomia após mediação oral)"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
            />
            <button
              type="submit"
              disabled={!resolvedMission || savingManual}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-amber-700 disabled:opacity-50"
            >
              <ClipboardCheck className="h-4 w-4" />
              {savingManual ? 'Sincronizando...' : 'Registrar Resultado Impresso no Digital'}
            </button>
            {manualFeedback && (
              <p className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-900">
                {manualFeedback}
              </p>
            )}
          </form>
        </div>

        {/* Pré-visualização / impressão A4 da missão selecionada */}
        {showPrintableSheet && resolvedMission && (
          <div className="pt-2">
            <MultiYearPrintableSheet
              mission={resolvedMission}
              student={activeStudent}
              teacherName={teacherName}
            />
          </div>
        )}
      </section>

      {/* 3. Registro de Intervenções Pedagógicas (Aluno ou Turma) */}
      <section className="space-y-4 rounded-3xl border border-purple-200 bg-white p-5 shadow-xs print:hidden">
        <div>
          <h3 className="font-display flex items-center gap-2 text-lg font-extrabold text-purple-950">
            <NotebookPen className="h-5 w-5 text-purple-600" />
            Registro de Intervenções Pedagógicas
          </h3>
          <p className="mt-0.5 text-xs font-semibold text-slate-600">
            Diário privado da professora para documentar mediações, reagrupamentos e estratégias por aluno ou turma.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <form
            onSubmit={handleSubmitIntervention}
            className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
          >
            <div className="grid grid-cols-2 gap-2">
              <select
                value={invScope}
                onChange={(e) => setInvScope(e.target.value as 'aluno' | 'turma')}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
              >
                <option value="aluno">Individual ({activeStudent.name})</option>
                <option value="turma">Coletivo ({activeStudent.turma})</option>
              </select>
              <input
                type="date"
                value={invDate}
                onChange={(e) => setInvDate(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
              />
            </div>

            <input
              type="text"
              value={invFocusSkill}
              onChange={(e) => setInvFocusSkill(e.target.value)}
              maxLength={120}
              placeholder="Habilidade / foco (ex: EF03LP01 — regularidades R/RR e S/SS)"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
            />

            <select
              value={invIndicator}
              onChange={(e) => setInvIndicator(e.target.value as LearningIndicatorId)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
            >
              {LEARNING_INDICATORS.map((ind) => (
                <option key={ind.id} value={ind.id}>
                  Indicador observado: {ind.rotulo}
                </option>
              ))}
            </select>

            <textarea
              rows={3}
              value={invNotes}
              onChange={(e) => setInvNotes(e.target.value)}
              maxLength={1000}
              placeholder="Descreva a intervenção realizada, materiais utilizados e próximos passos..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
            />

            <button
              type="submit"
              disabled={savingInv}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-purple-700 disabled:opacity-50"
            >
              <NotebookPen className="h-4 w-4" />
              {savingInv ? 'Salvando...' : 'Salvar Intervenção Pedagógica'}
            </button>

            {invFeedback && (
              <p className="rounded-lg bg-purple-50 px-2.5 py-1.5 text-[11px] font-bold text-purple-900">
                {invFeedback}
              </p>
            )}
          </form>

          <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-extrabold text-slate-700">
              Histórico Recente de Intervenções ({interventions.length})
            </p>
            {interventions.length === 0 ? (
              <p className="text-xs font-semibold text-slate-500">
                Nenhuma intervenção registrada ainda. Use o formulário ao lado para documentar suas ações pedagógicas.
              </p>
            ) : (
              <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                {interventions.map((inv) => (
                  <div
                    key={inv.id}
                    className="rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-extrabold text-purple-900">
                          {inv.date} • {inv.scope === 'aluno' ? inv.studentName : `Turma ${inv.turma}`}
                        </span>
                        <p className="mt-1 font-extrabold text-slate-900">{inv.focusSkill}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onDeleteIntervention(inv.id)}
                        title="Excluir intervenção"
                        className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1 text-[11px] font-semibold text-slate-600">{inv.notes}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
