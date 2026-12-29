import {
  Accessibility,
  Compass,
  Contrast,
  Eye,
  HelpCircle,
  Sparkles,
  Type,
  Volume2,
} from 'lucide-react';
import type { FontScale, InclusiveSettings } from '../types/alfamundo';

interface AccessibilityBarProps {
  settings: InclusiveSettings;
  onUpdate: (patch: Partial<InclusiveSettings>) => Promise<void> | void;
  onOpenPassport?: () => void;
  onOpenRecomposition?: () => void;
  activeRecompositionCount?: number;
}

const FONT_SCALES: FontScale[] = ['normal', 'large', 'xlarge'];

/**
 * Barra persistente de Inclusão & Acessibilidade disponível em todos os anos (1º ao 5º).
 * Controles: tamanho das letras (A- / A / A+), alto contraste, redução de estímulos visuais,
 * modo adaptado (dicas e alternativas acessíveis), leitura em voz alta e fala pausada.
 */
export function AccessibilityBar({
  settings,
  onUpdate,
  onOpenPassport,
  onOpenRecomposition,
  activeRecompositionCount = 0,
}: AccessibilityBarProps) {
  const currentScale: FontScale = settings.fontScale || 'normal';
  const currentScaleIdx = FONT_SCALES.indexOf(currentScale);

  const stepFontScale = (delta: -1 | 1) => {
    const nextIdx = Math.max(0, Math.min(FONT_SCALES.length - 1, currentScaleIdx + delta));
    void onUpdate({ fontScale: FONT_SCALES[nextIdx] });
  };

  return (
    <aside
      aria-label="Controles de Acessibilidade e Inclusão"
      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-indigo-100 bg-white/95 px-3 py-2.5 text-xs font-extrabold text-slate-700 shadow-2xs"
    >
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-50 px-2.5 py-1 text-indigo-800">
          <Accessibility className="h-4 w-4 shrink-0" />
          Acessibilidade
        </span>

        {/* Tamanho das letras */}
        <div
          role="group"
          aria-label="Tamanho das letras"
          className="inline-flex min-h-[48px] items-center rounded-xl border border-slate-200 bg-slate-50"
        >
          <button
            type="button"
            disabled={currentScaleIdx === 0}
            onClick={() => stepFontScale(-1)}
            aria-label="Diminuir tamanho das letras"
            className="min-h-[48px] min-w-[44px] rounded-l-xl px-3 py-1 hover:bg-slate-200 disabled:opacity-40"
          >
            A-
          </button>
          <span className="inline-flex min-h-[48px] items-center gap-1 border-x border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-700">
            <Type className="h-3.5 w-3.5 shrink-0" />
            {currentScale === 'normal' ? 'Normal' : currentScale === 'large' ? 'Grande' : 'Extra'}
          </span>
          <button
            type="button"
            disabled={currentScaleIdx === FONT_SCALES.length - 1}
            onClick={() => stepFontScale(1)}
            aria-label="Aumentar tamanho das letras"
            className="min-h-[48px] min-w-[44px] rounded-r-xl px-3 py-1 hover:bg-slate-200 disabled:opacity-40"
          >
            A+
          </button>
        </div>

        {/* Alto contraste */}
        <button
          type="button"
          aria-pressed={Boolean(settings.highContrast)}
          onClick={() => void onUpdate({ highContrast: !settings.highContrast })}
          className={`am-btn-touch inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 transition ${
            settings.highContrast
              ? 'border-slate-900 bg-slate-900 text-white'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Contrast className="h-4 w-4 shrink-0" />
          Alto contraste
        </button>

        {/* Redução de estímulos visuais */}
        <button
          type="button"
          aria-pressed={Boolean(settings.reducedMotion)}
          onClick={() => void onUpdate({ reducedMotion: !settings.reducedMotion })}
          className={`am-btn-touch inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 transition ${
            settings.reducedMotion
              ? 'border-emerald-400 bg-emerald-100 text-emerald-950'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Eye className="h-4 w-4 shrink-0" />
          Reduzir estímulos
        </button>

        {/* Modo adaptado */}
        <button
          type="button"
          aria-pressed={Boolean(settings.adaptedMode)}
          onClick={() => void onUpdate({ adaptedMode: !settings.adaptedMode })}
          className={`am-btn-touch inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 transition ${
            settings.adaptedMode
              ? 'border-sky-400 bg-sky-100 text-sky-950'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
          }`}
        >
          <HelpCircle className="h-4 w-4 shrink-0" />
          Modo adaptado
        </button>

        {/* Leitura em voz alta automática */}
        <button
          type="button"
          aria-pressed={Boolean(settings.autoRead)}
          onClick={() => void onUpdate({ autoRead: !settings.autoRead })}
          className={`am-btn-touch inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 transition ${
            settings.autoRead
              ? 'border-violet-400 bg-violet-100 text-violet-950'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Volume2 className="h-4 w-4 shrink-0" />
          Voz automática
        </button>

        {/* Fala pausada */}
        <button
          type="button"
          aria-pressed={Boolean(settings.slowSpeech)}
          onClick={() => void onUpdate({ slowSpeech: !settings.slowSpeech })}
          className={`am-btn-touch inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 transition ${
            settings.slowSpeech
              ? 'border-amber-400 bg-amber-100 text-amber-950'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
          }`}
        >
          <span aria-hidden="true">🐢</span> Fala pausada
        </button>
      </div>

      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
        {onOpenRecomposition && (
          <button
            type="button"
            onClick={onOpenRecomposition}
            className="am-btn-touch inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-teal-300 bg-teal-50 px-3.5 py-2 text-xs font-extrabold text-teal-900 shadow-2xs transition hover:bg-teal-100 sm:flex-none"
          >
            <Compass className="h-4 w-4 shrink-0 text-teal-600" />
            Apoio &amp; Desafios
            {activeRecompositionCount > 0 && (
              <span className="rounded-full bg-teal-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                {activeRecompositionCount}
              </span>
            )}
          </button>
        )}

        {onOpenPassport && (
          <button
            type="button"
            onClick={onOpenPassport}
            className="am-btn-touch inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs hover:opacity-95 sm:flex-none"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            Passaporte Digital
          </button>
        )}
      </div>
    </aside>
  );
}
