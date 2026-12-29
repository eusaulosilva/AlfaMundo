import { useState } from 'react';
import { CheckCircle2, LogOut, Sparkles, UserCheck } from 'lucide-react';
import type { SchoolShift } from '../types/alfamundo';

interface ChildOnboardingModalProps {
  parentEmail: string;
  initialChildName?: string;
  initialTurma?: string;
  initialTurno?: SchoolShift;
  saving: boolean;
  onComplete: (input: {
    childFullName: string;
    turma: string;
    turno: SchoolShift;
  }) => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function ChildOnboardingModal({
  parentEmail,
  initialChildName = '',
  initialTurma = '1º Ano A',
  initialTurno = 'Manhã',
  saving,
  onComplete,
  onSignOut,
}: ChildOnboardingModalProps) {
  const [childFullName, setChildFullName] = useState(
    initialChildName === 'Explorador(a)' ? '' : initialChildName
  );
  const [turma, setTurma] = useState(initialTurma || '1º Ano A');
  const [turno, setTurno] = useState<SchoolShift>(initialTurno || 'Manhã');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = childFullName.trim();
    if (trimmed.length < 3 || !trimmed.includes(' ')) {
      setError('Digite o nome completo da criança (nome e sobrenome) para a professora identificá-la.');
      return;
    }
    try {
      await onComplete({
        childFullName: trimmed,
        turma: turma.trim() || '1º Ano A',
        turno,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível salvar os dados do estudante.'
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="child-onboarding-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg animate-pop-in rounded-3xl border-2 border-amber-300 bg-[#FFFBF2] p-6 shadow-2xl sm:p-8">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
            <Sparkles className="h-3.5 w-3.5" />
            Teste grátis de 7 dias ativo!
          </span>
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-500 hover:bg-amber-100 hover:text-slate-900"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair
          </button>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-3xl">
            🎒
          </div>
          <div>
            <h2
              id="child-onboarding-title"
              className="font-display text-2xl font-bold text-slate-900"
            >
              Quem vai explorar o AlfaMundo?
            </h2>
            <p className="text-xs font-semibold text-slate-600">
              Conta conectada: <strong>{parentEmail}</strong>
            </p>
          </div>
        </div>

        <p className="mt-3 rounded-2xl border border-amber-200 bg-white px-4 py-3 text-xs font-semibold leading-relaxed text-slate-700">
          Para que a <strong>Professora Kátia</strong> identifique facilmente o progresso do seu
          filho(a) na turma da escola (1º ao 5º ano), informe abaixo o{' '}
          <strong>nome completo da criança</strong>.
        </p>

        {error && (
          <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-900">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label
              htmlFor="child-full-name"
              className="block text-xs font-extrabold text-slate-800"
            >
              Nome completo do filho(a) *
            </label>
            <input
              id="child-full-name"
              type="text"
              required
              autoFocus
              maxLength={60}
              value={childFullName}
              onChange={(e) => setChildFullName(e.target.value)}
              placeholder="Ex: Maria Clara Oliveira Silva"
              className="mt-1 w-full rounded-2xl border-2 border-amber-300 bg-white px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="child-turma" className="block text-xs font-extrabold text-slate-700">
                Turma (opcional)
              </label>
              <input
                id="child-turma"
                type="text"
                maxLength={40}
                value={turma}
                onChange={(e) => setTurma(e.target.value)}
                placeholder="Ex: 1º Ano A"
                className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label htmlFor="child-turno" className="block text-xs font-extrabold text-slate-700">
                Turno (opcional)
              </label>
              <select
                id="child-turno"
                value={turno}
                onChange={(e) => setTurno(e.target.value as SchoolShift)}
                className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-amber-400"
              >
                <option value="Manhã">Manhã</option>
                <option value="Tarde">Tarde</option>
                <option value="Integral">Integral</option>
                <option value="">Não informar agora</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 px-5 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-amber-600 disabled:opacity-60"
          >
            {saving ? (
              <>
                <UserCheck className="h-4 w-4 animate-pulse" />
                Preparando o perfil da criança...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-5 w-5" />
                Salvar e começar os 7 dias grátis
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
