import { GraduationCap, Heart, LogIn, ShieldCheck, X } from 'lucide-react';
import type { AccountRole } from '../types/alfamundo';

interface LoginPortalProps {
  busyRole: AccountRole | null;
  notice?: string | null;
  onSelectLogin: (role: AccountRole) => Promise<void>;
  onClose: () => void;
}

export function LoginPortal({
  busyRole,
  notice,
  onSelectLogin,
  onClose,
}: LoginPortalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-portal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-2xl animate-pop-in rounded-3xl border-2 border-amber-200 bg-[#FFFBF2] p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela de login"
          className="absolute right-4 top-4 rounded-xl p-2 text-slate-500 hover:bg-amber-100 hover:text-slate-900"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-center">
          <img
            src="/icon.svg"
            alt="AlfaMundo"
            className="mx-auto h-14 w-14 rounded-2xl shadow-xs"
          />
          <h2
            id="login-portal-title"
            className="mt-3 font-display text-2xl font-bold text-slate-900 sm:text-3xl"
          >
            Como você vai entrar no AlfaMundo?
          </h2>
          <p className="mt-1 text-sm font-semibold text-slate-600">
            Os acessos de <strong>Estudante / Pais</strong> e <strong>Professor(a)</strong> são
            separados para proteger os dados pedagógicos da turma.
          </p>
        </div>

        {notice && (
          <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-950">
            {notice}
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {/* Student / Parents Login Card */}
          <div className="flex flex-col justify-between rounded-3xl border-2 border-amber-300 bg-white p-5 shadow-xs">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-2xl">
                🎒
              </div>
              <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-700">
                <Heart className="h-3 w-3 fill-rose-500 text-rose-500" />
                Acesso Estudante & Pais
              </span>
              <h3 className="mt-1.5 font-display text-xl font-bold text-slate-900">
                Sou Estudante ou Responsável
              </h3>
              <p className="mt-1.5 text-xs font-semibold leading-relaxed text-slate-600">
                Para brincar na trilha dos 6 mundos, treinar o Quadro Fônico, ler no Caderno
                Digital, gravar leituras em voz alta e ver os recadinhos da professora.
              </p>
              <p className="mt-2.5 rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-900">
                💡 Se a professora cadastrou o e-mail Google da família na turma, o perfil do aluno
                conecta automaticamente!
              </p>
            </div>

            <button
              type="button"
              disabled={busyRole !== null}
              onClick={() => void onSelectLogin('student')}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 px-4 py-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-amber-600 disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {busyRole === 'student'
                ? 'Conectando...'
                : 'Entrar com Google (Estudante / Pais)'}
            </button>
          </div>

          {/* Teacher / Educator Login Card */}
          <div className="flex flex-col justify-between rounded-3xl border-2 border-slate-300 bg-white p-5 shadow-xs">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-2xl text-white">
                👩‍🏫
              </div>
              <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-800">
                <GraduationCap className="h-3.5 w-3.5" />
                Acesso Docente Protegido
              </span>
              <h3 className="mt-1.5 font-display text-xl font-bold text-slate-900">
                Sou Professor(a) / Educador
              </h3>
              <p className="mt-1.5 text-xs font-semibold leading-relaxed text-slate-600">
                Para gerenciar turmas, vincular famílias, acompanhar o Mapa SAEB/CNCA, registrar
                Sondagens Bimestrais, ouvir Fluência Leitora e emitir Boletins A4.
              </p>
              <p className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-[11px] font-bold text-slate-700">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span>
                  Acesso exclusivo para professores autorizados na Equipe Docente da escola.
                </span>
              </p>
            </div>

            <button
              type="button"
              disabled={busyRole !== null}
              onClick={() => void onSelectLogin('teacher')}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {busyRole === 'teacher'
                ? 'Verificando acesso docente...'
                : 'Entrar com Google (Professor)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
