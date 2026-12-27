import type { SubscriptionStatus, UserAccountProfile } from '../types/alfamundo';

export const TRIAL_DURATION_DAYS = 7;
export const MONTHLY_PLAN_CODE = 'mensal_familia';
export const MONTHLY_PLAN_PRICE_LABEL = 'R$ 19,90 / mês';

const DEV_OVERRIDE_KEY = 'alfamundo_dev_subscription_override';

export type DevSubscriptionOverride = 'real' | 'trialing' | 'active' | 'expired';

export interface SubscriptionEvaluation {
  effectiveStatus: SubscriptionStatus;
  hasAccess: boolean;
  isBypassedByRole: boolean;
  trialDaysRemaining: number;
  trialEndsAt: string;
  isSimulated: boolean;
  simulatedMode: DevSubscriptionOverride;
}

export interface BillingCheckoutRequest {
  uid: string;
  email: string;
  planCode: string;
  returnUrl: string;
}

export interface BillingCheckoutSession {
  provider: 'stripe' | 'mercadopago' | 'asaas' | 'sandbox';
  checkoutUrl: string | null;
  message: string;
}

/**
 * Interface desacoplada para conexão futura a Stripe, Mercado Pago ou Asaas.
 * Basta apontar VITE_BILLING_PROVIDER + VITE_CHECKOUT_URL (ou o endpoint /api/billing/checkout).
 */
export interface BillingGatewayAdapter {
  readonly provider: 'stripe' | 'mercadopago' | 'asaas' | 'sandbox';
  createCheckoutSession(req: BillingCheckoutRequest): Promise<BillingCheckoutSession>;
}

export function computeTrialDates(startIso?: string): {
  trialStartedAt: string;
  trialEndsAt: string;
} {
  const startMs = startIso ? Date.parse(startIso) : Date.now();
  const safeStartMs = Number.isNaN(startMs) ? Date.now() : startMs;
  const endMs = safeStartMs + TRIAL_DURATION_DAYS * 24 * 60 * 60 * 1000;
  return {
    trialStartedAt: new Date(safeStartMs).toISOString(),
    trialEndsAt: new Date(endMs).toISOString(),
  };
}

