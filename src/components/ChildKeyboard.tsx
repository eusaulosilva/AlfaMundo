import { useState } from 'react';
import { Delete, Eraser, Keyboard, Sparkles } from 'lucide-react';
import { playFriendlyClick } from '../lib/speech';

const VOWELS = ['A', 'E', 'I', 'O', 'U'] as const;
const CONSONANTS = [
  'B', 'C', 'D', 'F', 'G', 'H', 'J',
  'K', 'L', 'M', 'N', 'P', 'Q', 'R',
  'S', 'T', 'V', 'W', 'X', 'Y', 'Z',
] as const;
const ACCENTED_CHARS = ['Á', 'É', 'Í', 'Ó', 'Ú', 'Ã', 'Õ', 'Â', 'Ê', 'Ô', 'Ç'] as const;

interface ChildKeyboardProps {
  onChar: (char: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  allowSpace?: boolean;
  nativeKeyboardEnabled?: boolean;
  onToggleNativeKeyboard?: () => void;
}

/**
 * Teclado infantil em CAIXA ALTA (LETRA BASTÃO) com vogais destacadas, acentos opcionais
 * e bloqueio do corretor automático nativo do celular para preservar a escrita espontânea (EF01LP02/EF01LP10).
 */
export function ChildKeyboard({
  onChar,
  onBackspace,
  onClear,
  allowSpace = true,
  nativeKeyboardEnabled = false,
  onToggleNativeKeyboard,
}: ChildKeyboardProps) {
  const [showAccents, setShowAccents] = useState(false);

  const press = (ch: string) => {
    playFriendlyClick();
    onChar(ch);
  };

  return (
    <div
      className="select-none rounded-3xl border-2 border-indigo-200 bg-gradient-to-b from-indigo-50/70 to-slate-50 p-2.5 shadow-2xs sm:p-4"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-extrabold text-amber-950">
          <Sparkles className="h-3.5 w-3.5 text-amber-600" />
          Teclado Infantil • Sem corretor automático
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              playFriendlyClick();
              setShowAccents((prev) => !prev);
            }}
            className={`min-h-[34px] rounded-xl border px-2.5 py-1 text-[11px] font-extrabold transition ${
              showAccents
                ? 'border-violet-500 bg-violet-600 text-white'
                : 'border-violet-200 bg-white text-violet-900 hover:bg-violet-50'
            }`}
          >
            Á Ã Ç {showAccents ? '▲' : '▼'}
          </button>
          {onToggleNativeKeyboard && (
            <button
              type="button"
              onClick={onToggleNativeKeyboard}
              className={`inline-flex min-h-[34px] items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-extrabold transition ${
                nativeKeyboardEnabled
                  ? 'border-sky-500 bg-sky-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
              title="Alternar entre teclado infantil na tela e teclado físico/do aparelho"
            >
              <Keyboard className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {nativeKeyboardEnabled ? 'Teclado físico ativo' : 'Usar teclado físico'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Vogais destacadas em dourado/âmbar */}
      <div className="mb-2">
        <p className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
          Vogais
        </p>
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {VOWELS.map((letter) => (
            <button
              key={letter}
              type="button"
              onClick={() => press(letter)}
              className="flex min-h-[50px] items-center justify-center rounded-2xl border-2 border-amber-400 bg-gradient-to-b from-amber-100 to-amber-200 font-literacy-bastao text-xl font-black text-amber-950 shadow-xs transition hover:brightness-95 active:scale-95 sm:min-h-[54px] sm:text-2xl"
            >
              {letter}
            </button>
          ))}
        </div>
      </div>

      {/* Acentos e Ç (expansível para não poluir a tela inicial) */}
      {showAccents && (
        <div className="mb-2.5 rounded-2xl border border-violet-200 bg-violet-50/70 p-2">
          <p className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-violet-800">
            Letras com Acento e Ç
          </p>
          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-11">
            {ACCENTED_CHARS.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => press(ch)}
                className="flex min-h-[44px] items-center justify-center rounded-xl border-2 border-violet-300 bg-white font-literacy-bastao text-lg font-bold text-violet-950 shadow-2xs transition hover:bg-violet-100 active:scale-95"
              >
                {ch}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Consoantes em ordem alfabética */}
      <div>
        <p className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-indigo-800">
          Consoantes (Ordem Alfabética)
        </p>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {CONSONANTS.map((letter) => (
            <button
              key={letter}
              type="button"
              onClick={() => press(letter)}
              className="flex min-h-[46px] items-center justify-center rounded-xl border-2 border-indigo-200 bg-white font-literacy-bastao text-lg font-bold text-slate-900 shadow-2xs transition hover:border-indigo-400 hover:bg-indigo-50 active:scale-95 sm:min-h-[50px] sm:text-xl"
            >
              {letter}
            </button>
          ))}
        </div>
      </div>

      {/* Ações grandes: Espaço, Apagar Letra, Limpar Tudo */}
      <div className={`mt-2.5 grid gap-2 ${allowSpace ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {allowSpace && (
          <button
            type="button"
            onClick={() => press(' ')}
            className="min-h-[48px] rounded-2xl border-2 border-slate-300 bg-white px-3 py-2 text-xs font-extrabold text-slate-800 shadow-2xs hover:bg-slate-100 active:scale-95 sm:text-sm"
          >
            ⎵ ESPAÇO
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            playFriendlyClick();
            onBackspace();
          }}
          className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border-2 border-rose-300 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-900 shadow-2xs hover:bg-rose-100 active:scale-95 sm:text-sm"
        >
          <Delete className="h-4 w-4 shrink-0" />
          <span>APAGAR</span>
        </button>
        <button
          type="button"
          onClick={() => {
            playFriendlyClick();
            onClear();
          }}
          className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border-2 border-slate-300 bg-slate-100 px-3 py-2 text-xs font-extrabold text-slate-700 shadow-2xs hover:bg-slate-200 active:scale-95 sm:text-sm"
        >
          <Eraser className="h-4 w-4 shrink-0" />
          <span>LIMPAR</span>
        </button>
      </div>
    </div>
  );
}
