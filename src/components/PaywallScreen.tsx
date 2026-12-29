import { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  FlaskConical,
  Heart,
  Lock,
  LogOut,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  billingGateway,
  isBillingSimulatorEnabled,
  MONTHLY_PLAN_CODE,
  MONTHLY_PLAN_PRICE_LABEL,
  type DevSubscriptionOverride,
} from '../lib/subscription';
import type { StudentProfile, UserAccountProfile } from '../types/alfamundo';

interface PaywallScreenProps {
  profile: UserAccountProfile;
  student: StudentProfile;
  simulatedMode: DevSubscriptionOverride;
  onSimulateState: (mode: DevSubscriptionOverride) => void;
  onSignOut: () => Promise<void>;
}

const BENEFITS = [
  'Acesso ilimitado às trilhas e atividades do 1º ao 5º ano alinhadas à BNCC e ao SAEB',
  'Quadro Fônico e Laboratório Ortográfico com a voz natural e gravações da Professora Kátia',
  'Caderno de Leitura Digital diário (1º ao 5º ano) + gravação de fluência leitora',
  'Espaço da Família com medalhas, recadinhos da professora e dicas de 5 minutos',
  'Ambiente 100% livre de anúncios e sem pressão de tempo para a criança',
];

export function PaywallScreen({
  profile,
  student,
  simulatedMode,
  onSimulateState,
  onSignOut,
}: PaywallScreenProps) {
  const [busy, setBusy] = useState(false);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);

  const handleSubscribe = async () => {
    setBusy(true);
    setCheckoutNotice(null);
    try {
      const session = await billingGateway.createCheckoutSession({
        uid: profile.uid,
        email: profile.email,
        planCode: MONTHLY_PLAN_CODE,
        returnUrl: window.location.origin,
      });
      if (session.checkoutUrl) {
        window.location.href = session.checkoutUrl;
        return;
      }
      setCheckoutNotice(session.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl animate-pop-in py-4">
      <div className="rounded-3xl border-2 border-amber-300 bg-white p-6 shadow-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-extrabold text-amber-900">
            <Lock className="h-3.5 w-3.5" />
            Período gratuito de 7 dias encerrado
          </span>
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Trocar conta
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-100 to-rose-100 text-5xl shadow-inner">
            🦉
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Continue a aventura de leitura de {student.name}!
            </h2>
            <p className="mt-1 text-sm font-semibold text-slate-600">
              Todo o progresso, estrelinhas ({student.totalStarsEarned} ⭐) e conquistas de{' '}
              <strong>{student.name}</strong> estão guardados com segurança. Ative o Plano Família
              Mensal para liberar novamente todas as atividades.
            </p>
          </div>
        </div>

        {/* Plan Card */}
        <div className="mt-6 rounded-3xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50/70 to-amber-50/60 p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wide text-emerald-700">
                <Sparkles className="h-3.5 w-3.5" />
                Plano Família Mensal
              </span>
              <h3 className="font-display text-2xl font-bold text-slate-900">
                {MONTHLY_PLAN_PRICE_LABEL}
              </h3>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-slate-700 shadow-2xs">
              Cancele quando quiser
            </span>
          </div>

          <ul className="mt-4 space-y-2">
            {BENEFITS.map((item) => (
              <li key={item} className="flex items-start gap-2 text-xs font-bold text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {checkoutNotice && (
            <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-950">
              {checkoutNotice}
            </div>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSubscribe()}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-emerald-700 disabled:opacity-60"
          >
            <CreditCard className="h-5 w-5" />
            {busy ? 'Abrindo pagamento seguro...' : 'Assinar Plano Família e continuar aprendendo'}
          </button>

          <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] font-bold text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Pagamento seguro • Perfil vinculado: {student.name} ({student.turma}
            {student.turno ? ` • ${student.turno}` : ''})
          </p>
        </div>

        {/* Dev / Testing State Simulator */}
        {isBillingSimulatorEnabled() && (
          <div className="mt-6 rounded-2xl border border-dashed border-indigo-300 bg-indigo-50/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-indigo-900">
                <FlaskConical className="h-4 w-4 text-indigo-600" />
                Simulador de Assinatura (Ambiente de Testes)
              </div>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-indigo-700">
                Estado atual: {simulatedMode === 'real' ? profile.subscriptionStatus : `${simulatedMode} (simulado)`}
              </span>
            </div>
            <p className="mt-1 text-[11px] font-semibold text-indigo-800">
              Alterne entre os estados abaixo para testar o banner de trial, acesso liberado e o
              bloqueio do paywall:
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {(
                [
                  { id: 'trialing', label: 'Simular Trial (5 dias)' },
                  { id: 'active', label: 'Simular Assinatura Ativa' },
                  { id: 'expired', label: 'Simular Expirado (Paywall)' },
                  { id: 'real', label: 'Voltar ao Estado Real' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSimulateState(opt.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                    simulatedMode === opt.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'border border-indigo-200 bg-white text-indigo-900 hover:bg-indigo-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500">
          <Heart className="h-3.5 w-3.5 text-rose-500" />
          Dúvidas sobre o plano escolar? Converse com a Professora Kátia.
        </div>
      </div>
    </div>
  );
}
