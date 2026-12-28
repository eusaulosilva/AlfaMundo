import { useState } from 'react';
import {
  GraduationCap,
  Heart,
  KeyRound,
  LogIn,
  Mail,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import type { AccountRole, SchoolShift } from '../types/alfamundo';

export interface EmailSignupPayload {
  parentName: string;
  email: string;
  password: string;
  childFullName: string;
  turma: string;
  turno: SchoolShift;
}

export interface EmailLoginPayload {
  email: string;
  password: string;
}

interface LoginPortalProps {
  busyRole: AccountRole | null;
  notice?: string | null;
  onSelectGoogleLogin: (role: AccountRole) => Promise<void>;
  onParentEmailSignUp: (payload: EmailSignupPayload) => Promise<void>;
  onParentEmailSignIn: (payload: EmailLoginPayload) => Promise<void>;
  onResetPassword: (email: string) => Promise<void>;
  onClose: () => void;
}

export function LoginPortal({
  busyRole,
  notice,
  onSelectGoogleLogin,
  onParentEmailSignUp,
  onParentEmailSignIn,
  onResetPassword,
  onClose,
}: LoginPortalProps) {
  const [parentAuthMode, setParentAuthMode] = useState<'signup' | 'signin'>('signup');
  const [parentName, setParentName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [childFullName, setChildFullName] = useState('');
  const [turma, setTurma] = useState('1º Ano A');
  const [turno, setTurno] = useState<SchoolShift>('Manhã');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!email.trim() || !password) {
      setLocalError('Informe seu e-mail e sua senha.');
      return;
    }

    if (parentAuthMode === 'signup') {
      if (password.length < 6) {
        setLocalError('A senha precisa ter pelo menos 6 caracteres.');
        return;
      }
      if (childFullName.trim().length < 3) {
        setLocalError('Informe o nome completo da criança para identificação na turma.');
        return;
      }
      await onParentEmailSignUp({
        parentName: parentName.trim() || 'Responsável',
        email: email.trim(),
        password,
        childFullName: childFullName.trim(),
        turma: turma.trim() || '1º Ano A',
        turno,
      });
    } else {
      await onParentEmailSignIn({
        email: email.trim(),
        password,
      });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-portal-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/55 p-4 backdrop-blur-xs"
    >
      <div className="relative my-auto w-full max-w-4xl animate-pop-in rounded-3xl border-2 border-amber-200 bg-[#FFFBF2] p-5 shadow-2xl sm:p-8">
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
            src="/logo-alfamundo.png?v=3"
            alt="AlfaMundo — Mascote Lumi"
            className="mx-auto h-28 w-28 rounded-3xl object-cover shadow-md ring-2 ring-lime-300"
          />
          <h2
            id="login-portal-title"
            className="mt-3 font-display text-2xl font-bold text-slate-900 sm:text-3xl"
          >
            Como você vai entrar no AlfaMundo?
          </h2>
          <p className="mt-1 text-sm font-semibold text-slate-600">
            Os acessos de <strong>Estudante / Pais</strong> (com 7 dias grátis) e{' '}
            <strong>Professor(a)</strong> são separados para proteger a turma.
          </p>

          {/* Vitrine rápida de diferenciais pedagógicos do AlfaMundo */}
          <div className="mt-4 grid grid-cols-2 gap-2 text-left sm:grid-cols-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 px-3 py-2">
              <p className="text-[11px] font-extrabold text-emerald-900">📚 100% BNCC & SAEB</p>
              <p className="text-[10px] font-semibold text-emerald-800/80">1º ano • H01–H11 + 11 fichas A4</p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-3 py-2">
              <p className="text-[11px] font-extrabold text-amber-950">🎙️ Voz Humana Real</p>
              <p className="text-[10px] font-semibold text-amber-900/80">1.369 áudios offline + voz da prof.</p>
            </div>
            <div className="rounded-2xl border border-sky-200 bg-sky-50/70 px-3 py-2">
              <p className="text-[11px] font-extrabold text-sky-900">🎮 82 Desafios + A–Z</p>
              <p className="text-[10px] font-semibold text-sky-800/80">Traçado, 60 PPM e Álbum da Lumi</p>
            </div>
            <div className="rounded-2xl border border-violet-200 bg-violet-50/70 px-3 py-2">
              <p className="text-[11px] font-extrabold text-violet-900">🎁 7 Dias Grátis</p>
              <p className="text-[10px] font-semibold text-violet-800/80">Famílias e escolas sem burocracia</p>
            </div>
          </div>
        </div>

        {(notice || localError) && (
          <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-950">
            {localError || notice}
          </div>
        )}

        <div className="mt-6 grid gap-5 lg:grid-cols-12">
          {/* Student / Parents Login Card (Google + Email/Password) */}
          <div className="flex flex-col justify-between rounded-3xl border-2 border-amber-300 bg-white p-5 shadow-xs lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-2xl">
                    🎒
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-700">
                      <Heart className="h-3 w-3 fill-rose-500 text-rose-500" />
                      Acesso Estudante & Pais
                    </span>
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      Sou Estudante ou Responsável
                    </h3>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-extrabold text-emerald-800">
                  <Sparkles className="h-3.5 w-3.5" />7 dias grátis
                </span>
              </div>

              {/* Google OAuth Button */}
              <button
                type="button"
                disabled={busyRole !== null}
                onClick={() => void onSelectGoogleLogin('student')}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 px-4 py-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-amber-600 disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" />
                {busyRole === 'student'
                  ? 'Conectando...'
                  : 'Entrar com Google (Estudante / Pais)'}
              </button>

              <div className="my-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  ou use e-mail e senha
                </span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              {/* Toggle Create Account vs Sign In */}
              <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setParentAuthMode('signup');
                    setLocalError(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition ${
                    parentAuthMode === 'signup'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Criar conta (7 dias grátis)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setParentAuthMode('signin');
                    setLocalError(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition ${
                    parentAuthMode === 'signin'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  Já tenho conta
                </button>
              </div>

              <form onSubmit={handleEmailSubmit} className="mt-3 space-y-2.5">
                {parentAuthMode === 'signup' && (
                  <>
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3 space-y-2">
                      <p className="text-[11px] font-extrabold text-amber-950">
                        👧 Identificação do aluno (obrigatório para a professora localizar a criança)
                      </p>
                      <input
                        type="text"
                        required
                        maxLength={60}
                        value={childFullName}
                        onChange={(e) => setChildFullName(e.target.value)}
                        placeholder="Nome completo do filho(a) — ex: Maria Clara Silva"
                        className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:border-amber-500"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          maxLength={40}
                          value={turma}
                          onChange={(e) => setTurma(e.target.value)}
                          placeholder="Turma (ex: 1º Ano A)"
                          className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:border-amber-500"
                        />
                        <select
                          value={turno}
                          onChange={(e) => setTurno(e.target.value as SchoolShift)}
                          aria-label="Turno escolar"
                          className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:border-amber-500"
                        >
                          <option value="Manhã">Turno: Manhã</option>
                          <option value="Tarde">Turno: Tarde</option>
                          <option value="Integral">Turno: Integral</option>
                          <option value="">Turno (opcional)</option>
                        </select>
                      </div>
                    </div>

                    <input
                      type="text"
                      maxLength={80}
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      placeholder="Nome do responsável (opcional)"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:border-amber-400 focus:bg-white"
                    />
                  </>
                )}

                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="E-mail do responsável"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs font-bold text-slate-800 outline-none focus:border-amber-400 focus:bg-white"
                    />
                  </div>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Senha (mín. 6 caracteres)"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs font-bold text-slate-800 outline-none focus:border-amber-400 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {parentAuthMode === 'signin' ? (
                    <button
                      type="button"
                      onClick={() => void onResetPassword(email)}
                      className="text-[11px] font-extrabold text-amber-700 underline hover:text-amber-900"
                    >
                      Esqueci minha senha
                    </button>
                  ) : (
                    <span className="text-[11px] font-semibold text-slate-500">
                      Teste grátis de 7 dias liberado na hora!
                    </span>
                  )}

                  <button
                    type="submit"
                    disabled={busyRole !== null}
                    className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-60"
                  >
                    {parentAuthMode === 'signup' ? (
                      <>
                        <UserPlus className="h-3.5 w-3.5" />
                        {busyRole === 'student' ? 'Criando conta...' : 'Criar conta grátis'}
                      </>
                    ) : (
                      <>
                        <LogIn className="h-3.5 w-3.5" />
                        {busyRole === 'student' ? 'Entrando...' : 'Entrar com e-mail'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Teacher / Educator Login Card */}
          <div className="flex flex-col justify-between rounded-3xl border-2 border-slate-300 bg-white p-5 shadow-xs lg:col-span-5">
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
                Sondagens Bimestrais, ouvir Fluência Leitora, gravar áudios no Estúdio de Voz e
                emitir Boletins A4.
              </p>
              <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-900">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                <span>
                  Contas docentes autorizadas têm acesso completo e nunca são bloqueadas pelo plano
                  de assinatura das famílias.
                </span>
              </p>
            </div>

            <button
              type="button"
              disabled={busyRole !== null}
              onClick={() => void onSelectGoogleLogin('teacher')}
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
