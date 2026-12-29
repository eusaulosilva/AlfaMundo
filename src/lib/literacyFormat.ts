export type LetterStyle = 'bastao' | 'imprensa' | 'cursiva';

const LETTER_STYLE_STORAGE_KEY = 'alfamundo_letter_style_ef01lp11';
const READING_GUIDE_STORAGE_KEY = 'alfamundo_reading_guides_ef01lp01';

export const LETTER_STYLE_META: Record<
  LetterStyle,
  { label: string; shortSample: string; hint: string }
> = {
  bastao: {
    label: 'Bastão',
    shortSample: 'ABC',
    hint: 'Letra imprensa maiúscula (padrão inicial BNCC)',
  },
  imprensa: {
    label: 'Imprensa',
    shortSample: 'abc',
    hint: 'Letra imprensa minúscula (transição EF01LP11)',
  },
  cursiva: {
    label: 'Cursiva',
    shortSample: 'abc',
    hint: 'Letra cursiva escolar (progressão EF01LP11)',
  },
};

export function getStoredLetterStyle(): LetterStyle {
  if (typeof window === 'undefined') return 'bastao';
  try {
    const raw = window.localStorage.getItem(LETTER_STYLE_STORAGE_KEY);
    if (raw === 'bastao' || raw === 'imprensa' || raw === 'cursiva') {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return 'bastao';
}

export function setStoredLetterStyle(style: LetterStyle): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LETTER_STYLE_STORAGE_KEY, style);
  } catch {
    // Ignore storage errors
  }
}

export function getStoredReadingGuides(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(READING_GUIDE_STORAGE_KEY);
    if (raw === 'false') return false;
  } catch {
    // Ignore storage errors
  }
  return true;
}

export function setStoredReadingGuides(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(READING_GUIDE_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}

export function getLetterStyleClass(style: LetterStyle): string {
  if (style === 'imprensa') return 'font-literacy-imprensa';
  if (style === 'cursiva') return 'font-literacy-cursiva';
  return 'font-literacy-bastao';
}

/**
 * Formats reading words, syllables, and sentences according to BNCC EF01LP11:
 * - 'bastao': LETRA IMPRENSA MAIÚSCULA (default for 1st-grade literacy)
 * - 'imprensa' / 'cursiva': converts ALL-CAPS curriculum words cleanly to lowercase
 *   while preserving natural sentence capitalization when mixed-case text is supplied.
 */
export function formatLiteracyText(text: string, style: LetterStyle): string {
  if (!text) return '';
  if (style === 'bastao') {
    return text.toLocaleUpperCase('pt-BR');
  }
  const hasLowercase = /[a-záéíóúâêôãõç]/.test(text);
  if (hasLowercase) {
    return text;
  }
  return text.toLocaleLowerCase('pt-BR');
}

/**
 * Converts raw technical or JSON Firestore errors into short, friendly Portuguese messages
 * so raw JSON never leaks or overflows mobile screens.
 */
export function formatFriendlyError(err: unknown, fallback: string): string {
  if (err && typeof err === 'object' && 'name' in err && (err as { name?: string }).name === 'EnrollmentError') {
    const msg = (err as { message?: string }).message;
    if (msg) return msg;
  }

  const raw = err instanceof Error ? err.message : typeof err === 'string' ? err : '';
  if (!raw) return fallback;

  if (raw.startsWith('{') && raw.includes('"error"')) {
    try {
      const parsed = JSON.parse(raw) as { error?: string; operationType?: string };
      if (parsed.error && /offline|unavailable|network/i.test(parsed.error)) {
        return 'Sem conexão no momento. Verifique sua internet e tente novamente.';
      }
      if (parsed.error && /not-found|no document to update/i.test(parsed.error)) {
        return 'O registro não foi encontrado. Atualize a página para sincronizar sua conta.';
      }
      if (parsed.error && /permission|insufficient/i.test(parsed.error)) {
        return 'Não foi possível salvar agora (verifique sua conexão ou atualize a página para sincronizar sua conta).';
      }
      if (parsed.error) {
        return fallback;
      }
    } catch {
      return fallback;
    }
  }

  if (/Missing or insufficient permissions/i.test(raw)) {
    return 'Não foi possível salvar agora. Atualize a página ou entre novamente com sua conta.';
  }

  if (raw.length > 180) {
    return fallback;
  }

  return raw;
}
