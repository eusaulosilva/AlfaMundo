export type EnrollmentErrorCode =
  | 'invalid_code'
  | 'paused_code'
  | 'inactive_class'
  | 'duplicate_enrollment'
  | 'unverified_email'
  | 'permission_denied'
  | 'network_error'
  | 'not_found'
  | 'sync_error'
  | 'rate_limited'
  | 'validation_error'
  | 'internal_error';

export class EnrollmentError extends Error {
  readonly code: EnrollmentErrorCode;
  readonly action: string;

  constructor(code: EnrollmentErrorCode, message: string, action = 'enrollment') {
    super(message);
    this.name = 'EnrollmentError';
    this.code = code;
    this.action = action;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * Remove recursivamente campos `undefined` antes da persistência no Firestore,
 * preservando tipos especiais (Date, Timestamp, FieldValue, GeoPoint, etc.).
 */
export function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (isPlainObject(value)) {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      if (val !== undefined) {
        clean[key] = stripUndefinedDeep(val);
      }
    }
    return clean as T;
  }
  return value;
}

/**
 * Remove potenciais PIIs (e-mails, tokens longos, UIDs) de mensagens técnicas de log.
 */
export function sanitizeLogMessage(raw: string): string {
  return raw
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[email-redacted]')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [redacted]')
    .replace(/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g, '[jwt-redacted]')
    .slice(0, 240);
}

/**
 * Classifica erros técnicos do Firebase/Firestore e erros de domínio de matrículas
 * em códigos objetivos e mensagens claras para o usuário final (sem expor detalhes internos).
 */
export function classifyEnrollmentError(
  err: unknown,
  fallback = 'Não foi possível concluir a operação de matrícula agora. Tente novamente.'
): { code: EnrollmentErrorCode; message: string } {
  if (err instanceof EnrollmentError) {
    return { code: err.code, message: err.message };
  }

  const raw = err instanceof Error ? err.message : typeof err === 'string' ? err : '';
  let parsedError = raw;
  if (raw.startsWith('{') && raw.includes('"error"')) {
    try {
      const parsed = JSON.parse(raw) as { error?: string };
      if (parsed.error) parsedError = parsed.error;
    } catch {
      // Keep raw
    }
  }

  const lower = parsedError.toLowerCase();

  if (lower.includes('permission-denied') || lower.includes('missing or insufficient permissions')) {
    return {
      code: 'permission_denied',
      message:
        'Sem permissão para concluir esta matrícula. Verifique se sua conta está autorizada e com o e-mail confirmado.',
    };
  }
  if (
    lower.includes('unavailable') ||
    lower.includes('network') ||
    lower.includes('failed to get document because the client is offline') ||
    lower.includes('offline')
  ) {
    return {
      code: 'network_error',
      message: 'Sem conexão com a internet no momento. Verifique sua rede e tente novamente.',
    };
  }
  if (lower.includes('not-found') || lower.includes('no document to update')) {
    return {
      code: 'not_found',
      message: 'O registro da turma ou da solicitação não foi encontrado. Atualize a página e tente novamente.',
    };
  }
  if (lower.includes('aborted') || lower.includes('failed-precondition') || lower.includes('already-exists')) {
    return {
      code: 'sync_error',
      message:
        'Os dados foram atualizados em outro dispositivo ao mesmo tempo. Atualize a página e tente novamente.',
    };
  }
  if (lower.includes('deadline-exceeded') || lower.includes('resource-exhausted')) {
    return {
      code: 'internal_error',
      message: 'O servidor demorou para responder. Aguarde alguns segundos e tente novamente.',
    };
  }

  if (parsedError && parsedError.length <= 180 && !parsedError.startsWith('{')) {
    return { code: 'validation_error', message: parsedError };
  }

  return { code: 'internal_error', message: fallback };
}

/**
 * Registra erro técnico sanitizado no console com identificação da ação e código,
 * sem expor e-mails, nomes de crianças, tokens ou credenciais.
 */
export function logEnrollmentError(action: string, err: unknown): void {
  const classified = classifyEnrollmentError(err);
  const rawMessage = err instanceof Error ? err.message : typeof err === 'string' ? err : 'unknown';
  console.error('[Turmas/Matrículas]', {
    action,
    code: classified.code,
    message: sanitizeLogMessage(rawMessage),
  });
}

// ============================================================================
// Proteção contra tentativas abusivas de descoberta de códigos de turma
// ============================================================================
const RATE_LIMIT_KEY = 'alfamundo_class_code_attempts_v1';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 5 * 60 * 1000; // 5 minutos

interface AttemptWindow {
  failures: number;
  lockedUntil: number;
}

function readAttemptWindow(): AttemptWindow {
  if (typeof window === 'undefined') return { failures: 0, lockedUntil: 0 };
  try {
    const raw = window.localStorage.getItem(RATE_LIMIT_KEY);
    if (!raw) return { failures: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw) as Partial<AttemptWindow>;
    return {
      failures: typeof parsed.failures === 'number' ? parsed.failures : 0,
      lockedUntil: typeof parsed.lockedUntil === 'number' ? parsed.lockedUntil : 0,
    };
  } catch {
    return { failures: 0, lockedUntil: 0 };
  }
}

function writeAttemptWindow(state: AttemptWindow): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage error
  }
}

export function assertClassCodeRateLimit(nowMs = Date.now()): void {
  const state = readAttemptWindow();
  if (state.lockedUntil > nowMs) {
    const remainingSec = Math.max(1, Math.ceil((state.lockedUntil - nowMs) / 1000));
    const remainingMin = Math.ceil(remainingSec / 60);
    throw new EnrollmentError(
      'rate_limited',
      `Muitas tentativas inválidas de código. Aguarde cerca de ${remainingMin} minuto(s) e confira o código com a professora.`,
      'redeemClassCode'
    );
  }
}

export function recordClassCodeFailure(nowMs = Date.now()): void {
  const state = readAttemptWindow();
  const nextFailures = state.lockedUntil > nowMs ? state.failures + 1 : state.failures + 1;
  if (nextFailures >= MAX_FAILED_ATTEMPTS) {
    writeAttemptWindow({
      failures: 0,
      lockedUntil: nowMs + LOCKOUT_WINDOW_MS,
    });
  } else {
    writeAttemptWindow({
      failures: nextFailures,
      lockedUntil: 0,
    });
  }
}

export function resetClassCodeRateLimit(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(RATE_LIMIT_KEY);
  } catch {
    // Ignore storage error
  }
}
