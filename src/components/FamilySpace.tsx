import { useState } from 'react';
import {
  AudioLines,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileText,
  FlaskConical,
  Heart,
  KeyRound,
  MailCheck,
  MessageCircleHeart,
  Play,
  School,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react';
import { MARKET_ITEMS, PHASE_LABELS, TERRITORIES } from '../data/curriculum';
import {
  FLUENCY_LABELS,
  getFamilyTipsForPhase,
  HYPOTHESIS_LABELS,
} from '../data/pedagogy';
import { formatFriendlyError } from '../lib/literacyFormat';
import { DIAGNOSTIC_LEVEL_META } from '../lib/psychogenesisClassifier';
import {
  isBillingSimulatorEnabled,
  MONTHLY_PLAN_PRICE_LABEL,
  type DevSubscriptionOverride,
  type SubscriptionEvaluation,
} from '../lib/subscription';
import type {
  AttemptLog,
  BnccSkill,
  DiagnosticSession,
  DiagnosticSurvey,
  FluencyRecord,
  FluencyTimedTest,
  MissionAttemptRecord,
  ReadingEntry,
  SharedParentAttachment,
  SharedParentPlan,
  StudentProfile,
} from '../types/alfamundo';
import { ParentEvolutionCharts } from './ParentEvolutionCharts';
import {
  ParentNotificationsPanel,
  type ParentNotificationItem,
} from './ParentNotificationsPanel';
import { ParentSchoolFollowup } from './ParentSchoolFollowup';
import { StudentReportPdf } from './StudentReportPdf';
import { WeeklyReadingStreak } from './WeeklyReadingStreak';

interface FamilySpaceProps {
  student: StudentProfile;
  parentEmail?: string | null;
  emailVerified?: boolean;
  isLinkedToTeacher?: boolean;
  restrictedAccountOnly?: boolean;
  subscription?: SubscriptionEvaluation;
  isSignedIn?: boolean;
  bnccSkills: BnccSkill[];
  attemptLogs: AttemptLog[];
  missionAttempts?: MissionAttemptRecord[];
  readingEntries: ReadingEntry[];
  surveys: DiagnosticSurvey[];
  diagnosticSessions: DiagnosticSession[];
  fluencyRecords: FluencyRecord[];
  timedTests: FluencyTimedTest[];
  sharedPlans: SharedParentPlan[];
  sharedAttachments: SharedParentAttachment[];
  notifications: ParentNotificationItem[];
  onNotificationsSeen?: () => void;
  onJoinClassByCode?: (
    rawCode: string,
    childName: string
  ) => Promise<{ teacherName: string; turma: string }>;
  controlledTab?: 'resumo' | 'acompanhamento';
  onChangeTab?: (tab: 'resumo' | 'acompanhamento') => void;
  onLoadSharedAttachmentChunks: (attachmentId: string, expectedChunks: number) => Promise<string[]>;
  onSimulateSubscription?: (mode: DevSubscriptionOverride) => void;
  onResendVerification?: () => Promise<{ ok: boolean; message: string }>;
  onOpenMapa: () => void;
  onOpenPhonics: () => void;
  onOpenCaderno: () => void;
  onOpenDiagnostic: () => void;
  onOpenMercadinho: () => void;
}

export function FamilySpace({
  student,
  parentEmail,
  emailVerified = true,
  isLinkedToTeacher = false,
  restrictedAccountOnly = false,
  subscription,
  isSignedIn = false,
  bnccSkills,
  attemptLogs,
  missionAttempts = [],
  readingEntries,
  surveys,
  diagnosticSessions,
  fluencyRecords,
  timedTests,
  sharedPlans,
  sharedAttachments,
  notifications,
  onNotificationsSeen,
  onJoinClassByCode,
  controlledTab,
  onChangeTab,
  onLoadSharedAttachmentChunks,
  onSimulateSubscription,
  onResendVerification,
  onOpenMapa,
  onOpenPhonics,
  onOpenCaderno,
  onOpenDiagnostic,
  onOpenMercadinho,
}: FamilySpaceProps) {
  const [internalTab, setInternalTab] = useState<'resumo' | 'acompanhamento'>('resumo');
  const familyTab = controlledTab ?? internalTab;
  const setFamilyTab = (next: 'resumo' | 'acompanhamento') => {
    setInternalTab(next);
    onChangeTab?.(next);
  };
  const [verifyFeedback, setVerifyFeedback] = useState<string | null>(null);
  const [sendingVerify, setSendingVerify] = useState(false);
  const [showReportPdf, setShowReportPdf] = useState(false);
  const [classCodeInput, setClassCodeInput] = useState('');
  const [joinChildName, setJoinChildName] = useState(student.name || '');
  const [joiningClass, setJoiningClass] = useState(false);
  const [joinNotice, setJoinNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onJoinClassByCode || !classCodeInput.trim()) return;
    setJoiningClass(true);
    setJoinNotice(null);
    try {
      const res = await onJoinClassByCode(classCodeInput, joinChildName || student.name);
      setClassCodeInput('');
      setJoinNotice({
        type: 'ok',
        text: `Conectado à turma ${res.turma} (${res.teacherName})! Agora vocês recebem os bimestres, áudios e acompanhamentos da escola.`,
      });
    } catch (err) {
      setJoinNotice({
        type: 'err',
        text: formatFriendlyError(err, 'Não foi possível entrar na turma com este código.'),
      });
    } finally {
      setJoiningClass(false);
    }
  };

  const avatar = MARKET_ITEMS.find((i) => i.id === student.avatarId) || MARKET_ITEMS[0];
  const stickers = MARKET_ITEMS.filter(
    (i) => i.category !== 'avatar' && student.ownedItems.includes(i.id)
  );
  const studentLogs = attemptLogs.filter((l) => l.studentId === student.id);
  const studentMissionAttempts = missionAttempts.filter((a) => a.studentId === student.id);
  const totalWordsRead = readingEntries
    .filter((e) => e.studentId === student.id)
    .reduce((acc, e) => acc + e.completedCount, 0);
  const studentSurveys = surveys.filter((s) => s.studentId === student.id);
  const latestSurvey = studentSurveys[studentSurveys.length - 1];
  const studentDiagnostics = diagnosticSessions.filter((d) => d.studentId === student.id);
  const latestDiagnostic =
    studentDiagnostics.find((d) => d.validationStatus === 'validado') || studentDiagnostics[0];
  const studentFluency = fluencyRecords.filter((r) => r.studentId === student.id);
  const teacherMessages = studentFluency.filter((r) => r.teacherFeedback.trim().length > 0);
  const familyTips = getFamilyTipsForPhase(student.phase);

  if (restrictedAccountOnly) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <section className="rounded-3xl border-2 border-indigo-200 bg-white p-5 shadow-sm sm:p-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-800">
            <Heart className="h-3.5 w-3.5 fill-indigo-500 text-indigo-500" />
            Área dos Pais • Conta &amp; Assinatura
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold text-slate-900">
            Configurações da Conta da Família
          </h2>
          <p className="mt-1 text-xs font-semibold text-slate-600">
            Esta conta ainda não possui matrícula escolar ativa. Os conteúdos pedagógicos e o
            acompanhamento de aprendizagem serão liberados automaticamente assim que você entrar em
            uma turma com o código da professora ou por pré-matrícula via e-mail.
          </p>

          <div className="mt-4 space-y-3">
            {parentEmail && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-700">
                E-mail da conta: <strong className="text-slate-900">{parentEmail}</strong>{' '}
                {emailVerified ? (
                  <span className="ml-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                    Verificado ✓
                  </span>
                ) : (
                  <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                    Aguardando verificação
                  </span>
                )}
              </div>
            )}

            {isSignedIn && !emailVerified && onResendVerification && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-950">
                <div className="flex items-center gap-2">
                  <MailCheck className="h-4 w-4 shrink-0 text-amber-700" />
                  <span>Confirme seu e-mail para liberar a matrícula escolar imediata.</span>
                </div>
                <div className="flex items-center gap-2">
                  {verifyFeedback && (
                    <span className="text-[11px] text-emerald-700">{verifyFeedback}</span>
                  )}
                  <button
                    type="button"
                    disabled={sendingVerify}
                    onClick={async () => {
                      setSendingVerify(true);
                      try {
                        const res = await onResendVerification();
                        setVerifyFeedback(res.message);
                      } finally {
                        setSendingVerify(false);
                      }
                    }}
                    className="min-h-[40px] rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-amber-700 disabled:opacity-60"
                  >
                    {sendingVerify ? 'Enviando...' : 'Reenviar confirmação'}
                  </button>
                </div>
              </div>
            )}

            {isSignedIn && subscription && !subscription.isBypassedByRole && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4">
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      subscription.effectiveStatus === 'active'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {subscription.effectiveStatus === 'active' ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <CalendarClock className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-slate-900">
                      {subscription.effectiveStatus === 'active'
                        ? 'Plano Família Mensal Ativo'
                        : `Teste grátis de 7 dias — faltam ${subscription.trialDaysRemaining} ${
                            subscription.trialDaysRemaining === 1 ? 'dia' : 'dias'
                          }`}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-slate-600">
                      Plano Família ({MONTHLY_PLAN_PRICE_LABEL}). A assinatura preserva o acesso da
                      conta e funciona junto com a matrícula escolar autorizada pela professora.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {showReportPdf && (
        <StudentReportPdf
          student={student}
          logs={attemptLogs}
          readingEntries={readingEntries}
          timedTests={timedTests}
          diagnosticSessions={diagnosticSessions}
          surveys={surveys}
          bnccSkills={bnccSkills}
          onClose={() => setShowReportPdf(false)}
        />
      )}

      {/* Welcoming Hero for Child & Parents */}
      <section className="rounded-3xl border-2 border-rose-200 bg-gradient-to-br from-rose-50 via-amber-50/70 to-emerald-50 p-6 shadow-sm">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-rose-700 shadow-2xs">
              <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
              Espaço do Estudante &amp; Família • {student.gradeYear || 1}º Ano
            </span>
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Conquistas de {student.name} {avatar.emoji}
            </h2>
            <p className="max-w-2xl text-sm font-semibold text-slate-700">
              Acompanhe a jornada de leitura em casa com carinho, ouça as leituras gravadas e veja
              os recadinhos da Professora Kátia. Cinco minutos por dia fazem toda a diferença!
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-bold text-slate-700">
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 shadow-2xs">
                <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                Aluno(a): {student.name}
              </span>
              <span className="rounded-full bg-white px-3 py-1 shadow-2xs">
                Turma: {student.turma}
                {student.turno ? ` • ${student.turno}` : ''}
              </span>
              {parentEmail && (
                <span className="rounded-full bg-white px-3 py-1 text-slate-600 shadow-2xs">
                  Conta: {parentEmail}
                </span>
              )}
              <button
                type="button"
                onClick={() => setShowReportPdf(true)}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-600 px-3 py-1 text-xs font-extrabold text-white shadow-2xs hover:bg-indigo-700"
              >
                <FileText className="h-3.5 w-3.5" />
                Boletim PDF
              </button>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-3 gap-2.5 rounded-2xl border border-white bg-white/90 p-3.5 text-center shadow-xs">
            <div className="px-2">
              <p className="font-display text-2xl font-bold text-amber-600">
                {student.totalStarsEarned}
              </p>
              <p className="text-[11px] font-bold text-slate-500">Estrelas ⭐</p>
            </div>
            <div className="border-x border-slate-100 px-2">
              <p className="font-display text-2xl font-bold text-emerald-600">{totalWordsRead}</p>
              <p className="text-[11px] font-bold text-slate-500">Palavras 📓</p>
            </div>
            <div className="px-2">
              <p className="font-display text-2xl font-bold text-sky-600">
                {studentLogs.length + studentMissionAttempts.length}
              </p>
              <p className="text-[11px] font-bold text-slate-500">Missões 🏆</p>
            </div>
          </div>
        </div>

        {/* Email verification reminder for Email/Password accounts wanting classroom sync */}
        {isSignedIn && !emailVerified && onResendVerification && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs font-bold text-sky-950">
            <div className="flex items-center gap-2">
              <MailCheck className="h-4 w-4 shrink-0 text-sky-600" />
              <span>
                Confirme seu e-mail para sincronizar automaticamente com a turma da Professora Kátia
                (você já pode usar todas as atividades normalmente!).
              </span>
            </div>
            <div className="flex items-center gap-2">
              {verifyFeedback && <span className="text-[11px] text-emerald-700">{verifyFeedback}</span>}
              <button
                type="button"
                disabled={sendingVerify}
                onClick={async () => {
                  setSendingVerify(true);
                  try {
                    const res = await onResendVerification();
                    setVerifyFeedback(res.message);
                  } finally {
                    setSendingVerify(false);
                  }
                }}
                className="rounded-xl bg-sky-600 px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-sky-700 disabled:opacity-60"
              >
                {sendingVerify ? 'Enviando...' : 'Reenviar confirmação'}
              </button>
            </div>
          </div>
        )}

        {/* Friendly 7-Day Trial & Subscription Status Card (Parents only) */}
        {isSignedIn && subscription && !subscription.isBypassedByRole && (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-white/95 p-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    subscription.effectiveStatus === 'active'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {subscription.effectiveStatus === 'active' ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    <CalendarClock className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-extrabold text-slate-900">
                    {subscription.effectiveStatus === 'active'
                      ? 'Plano Família Mensal Ativo'
                      : `Teste grátis de 7 dias — faltam ${subscription.trialDaysRemaining} ${
                          subscription.trialDaysRemaining === 1 ? 'dia' : 'dias'
                        }`}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-600">
                    {subscription.effectiveStatus === 'active'
                      ? `Acesso completo liberado (${MONTHLY_PLAN_PRICE_LABEL}). Obrigado por apoiar a alfabetização de ${student.name}!`
                      : `Aproveite todas as atividades de alfabetização gratuitamente. Depois do teste, o Plano Família custa ${MONTHLY_PLAN_PRICE_LABEL}.`}
                  </p>
                </div>
              </div>

              {subscription.isSimulated && (
                <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-[10px] font-extrabold text-indigo-800">
                  Simulação: {subscription.simulatedMode}
                </span>
              )}
            </div>

            {isBillingSimulatorEnabled() && onSimulateSubscription && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-indigo-800">
                  <FlaskConical className="h-3.5 w-3.5" />
                  Testar assinatura:
                </span>
                {(
                  [
                    { id: 'trialing', label: 'Trial (5 dias)' },
                    { id: 'active', label: 'Ativa' },
                    { id: 'expired', label: 'Expirada (Paywall)' },
                    { id: 'real', label: 'Real' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSimulateSubscription(opt.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                      subscription.simulatedMode === opt.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Quick Child/Family Action Buttons */}
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onOpenMapa}
            className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-amber-600"
          >
            <Compass className="h-4 w-4" />
            Jogar na Trilha
          </button>
          <button
            type="button"
            onClick={onOpenCaderno}
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-700"
          >
            <BookOpen className="h-4 w-4" />
            Ler e Gravar no Caderno
          </button>
          <button
            type="button"
            onClick={onOpenPhonics}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-teal-300 bg-white px-4 py-2.5 text-xs font-extrabold text-teal-800 hover:bg-teal-50"
          >
            <AudioLines className="h-4 w-4" />
            Treinar Sons das Letras
          </button>
          <button
            type="button"
            onClick={onOpenDiagnostic}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-indigo-300 bg-white px-4 py-2.5 text-xs font-extrabold text-indigo-800 hover:bg-indigo-50"
          >
            <ClipboardCheck className="h-4 w-4" />
            Ditado Diagnóstico
          </button>
          <button
            type="button"
            onClick={onOpenMercadinho}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-violet-300 bg-white px-4 py-2.5 text-xs font-extrabold text-violet-800 hover:bg-violet-50"
          >
            <Award className="h-4 w-4" />
            Ver Mercadinho
          </button>
        </div>

        {/* Parent Sub-navigation: Resumo & Conquistas vs Acompanhamento Escolar */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-rose-200/70 pt-4">
          <button
            type="button"
            onClick={() => setFamilyTab('resumo')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-2xl px-4 py-2 text-xs font-extrabold transition ${
              familyTab === 'resumo'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Heart className="h-4 w-4" />
            Conquistas & Guia em Casa
          </button>
          <button
            type="button"
            onClick={() => setFamilyTab('acompanhamento')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-2xl px-4 py-2 text-xs font-extrabold transition ${
              familyTab === 'acompanhamento'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white text-indigo-900 hover:bg-indigo-50'
            }`}
          >
            <School className="h-4 w-4" />
            Acompanhamento Escolar
            {sharedPlans.length + sharedAttachments.length > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                  familyTab === 'acompanhamento'
                    ? 'bg-white text-indigo-800'
                    : 'bg-indigo-100 text-indigo-900'
                }`}
              >
                {sharedPlans.length + sharedAttachments.length}
              </span>
            )}
          </button>
        </div>
      </section>

      {/* Central de Avisos da Escola */}
      <ParentNotificationsPanel
        notifications={notifications}
        onSeenChange={onNotificationsSeen}
      />

      {/* Vínculo rápido por Código da Turma (para pais entrarem na turma em 1 toque) */}
      {isSignedIn && onJoinClassByCode && (
        <section className="rounded-3xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-white to-sky-50/60 p-4 shadow-xs sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-0.5 text-[11px] font-extrabold text-indigo-900">
                <KeyRound className="h-3.5 w-3.5" />
                {isLinkedToTeacher ? 'Entrar em Outra Turma com Código' : 'Conectar à Turma da Professora'}
              </span>
              <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                Tem um Código da Turma enviado pela escola?
              </h3>
              <p className="text-xs font-semibold text-slate-600">
                Digite o código (ex.: 1ANOA-7X9K2M) para sincronizar automaticamente com a professora,
                receber os bimestres liberados, áudios gravados e o Acompanhamento Escolar.
              </p>
            </div>
          </div>

          {joinNotice && (
            <div
              role={joinNotice.type === 'err' ? 'alert' : 'status'}
              className={`mt-3 rounded-2xl border px-3.5 py-2.5 text-xs font-bold ${
                joinNotice.type === 'err'
                  ? 'border-rose-300 bg-rose-50 text-rose-900'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-900'
              }`}
            >
              {joinNotice.text}
            </div>
          )}

          <form onSubmit={handleJoinSubmit} className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label className="mb-1 block text-[11px] font-extrabold text-slate-700">
                Nome completo da criança
              </label>
              <input
                type="text"
                value={joinChildName}
                onChange={(e) => setJoinChildName(e.target.value)}
                maxLength={60}
                required
                placeholder="Ex.: Maria Clara Silva"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="mb-1 block text-[11px] font-extrabold text-slate-700">
                Código da Turma
              </label>
              <input
                type="text"
                value={classCodeInput}
                onChange={(e) => setClassCodeInput(e.target.value.toUpperCase())}
                maxLength={16}
                required
                placeholder="1ANOA-7X9K2M"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs font-black tracking-wider text-indigo-900 uppercase"
              />
            </div>
            <div className="flex items-end sm:col-span-3">
              <button
                type="submit"
                disabled={joiningClass || !classCodeInput.trim()}
                className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
              >
                <KeyRound className="h-3.5 w-3.5" />
                {joiningClass ? 'Conectando...' : 'Entrar na Turma'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Rotina Semanal Lúdica */}
      <WeeklyReadingStreak
        studentId={student.id}
        studentName={student.name}
        readingEntries={readingEntries}
        attemptLogs={attemptLogs}
        timedTests={timedTests}
        diagnosticSessions={diagnosticSessions}
      />

      {familyTab === 'acompanhamento' ? (
        <ParentSchoolFollowup
          studentName={student.name}
          studentTurma={student.turma}
          isLinkedToTeacher={isLinkedToTeacher}
          bnccSkills={bnccSkills}
          sharedPlans={sharedPlans}
          sharedAttachments={sharedAttachments}
          onLoadSharedAttachmentChunks={onLoadSharedAttachmentChunks}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
        {/* Left 2 Columns: Trophy Shelf + Teacher Messages + Recorded Readings */}
        <div className="space-y-6 lg:col-span-2">
          {/* Visual PPM Evolution Chart, Literacy Timeline & 5-Min Daily Home Guide */}
          <ParentEvolutionCharts
            student={student}
            timedTests={timedTests}
            diagnosticSessions={diagnosticSessions}
            surveys={surveys}
          />

          {/* Trophy Shelf: Badges + Stickers */}
          <section className="rounded-3xl border border-amber-200 bg-white p-5 shadow-xs">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <Sparkles className="h-5 w-5 text-amber-500" />
              Estante de Medalhas e Adesivos
            </h3>
            <p className="text-xs font-semibold text-slate-500">
              Cada território concluído acende uma nova medalha brilhante para {student.name}!
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {TERRITORIES.map((t) => {
                const earned = student.badges.includes(t.id);
                const pts = student.worldStars[t.id] || 0;
                return (
                  <div
                    key={t.id}
                    className={`rounded-2xl border-2 p-3.5 text-center transition ${
                      earned
                        ? 'border-amber-300 bg-amber-50/70'
                        : 'border-dashed border-slate-200 bg-slate-50/70 opacity-75'
                    }`}
                  >
                    <div className="text-3xl">{earned ? t.badgeEmoji : '🔒'}</div>
                    <p className="mt-1 font-display text-sm font-bold text-slate-900">
                      {t.badgeName}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-500">{t.title}</p>
                    <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-700">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                      {pts} estrelas
                    </p>
                  </div>
                );
              })}
            </div>

            {stickers.length > 0 && (
              <div className="mt-4 rounded-2xl bg-violet-50 p-3.5">
                <p className="text-xs font-extrabold text-violet-900">
                  Adesivos colecionados no Mercadinho ({stickers.length}):
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {stickers.map((item) => (
                    <span
                      key={item.id}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-2xs"
                    >
                      <span className="text-base">{item.emoji}</span>
                      {item.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Teacher Feedback & Family Milestone */}
          <section className="rounded-3xl border border-sky-200 bg-white p-5 shadow-xs">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <MessageCircleHeart className="h-5 w-5 text-rose-500" />
              Recadinhos da Professora Kátia & Leituras Gravadas
            </h3>

            <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs">
              <p className="flex flex-wrap items-center gap-1.5 font-extrabold text-emerald-950">
                <span>Momento atual na alfabetização:</span>
                <span className="rounded-lg bg-white px-2 py-0.5 text-emerald-800">
                  {latestDiagnostic
                    ? `${DIAGNOSTIC_LEVEL_META[latestDiagnostic.validatedHypothesis].emoji} ${
                        DIAGNOSTIC_LEVEL_META[latestDiagnostic.validatedHypothesis].label
                      }`
                    : latestSurvey
                      ? HYPOTHESIS_LABELS[latestSurvey.hypothesis]
                      : PHASE_LABELS[student.phase]}
                </span>
                {latestDiagnostic && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      latestDiagnostic.validationStatus === 'validado'
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {latestDiagnostic.validationStatus === 'validado'
                      ? 'Validado pela professora'
                      : 'Sugestão inicial do ditado'}
                  </span>
                )}
              </p>
              <p className="mt-1.5 font-semibold text-slate-700">
                {latestDiagnostic?.teacherNotes
                  ? `Observação da Professora (${latestDiagnostic.bimester}º Bimestre): "${latestDiagnostic.teacherNotes}"`
                  : latestSurvey?.notes
                    ? `Observação da Professora (${latestSurvey.bimester}º Bimestre): "${latestSurvey.notes}"`
                    : 'Cada criança aprende no seu próprio ritmo. Celebrar cada pequena descoberta de som e palavra fortalece a confiança para ler!'}
              </p>
            </div>

            {teacherMessages.length > 0 ? (
              <div className="mt-3 space-y-2.5">
                {teacherMessages.slice(0, 4).map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-amber-950">
                        💌 {rec.notebookTitle} • {FLUENCY_LABELS[rec.fluencyLevel]}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const audio = new Audio(rec.audioDataUrl);
                          void audio.play().catch(() => undefined);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-sky-800 shadow-2xs hover:bg-sky-50"
                      >
                        <Play className="h-3 w-3 fill-sky-700" />
                        Ouvir leitura
                      </button>
                    </div>
                    <p className="mt-1.5 font-semibold text-slate-800">"{rec.teacherFeedback}"</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs font-semibold text-slate-500">
                Quando {student.name} gravar uma leitura em voz alta no <strong>Caderno</strong>, os
                elogios e recadinhos da Professora Kátia aparecerão aqui!
              </p>
            )}
          </section>
        </div>

        {/* Right Column: Practical 5-Minute Home Guide for Parents */}
        <aside className="space-y-4">
          <section className="rounded-3xl border-2 border-teal-200 bg-teal-50/60 p-5 shadow-xs">
            <h3 className="font-display text-lg font-bold text-teal-950">
              Guia dos Pais (5 min por dia)
            </h3>
            <p className="mt-1 text-xs font-semibold text-teal-900/80">
              Dicas simples do Método Fônico adaptadas à fase atual de {student.name}:
            </p>
            <div className="mt-4 space-y-3">
              {familyTips.map((tip, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-white bg-white p-4 shadow-2xs"
                >
                  <p className="font-display text-sm font-bold text-slate-900">
                    {tip.emoji} {tip.title}
                  </p>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-600">
                    {tip.body}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-amber-200 bg-white p-5 text-xs shadow-xs">
            <h4 className="font-display text-base font-bold text-slate-900">
              Combinado Educativo de Casa
            </h4>
            <ul className="mt-2.5 space-y-2 font-semibold text-slate-600">
              <li>✅ 10 a 15 minutos leves por dia são melhores que longas sessões cansativas.</li>
              <li>✅ Nunca apresse a criança: o AlfaMundo não usa cronômetro de pressão.</li>
              <li>✅ Deixe a criança clicar em "Ouvir" quantas vezes quiser.</li>
              <li>✅ Comemore o esforço, mesmo antes de acertar de primeira!</li>
            </ul>
          </section>
        </aside>
      </div>
      )}
    </div>
  );
}
