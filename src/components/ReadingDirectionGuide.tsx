import { ArrowDown, ArrowRight } from 'lucide-react';
import { formatLiteracyText, getLetterStyleClass, type LetterStyle } from '../lib/literacyFormat';

interface ReadingDirectionGuideProps {
  showVertical?: boolean;
  sampleSentence?: string;
  letterStyle?: LetterStyle;
}

/**
 * Apoio visual pedagógico BNCC:
 * - EF01LP01: direção da leitura (esquerda -> direita, cima -> baixo)
 * - EF01LP12: espaçamento claro entre palavras nas frases
 */
export function ReadingDirectionGuide({
  showVertical = false,
  sampleSentence,
  letterStyle = 'bastao',
}: ReadingDirectionGuideProps) {
  const words = sampleSentence
    ? sampleSentence
        .trim()
        .split(/\s+/)
        .filter(Boolean)
    : [];

  return (
    <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-sky-50 to-amber-50 px-3.5 py-2.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 font-extrabold text-emerald-900">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] text-white shadow-2xs">
            <span>👉 Comece aqui</span>
            <ArrowRight className="h-3.5 w-3.5 animate-guide-arrow" />
          </span>
          <span className="text-slate-700">Leia da esquerda para a direita</span>
          {showVertical && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] text-sky-900">
              <ArrowDown className="h-3 w-3" />
              de cima para baixo
            </span>
          )}
        </div>
        <span className="rounded-lg bg-white/85 px-2 py-0.5 text-[10px] font-extrabold text-slate-600">
          EF01LP01{words.length > 1 ? ' • EF01LP12' : ''}
        </span>
      </div>

      {words.length > 1 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-y-1.5 border-t border-emerald-200/70 pt-2">
          {words.map((word, idx) => (
            <span key={`${word}-${idx}`} className="inline-flex items-center">
              <span
                className={`rounded-xl border border-sky-200 bg-white px-2.5 py-1 text-base font-bold text-slate-900 shadow-2xs sm:text-lg ${getLetterStyleClass(letterStyle)}`}
              >
                {formatLiteracyText(word, letterStyle)}
              </span>
              {idx < words.length - 1 && (
                <span
                  aria-hidden="true"
                  className="mx-1.5 inline-flex h-2 w-2 rounded-full bg-amber-400"
                  title="Espaço entre palavras"
                />
              )}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