export function getDevSubscriptionOverride(): DevSubscriptionOverride {
  try {
    const raw = window.localStorage.getItem(DEV_OVERRIDE_KEY);
    if (raw === 'trialing' || raw === 'active' || raw === 'expired') {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return 'real';
}

export function setDevSubscriptionOverride(mode: DevSubscriptionOverride): void {
  try {
    if (mode === 'real') {
      window.localStorage.removeItem(DEV_OVERRIDE_KEY);
    } else {
      window.localStorage.setItem(DEV_OVERRIDE_KEY, mode);
    }
  } catch {
    // Ignore storage errors
  }
}

export function isBillingSimulatorEnabled(): boolean {
  const envFlag = import.meta.env.VITE_ENABLE_BILLING_SIMULATOR;
  if (envFlag === 'false') return false;
  return true;
}

export function evaluateSubscriptionAccess(
  profile: UserAccountProfile | null,
  overrideMode: DevSubscriptionOverride = getDevSubscriptionOverride()
): SubscriptionEvaluation {
  // Contas não autenticadas (modo demonstração inicial) e Professores/Admins NUNCA são bloqueados
  if (!profile || profile.accountRole === 'teacher') {
    return {
      effectiveStatus: 'active',
      hasAccess: true,
      isBypassedByRole: profile?.accountRole === 'teacher',
      trialDaysRemaining: TRIAL_DURATION_DAYS,
      trialEndsAt: profile?.trialEndsAt || '',
      isSimulated: false,
      simulatedMode: 'real',
    };
  }

  // Suporte de simulação segura para testes de desenvolvimento/homologação
  if (isBillingSimulatorEnabled() && overrideMode !== 'real') {
    if (overrideMode === 'active') {
      return {
        effectiveStatus: 'active',
        hasAccess: true,
        isBypassedByRole: false,
        trialDaysRemaining: 0,
        trialEndsAt: profile.trialEndsAt,
        isSimulated: true,
        simulatedMode: 'active',
      };
    }
    if (overrideMode === 'expired') {
      return {
        effectiveStatus: 'expired',
        hasAccess: false,
        isBypassedByRole: false,
        trialDaysRemaining: 0,
        trialEndsAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        isSimulated: true,
        simulatedMode: 'expired',
      };
    }
    // Simulated trialing (5 dias restantes para pré-visualização clara do banner)
    const simEnd = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
    return {
      effectiveStatus: 'trialing',
      hasAccess: true,
      isBypassedByRole: false,
      trialDaysRemaining: 5,
      trialEndsAt: simEnd,
      isSimulated: true,
      simulatedMode: 'trialing',
    };
  }

  const nowMs = Date.now();
  const endsAtMs = profile.trialEndsAt
    ? Date.parse(profile.trialEndsAt)
    : Date.parse(profile.createdAt || '') + TRIAL_DURATION_DAYS * 24 * 60 * 60 * 1000;

  if (profile.subscriptionStatus === 'active') {
    return {
      effectiveStatus: 'active',
      hasAccess: true,
      isBypassedByRole: false,
      trialDaysRemaining: 0,
      trialEndsAt: profile.trialEndsAt,
      isSimulated: false,
      simulatedMode: 'real',
    };
  }

  if (profile.subscriptionStatus === 'canceled') {
    return {
      effectiveStatus: 'canceled',
      hasAccess: false,
      isBypassedByRole: false,
      trialDaysRemaining: 0,
      trialEndsAt: profile.trialEndsAt,
      isSimulated: false,
      simulatedMode: 'real',
    };
  }

  if (profile.subscriptionStatus === 'expired' || Number.isNaN(endsAtMs) || nowMs >= endsAtMs) {
    return {
      effectiveStatus: 'expired',
      hasAccess: false,
      isBypassedByRole: false,
      trialDaysRemaining: 0,
      trialEndsAt: profile.trialEndsAt,
      isSimulated: false,
      simulatedMode: 'real',
    };
  }

  const msRemaining = Math.max(0, endsAtMs - nowMs);
  const trialDaysRemaining = Math.max(1, Math.ceil(msRemaining / (24 * 60 * 60 * 1000)));

  return {
    effectiveStatus: 'trialing',
    hasAccess: true,
    isBypassedByRole: false,
    trialDaysRemaining,
    trialEndsAt: new Date(endsAtMs).toISOString(),
    isSimulated: false,
    simulatedMode: 'real',
  };
}

class DefaultBillingGateway implements BillingGatewayAdapter {
  readonly provider: 'stripe' | 'mercadopago' | 'asaas' | 'sandbox';

  constructor() {
    const raw = (import.meta.env.VITE_BILLING_PROVIDER || 'sandbox').toLowerCase();
    if (raw === 'stripe' || raw === 'mercadopago' || raw === 'asaas') {
      this.provider = raw;
    } else {
      this.provider = 'sandbox';
    }
  }

  async createCheckoutSession(req: BillingCheckoutRequest): Promise<BillingCheckoutSession> {
    const configuredUrl = import.meta.env.VITE_CHECKOUT_URL as string | undefined;
    if (configuredUrl) {
      const url = new URL(configuredUrl);
      url.searchParams.set('prefilled_email', req.email);
      url.searchParams.set('client_reference_id', req.uid);
      return {
        provider: this.provider,
        checkoutUrl: url.toString(),
        message: 'Redirecionando para o checkout seguro...',
      };
    }

    try {
      const resp = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (resp.ok) {
        const data = (await resp.json()) as BillingCheckoutSession;
        return data;
      }
    } catch {
      // Fallback sandbox response
    }

    return {
      provider: this.provider,
      checkoutUrl: null,
      message:
        'Gateway de pagamento pronto para conexão (Stripe, Mercado Pago ou Asaas). Configure BILLING_PROVIDER e BILLING_CHECKOUT_URL no .env ou use o simulador de testes abaixo.',
    };
  }
}

export const billingGateway: BillingGatewayAdapter = new DefaultBillingGateway();
