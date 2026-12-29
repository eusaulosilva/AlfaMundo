import { useState } from 'react';
import {
  Clock,
  KeyRound,
  Lock,
  LogOut,
  RefreshCw,
  Send,
  ShieldAlert,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import {
  ALFAMUNDO_INSTITUTIONAL_TITLE,
  ALFAMUNDO_PEDAGOGICAL_AUTHOR,
} from '../data/pedagogicalCatalog';
import { formatFriendlyError } from '../lib/literacyFormat';
import type { EnrollmentRequest, StudentProfile } from '../types/alfamundo';

interface EnrollmentGateScreenProps {
  student?: StudentProfile | null;
  parentName: string;
  parentEmail: string;
  emailVerified: boolean;
  enrollmentRequests: EnrollmentRequest[];
  onSubmitClassCode: (input: { childName: string; rawCode: string }) => Promise<void>;
  onCancelRequest: (requestId: string) => Promise<void>;
  onOpenFamilySpace: () => void;
  onResendVerification?: () => Promise<unknown>;
  onSignOut: () => void;
}

/**
 * Tela de bloqueio obrigatório antes da aprovação de matrícula escolar.
 * - Sem turma vinculada: exibe campo acolhedor para informar o Código da Turma.
 * - Matrícula pendente: exibe aviso de aguardo de aprovação da professora.
 * - Matrícula recusada/removida: bloqueia acesso e permite informar novo código.
 */
export function EnrollmentGateScreen({
  student,
  parentName,
  parentEmail,
  emailVerified,
  enrollmentRequests,
  onSubmitClassCode,
  onCancelRequest,
  onOpenFamilySpace,
  onResendVerification,
  onSignOut,
}: EnrollmentGateScreenProps) {
  const pendingRequest = enrollmentRequests.find((r) => r.status === 'pending') || null;
  const rejectedRequest =
    !pendingRequest ? enrollmentRequests.find((r) => r.status === 'rejected') || null : null;
  const isRemoved = student?.enrollmentStatus === 'removed';

  const [childName, setChildName] = useState(
    student?.name || pendingRequest?.studentName || rejectedRequest?.studentName || ''
  );
  const [classCode, setClassCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice(null);
    try {
      await onSubmitClassCode({
        childName: childName.trim(),
        rawCode: classCode.trim(),
      });
      setClassCode('');
      setNotice({
        type: 'ok',
        text: 'Solicitação enviada! Assim que a professora aprovar sua matrícula, as aventuras do seu ano escolar serão liberadas.',
      });
    } catch (err) {
      setNotice({
        type: 'err',
        text: formatFriendlyError(err, 'Não foi possível enviar a solicitação com este código.'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (requestId: string) => {
    setCancelingId(requestId);
    setNotice(null);
    try {
      await onCancelRequest(requestId);
      setNotice({
        type: 'ok',
        text: 'Solicitação cancelada. Você já pode informar um novo Código da Turma.',
      });
    } catch (err) {
      setNotice({
        type: 'err',
        text: formatFriendlyError(err, 'Não foi possível cancelar a solicitação agora.'),
      });
    } finally {
      setCancelingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 py-4">
      <section className="overflow-hidden rounded-3xl border-2 border-indigo-200 bg-white shadow-lg">
        {/* Cabeçalho acolhedor com a Lumi */}
        <div className="bg-gradient-to-br from-indigo-600 via-sky-600 to-emerald-500 p-6 text-white">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <img
              src="/mascote-lumi.png"
              alt="Mascote Lumi do AlfaMundo"
              className="h-20 w-20 shrink-0 rounded-2xl border-2 border-white/40 bg-white/20 object-contain p-1.5 shadow-sm"
            />
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-extrabold backdrop-blur-xs">
                <Lock className="h-3.5 w-3.5" />
                Acesso Protegido por Matrícula Escolar
              </span>
              <h1 className="mt-2 font-display text-2xl font-extrabold">
                {pendingRequest
                  ? 'Matrícula aguardando aprovação da professora'
                  : isRemoved || rejectedRequest
                    ? 'Acesso bloqueado — informe um novo Código da Turma'
                    : 'Bem-vindo(a) ao AlfaMundo!'}
              </h1>
              <p className="mt-1 text-xs font-semibold text-white/90">
                {ALFAMUNDO_INSTITUTIONAL_TITLE} • Autoria pedagógica: {ALFAMUNDO_PEDAGOGICAL_AUTHOR}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-6">
          {notice && (
            <div
              role={notice.type === 'err' ? 'alert' : 'status'}
              className={`rounded-2xl border px-4 py-3 text-xs font-bold ${
                notice.type === 'err'
                  ? 'border-rose-300 bg-rose-50 text-rose-900'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-900'
              }`}
            >
              {notice.text}
            </div>
          )}

          {!emailVerified && (
            <div
              role="alert"
              className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-xs font-semibold text-amber-950"
            >
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div className="space-y-2">
                  <p className="font-extrabold">
                    Verifique seu e-mail ({parentEmail}) antes de enviar o Código da Turma.
                  </p>
                  <p>
                    Por segurança escolar, o vínculo por código exige confirmação de e-mail (contas
                    Google já entram verificadas).
                  </p>
                  {onResendVerification && (
                    <button
                      type="button"
                      disabled={resendingEmail}
                      onClick={async () => {
                        setResendingEmail(true);
                        try {
                          await onResendVerification();
                          setNotice({
                            type: 'ok',
                            text: 'Link de verificação reenviado! Confira sua caixa de entrada e spam.',
                          });
                        } catch (err) {
                          setNotice({
                            type: 'err',
                            text: formatFriendlyError(err, 'Não foi possível reenviar o e-mail.'),
                          });
                        } finally {
                          setResendingEmail(false);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-amber-700 disabled:opacity-50"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${resendingEmail ? 'animate-spin' : ''}`} />
                      Reenviar e-mail de verificação
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Estado 1: Matrícula Pendente */}
          {pendingRequest ? (
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-amber-200 bg-amber-50/80 p-5">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                    <Clock className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-base font-extrabold text-amber-950">
                      Solicitação enviada para a turma {pendingRequest.turma}! Aguardando a
                      professora aprovar sua matrícula para liberar as aventuras.
                    </p>
                    <dl className="mt-3 grid grid-cols-1 gap-1.5 text-xs font-semibold text-amber-900 sm:grid-cols-2">
                      <div>
                        <dt className="inline text-amber-700">Estudante: </dt>
                        <dd className="inline font-extrabold">{pendingRequest.studentName}</dd>
                      </div>
                      <div>
                        <dt className="inline text-amber-700">Ano escolar: </dt>
                        <dd className="inline font-extrabold">{pendingRequest.gradeYear}º ano</dd>
                      </div>
                      <div>
                        <dt className="inline text-amber-700">Professora: </dt>
                        <dd className="inline font-extrabold">{pendingRequest.teacherName}</dd>
                      </div>
                      <div>
                        <dt className="inline text-amber-700">Código usado: </dt>
                        <dd className="inline font-mono font-extrabold">
                          {pendingRequest.classCode}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-500">
                  Assim que a professora aprovar no Painel Docente, esta tela desbloqueia
                  automaticamente!
                </p>
                <button
                  type="button"
                  disabled={cancelingId === pendingRequest.id}
                  onClick={() => void handleCancel(pendingRequest.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  <XCircle className="h-4 w-4 text-rose-500" />
                  {cancelingId === pendingRequest.id ? 'Cancelando...' : 'Cancelar e usar outro código'}
                </button>
              </div>
            </div>
          ) : (
            /* Estado 2 (Sem turma) ou Estado 3 (Recusada / Removida) */
            <div className="space-y-4">
              {(rejectedRequest || isRemoved) && (
                <div className="rounded-2xl border-2 border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-900">
                  <p className="font-extrabold">
                    {isRemoved
                      ? `O vínculo anterior da turma ${student?.turma || ''} foi removido pela professora.`
                      : `A solicitação para a turma ${rejectedRequest?.turma || ''} não foi aprovada.`}
                  </p>
                  {rejectedRequest?.teacherNote && (
                    <p className="mt-1">Observação da professora: {rejectedRequest.teacherNote}</p>
                  )}
                  <p className="mt-1">
                    Você pode conferir o código correto com a professora e enviar uma nova
                    solicitação abaixo.
                  </p>
                </div>
              )}

              <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-xs font-semibold text-sky-950">
                <p className="flex items-center gap-1.5 font-extrabold text-sky-900">
                  <Sparkles className="h-4 w-4 text-sky-600" />
                  Como liberar o acesso do estudante?
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  <li>
                    <strong>Via Código da Turma:</strong> digite abaixo o código fornecido pela
                    professora (ex.: <code className="font-mono font-bold">AM-1A-7X4K</code>). A
                    solicitação ficará pendente até ela aprovar.
                  </li>
                  <li>
                    <strong>Via Vínculo Direto:</strong> se a professora já cadastrou seu filho(a)
                    usando o e-mail <strong>{parentEmail || 'da sua conta'}</strong>, o acesso é
                    liberado automaticamente.
                  </li>
                </ul>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="gate-child-name"
                      className="block text-xs font-extrabold text-slate-700"
                    >
                      Nome completo do estudante
                    </label>
                    <input
                      id="gate-child-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={60}
                      value={childName}
                      onChange={(e) => setChildName(e.target.value)}
                      placeholder="Ex.: Maria Clara Silva"
                      className="mt-1 w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="gate-class-code"
                      className="block text-xs font-extrabold text-slate-700"
                    >
                      Código da Turma (fornecido pela professora)
                    </label>
                    <input
                      id="gate-class-code"
                      type="text"
                      required
                      minLength={6}
                      maxLength={16}
                      value={classCode}
                      onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                      placeholder="Ex.: AM-1A-7X4K"
                      className="mt-1 w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-extrabold uppercase tracking-wider text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !emailVerified}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? 'Enviando solicitação...' : 'Solicitar entrada na turma'}
                </button>
              </form>
            </div>
          )}

          {/* Rodapé de ações secundárias */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs font-bold text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <UserCheck className="h-4 w-4 text-slate-400" />
              Responsável: <strong className="text-slate-800">{parentName}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenFamilySpace}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100"
              >
                <KeyRound className="h-3.5 w-3.5" />
                Área dos Pais
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-600 hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sair
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
