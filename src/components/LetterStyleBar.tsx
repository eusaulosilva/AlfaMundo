import { ArrowRight, Type } from 'lucide-react';
import { LETTER_STYLE_META, type LetterStyle } from '../lib/literacyFormat';
import { playFriendlyClick } from '../lib/speech';

interface LetterStyleBarProps {
  letterStyle: LetterStyle;
  onChangeLetterStyle: (style: LetterStyle) => void;
  showReadingGuides?: boolean;
  onToggleReadingGuides?: () => void;
  compact?: boolean;
}

const STYLES: LetterStyle[] = ['bastao', 'imprensa', 'cursiva'];

export function LetterStyleBar({
  letterStyle,
  onChangeLetterStyle,
  showReadingGuides,
  onToggleReadingGuides,
  compact = false,
}: LetterStyleBarProps) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-amber-200/90 bg-white/95 shadow-2xs ${
        compact ? 'px-3 py-2' : 'px-3.5 py-2.5 sm:px-4'
      }`}
    >
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-900">
          <Type className="h-3.5 w-3.5 text-amber-600" />
          <span>Tipo de letra:</span>
        </span>
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-amber-50 p-1"
          role="group"
          aria-label="Escolher tipo de letra (BNCC EF01LP11)"
        >
          {STYLES.map((style) => {
            const meta = LETTER_STYLE_META[style];
            const active = letterStyle === style;
            return (
              <button
                key={style}
                type="button"
                title={meta.hint}
                onClick={() => {
                  playFriendlyClick();
                  onChangeLetterStyle(style);
                }}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-extrabold transition active:scale-95 ${
                  active
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                <span
                  className={
                    style === 'cursiva'
                      ? 'font-literacy-cursiva text-sm leading-none'
                      : style === 'bastao'
                        ? 'font-display tracking-wider'
                        : 'font-literacy-imprensa'
                  }
                >
                  {meta.shortSample}
                </span>
                <span className="hidden sm:inline">{meta.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {typeof showReadingGuides === 'boolean' && onToggleReadingGuides && (
        <button
          type="button"
          onClick={() => {
            playFriendlyClick();
            onToggleReadingGuides();
          }}
          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1 text-[11px] font-extrabold transition active:scale-95 ${
            showReadingGuides
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
          title="Mostra a direção da leitura (esquerda para direita, cima para baixo) e espaços entre palavras"
        >
          <ArrowRight className="h-3.5 w-3.5 text-emerald-600" />
          <span>{showReadingGuides ? 'Guia de Leitura: Ligado' : 'Guia de Leitura: Desligado'}</span>
        </button>
      )}
    </div>
  );
}
