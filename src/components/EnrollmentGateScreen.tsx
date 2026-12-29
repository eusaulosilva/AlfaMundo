import { useEffect, useState } from 'react';
import {
  CheckCircle2,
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
import type { EnrollmentRequest, PreEnrollment, StudentProfile } from '../types/alfamundo';

interface EnrollmentGateScreenProps {
  student?: StudentProfile | null;
  parentName: string;
  parentEmail: string;
  emailVerified: boolean;
  enrollmentRequests: EnrollmentRequest[];
  preEnrollments?: PreEnrollment[];
  onSubmitClassCode: (input: { childName: string; rawCode: string }) => Promise<void>;
  onConsumePreEnrollment?: (input: {
    preEnrollment: PreEnrollment;
    childName: string;
  }) => Promise<void>;
  onCancelRequest: (requestId: string) => Promise<void>;
  onOpenFamilySpace: () => void;
  onResendVerification?: () => Promise<unknown>;
  onSignOut: () => void;
}

/**
 * Tela única de entrada para estudantes sem matrícula escolar ativa:
 * - Caminho 1 (Código da Turma): valida e libera o acesso imediatamente para o ano da turma.
 * - Caminho 2 (Pré-matrícula por e-mail): reconhecida automaticamente após verificação de e-mail;
 *   caso falte o nome do estudante, solicita apenas essa informação (sem pedir código da turma).
 * - Matrículas legadas pendentes: preserva visualização e opção de cancelar/trocar código.
 */
export function EnrollmentGateScreen({
  student,
  parentName,
  parentEmail,
  emailVerified,
  enrollmentRequests,
  preEnrollments = [],
  onSubmitClassCode,
  onConsumePreEnrollment,
  onCancelRequest,
  onOpenFamilySpace,
  onResendVerification,
  onSignOut,
}: EnrollmentGateScreenProps) {
  const activePreEnrollment = preEnrollments.find((p) => p.status === 'pending') || null;
  const pendingRequest = enrollmentRequests.find((r) => r.status === 'pending') || null;
  const rejectedRequest =
    !pendingRequest ? enrollmentRequests.find((r) => r.status === 'rejected') || null : null;
  const isRemoved = student?.enrollmentStatus === 'removed';

  const initialSuggestedName =
    activePreEnrollment?.studentName ||
    student?.studentName ||
    student?.name ||
    pendingRequest?.studentName ||
    rejectedRequest?.studentName ||
    '';

  const [childName, setChildName] = useState(initialSuggestedName);
  const [classCode, setClassCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (!childName && initialSuggestedName) {
      setChildName(initialSuggestedName);
    }
  }, [initialSuggestedName, childName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice(null);
    try {
      if (activePreEnrollment && onConsumePreEnrollment) {
        await onConsumePreEnrollment({
          preEnrollment: activePreEnrollment,
          childName: childName.trim(),
        });
        setNotice({
          type: 'ok',
          text: `Matrícula confirmada na turma ${activePreEnrollment.turma} (${activePreEnrollment.gradeYear}º ano)! Liberando sua trilha...`,
        });
      } else {
        await onSubmitClassCode({
          childName: childName.trim(),
          rawCode: classCode.trim().toUpperCase(),
        });
        setClassCode('');
        setNotice({
          type: 'ok',
          text: 'Matrícula confirmada! Seu acesso ao ano escolar da turma foi liberado imediatamente.',
        });
      }
    } catch (err) {
      setNotice({
        type: 'err',
        text: formatFriendlyError(err, 'Não foi possível entrar na turma agora. Tente novamente.'),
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
        text: 'Solicitação cancelada. Você já pode informar o Código da Turma para entrar imediatamente.',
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
    <div className="mx-auto w-full max-w-2xl space-y-5 py-2 sm:py-4">
      <section className="overflow-hidden rounded-3xl border-2 border-indigo-200 bg-white shadow-lg">
        {/* Cabeçalho acolhedor com a Lumi */}
        <div className="bg-gradient-to-br from-indigo-600 via-sky-600 to-emerald-500 p-5 text-white sm:p-6">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <img
              src="/mascote-lumi.png"
              alt="Mascote Lumi do AlfaMundo"
              className="h-20 w-20 shrink-0 rounded-2xl border-2 border-white/40 bg-white/20 object-contain p-1.5 shadow-sm"
            />
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-extrabold backdrop-blur-xs">
                <Lock className="h-3.5 w-3.5 shrink-0" />
                Acesso Protegido por Matrícula Escolar
              </span>
              <h1 className="mt-2 font-display text-2xl font-extrabold leading-tight">
                {activePreEnrollment
                  ? 'Pré-matrícula autorizada pela professora!'
                  : pendingRequest
                    ? 'Solicitação anterior aguardando aprovação'
                    : isRemoved || rejectedRequest
                      ? 'Informe o Código da Turma para continuar'
                      : 'Bem-vindo(a) ao AlfaMundo!'}
              </h1>
              <p className="mt-1 text-xs font-semibold text-white/90">
                {ALFAMUNDO_INSTITUTIONAL_TITLE} • Autoria pedagógica: {ALFAMUNDO_PEDAGOGICAL_AUTHOR}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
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
                <div className="min-w-0 space-y-2">
                  <p className="font-extrabold">
                    Confirme seu e-mail ({parentEmail}) antes de entrar na turma.
                  </p>
                  <p>
                    Por segurança escolar, a matrícula imediata por código ou pré-matrícula por
                    e-mail exige confirmação de propriedade do e-mail (contas Google já entram
                    verificadas).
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
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-amber-700 disabled:opacity-50"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${resendingEmail ? 'animate-spin' : ''}`} />
                      Reenviar e-mail de verificação
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Caminho 2: Pré-matrícula autorizada por e-mail pela professora */}
          {activePreEnrollment && onConsumePreEnrollment ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/80 p-4 text-xs font-semibold text-emerald-950">
                <p className="flex items-center gap-1.5 text-sm font-extrabold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Sua conta já está autorizada na turma {activePreEnrollment.turma} (
                  {activePreEnrollment.gradeYear}º ano)!
                </p>
                <p className="mt-1">
                  Professora: <strong>{activePreEnrollment.teacherName}</strong>. Não é necessário
                  digitar código — confirme apenas o nome completo do estudante abaixo para liberar
                  o acesso imediatamente.
                </p>
              </div>

              <div>
                <label
                  htmlFor="gate-pre-child-name"
                  className="block text-xs font-extrabold text-slate-700"
                >
                  Nome completo do estudante
                </label>
                <input
                  id="gate-pre-child-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="Ex.: Maria Clara Silva"
                  className="mt-1 min-h-[48px] w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || !emailVerified}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                {submitting ? 'Liberando acesso...' : 'Entrar na turma'}
              </button>
            </form>
          ) : pendingRequest ? (
            /* Estado Legado: Matrícula Pendente antiga */
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-amber-200 bg-amber-50/80 p-5">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                    <Clock className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-base font-extrabold text-amber-950">
                      Solicitação enviada para a turma {pendingRequest.turma} ({pendingRequest.gradeYear}º
                      ano).
                    </p>
                    <p className="mt-1 text-xs font-semibold text-amber-900">
                      Aguarde a aprovação da professora ou cancele abaixo para usar o código da
                      turma com liberação imediata.
                    </p>
                    <dl className="mt-3 grid grid-cols-1 gap-1.5 text-xs font-semibold text-amber-900 sm:grid-cols-2">
                      <div>
                        <dt className="inline text-amber-700">Estudante: </dt>
                        <dd className="inline font-extrabold">{pendingRequest.studentName}</dd>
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

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={cancelingId === pendingRequest.id}
                  onClick={() => void handleCancel(pendingRequest.id)}
                  className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  <XCircle className="h-4 w-4 text-rose-500" />
                  {cancelingId === pendingRequest.id
                    ? 'Cancelando...'
                    : 'Cancelar e entrar com código'}
                </button>
              </div>
            </div>
          ) : (
            /* Caminho 1 (Tela Única): Matrícula imediata por Código da Turma */
            <div className="space-y-4">
              {(rejectedRequest || isRemoved) && (
                <div className="rounded-2xl border-2 border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-900">
                  <p className="font-extrabold">
                    {isRemoved
                      ? `O vínculo anterior da turma ${student?.turma || ''} foi removido pela professora.`
                      : `A solicitação anterior para a turma ${rejectedRequest?.turma || ''} não foi aprovada.`}
                  </p>
                  {rejectedRequest?.teacherNote && (
                    <p className="mt-1">Observação da professora: {rejectedRequest.teacherNote}</p>
                  )}
                  <p className="mt-1">
                    Informe abaixo um código ativo fornecido pela professora para liberar o acesso.
                  </p>
                </div>
              )}

              <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-xs font-semibold text-sky-950">
                <p className="flex items-center gap-1.5 font-extrabold text-sky-900">
                  <Sparkles className="h-4 w-4 shrink-0 text-sky-600" />
                  Liberação imediata do seu ano escolar
                </p>
                <p className="mt-1.5 leading-relaxed">
                  O acesso ao AlfaMundo é liberado <strong>imediatamente</strong> após validar um{' '}
                  <strong>código da turma</strong> fornecido pela professora ou quando ela autoriza
                  seu e-mail (<strong>{parentEmail || 'da sua conta'}</strong>) previamente no
                  Painel Docente.
                </p>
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
                      className="mt-1 min-h-[48px] w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="gate-class-code"
                      className="block text-xs font-extrabold text-slate-700"
                    >
                      Código da turma fornecido pela professora
                    </label>
                    <input
                      id="gate-class-code"
                      type="text"
                      required
                      minLength={6}
                      maxLength={16}
                      value={classCode}
                      onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                      placeholder="Ex.: AM-2A-7X4K"
                      className="mt-1 min-h-[48px] w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-extrabold uppercase tracking-wider text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !emailVerified}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? 'Validando código...' : 'Entrar na turma'}
                </button>
              </form>
            </div>
          )}

          {/* Rodapé de ações da conta (Área dos Pais restrita à conta/assinatura + Sair) */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs font-bold text-slate-600">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <UserCheck className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="truncate">
                Responsável: <strong className="text-slate-800">{parentName}</strong>
              </span>
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenFamilySpace}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100"
              >
                <KeyRound className="h-3.5 w-3.5" />
                Área dos Pais
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-600 hover:bg-slate-50"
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
