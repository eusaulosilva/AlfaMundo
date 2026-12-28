import { CalendarClock, ExternalLink } from "lucide-react";
import type { User } from "firebase/auth";
import { getStandaloneUrl } from "../../lib/firebase";
import { formatFriendlyError } from "../../lib/literacyFormat";
import type { SubscriptionEvaluation } from "../../lib/subscription";
import type { AccountRole, StudentProfile } from "../../types/alfamundo";

export interface AppStatusBannersProps {
  authReady: boolean;
  user: User | null;
  isTeacherAccount: boolean;
  cloudStudents: StudentProfile[];
  activeStudent: StudentProfile;
  allowSelectAllStudents?: boolean;
  allStudentsSelected?: boolean;
  authNotice: { message: string; showStandaloneLink: boolean } | null;
  errorBanner: string | null;
  subscriptionEval: SubscriptionEvaluation;
  onSelectStudentId: (id: string) => void;
  onSelectAllStudents?: () => void;
  onOpenLoginPortal: () => void;
  onGoogleLogin: (role: AccountRole) => Promise<void>;
  onDismissAuthNotice: () => void;
  onDismissErrorBanner: () => void;
  onOpenParentSummary: () => void;
}

export function AppStatusBanners({
  authReady,
  user,
  isTeacherAccount,
  cloudStudents,
  activeStudent,
  allowSelectAllStudents = false,
  allStudentsSelected = false,
  authNotice,
  errorBanner,
  subscriptionEval,
  onSelectStudentId,
  onSelectAllStudents,
  onOpenLoginPortal,
  onGoogleLogin,
  onDismissAuthNotice,
  onDismissErrorBanner,
  onOpenParentSummary,
}: AppStatusBannersProps) {
  const setSelectedStudentId = onSelectStudentId;
  const setShowLoginPortal = (open: boolean) => {
    if (open) onOpenLoginPortal();
  };
  const handlePortalGoogleLogin = onGoogleLogin;
  const setAuthNotice = (v: null) => {
    if (v === null) onDismissAuthNotice();
  };
  const setErrorBanner = (v: null) => {
    if (v === null) onDismissErrorBanner();
  };
  const openParentView = (_tab: "resumo") => onOpenParentSummary();

  return (
    <>
        {/* Compact mobile student picker when multiple students exist */}
        {user && cloudStudents.length > 1 && (
          <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-700 xl:hidden">
            <span className="shrink-0">👧 Estudante ativo:</span>
            <select
              value={allowSelectAllStudents && allStudentsSelected ? '__ALL__' : activeStudent.id}
              onChange={(e) => {
                if (e.target.value === '__ALL__') {
                  onSelectAllStudents?.();
                } else {
                  setSelectedStudentId(e.target.value);
                }
              }}
              aria-label="Selecionar estudante"
              className="min-w-0 max-w-full flex-1 rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-extrabold text-slate-900 sm:flex-none sm:max-w-64"
            >
              {allowSelectAllStudents && (
                <option value="__ALL__">
                  👥 Todos os alunos ({cloudStudents.length})
                </option>
              )}
              {cloudStudents.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name}
                  {st.turma ? ` (${st.turma})` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Welcome Dual Login Strip for unauthenticated visitors */}
        {authReady && !user && (
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-amber-200 bg-white px-4 py-3 shadow-2xs">
            <div className="text-xs font-semibold text-slate-700">
              <strong className="text-slate-900">Modo Exploração livre:</strong> você já pode testar
              os jogos agora ou entrar com sua conta separada de <strong>Estudante/Pais</strong> ou{' '}
              <strong>Professor(a)</strong> para salvar tudo na nuvem.
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowLoginPortal(true)}
                className="min-h-[38px] rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-amber-600"
              >
                🎒 Login Estudante / Pais
              </button>
              <button
                type="button"
                onClick={() => void handlePortalGoogleLogin('teacher')}
                className="min-h-[38px] rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-slate-800"
              >
                👩‍🏫 Login Professor(a)
              </button>
            </div>
          </div>
        )}

        {authNotice && (
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-950">
            <span className="min-w-0 break-words">{authNotice.message}</span>
            <div className="flex items-center gap-2">
              {authNotice.showStandaloneLink ? (
                <a
                  href={getStandaloneUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 font-extrabold text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Abrir no navegador para entrar
                </a>
              ) : (
                !user && (
                  <button
                    type="button"
                    onClick={() => setShowLoginPortal(true)}
                    className="rounded-xl bg-slate-900 px-3.5 py-1.5 font-extrabold text-white"
                  >
                    Escolher tipo de login
                  </button>
                )
              )}
              <button
                type="button"
                onClick={() => setAuthNotice(null)}
                className="rounded-lg px-2 py-1 text-amber-800 hover:bg-amber-100"
              >
                Fechar
              </button>
            </div>
          </div>
        )}

        {errorBanner && (
          <div
            role="alert"
            className="no-print flex items-start justify-between gap-3 overflow-hidden rounded-2xl border-2 border-rose-300 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-900"
          >
            <span className="min-w-0 break-words">
              {formatFriendlyError(
                errorBanner,
                'Ocorreu um problema de comunicação. Atualize a página e tente novamente.'
              )}
            </span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="shrink-0 rounded-lg px-2 py-1 hover:bg-rose-100"
            >
              Fechar
            </button>
          </div>
        )}

        {/* Friendly 7-day trial countdown strip for authenticated Parent accounts */}
        {user && !isTeacherAccount && subscriptionEval.hasAccess && subscriptionEval.effectiveStatus === 'trialing' && (
          <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-amber-50 px-4 py-2.5 text-xs font-bold text-slate-800 shadow-2xs">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 shrink-0 text-emerald-700" />
              <span>
                Teste grátis de 7 dias:{' '}
                <strong>
                  {subscriptionEval.trialDaysRemaining === 1
                    ? 'falta 1 dia'
                    : `faltam ${subscriptionEval.trialDaysRemaining} dias`}
                </strong>{' '}
                para {activeStudent.name} aproveitar tudo gratuitamente!
                {subscriptionEval.isSimulated && ' (modo simulação)'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => openParentView('resumo')}
              className="rounded-xl bg-white px-3 py-1 text-[11px] font-extrabold text-emerald-800 shadow-2xs hover:bg-emerald-100"
            >
              Ver plano & testes
            </button>
          </div>
        )}
    </>
  );
}
