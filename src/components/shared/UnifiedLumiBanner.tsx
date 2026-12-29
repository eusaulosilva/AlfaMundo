import { Sparkles, Volume2 } from 'lucide-react';
import { getLumiPersona } from '../../data/pedagogicalCatalog';
import type { GradeYear } from '../../types/alfamundo';
import { getUnifiedGradeTheme } from './gradeTheme';
import { UnifiedProgressBar } from './UnifiedProgressBar';

interface UnifiedLumiBannerProps {
  gradeYear: GradeYear;
  title: string;
  greetingText: string;
  completedCount: number;
  totalCount: number;
  fluencyFocus?: string;
  onSpeak: () => void;
}

/**
 * Cabeçalho/banner unificado da Mascote Lumi (2º ao 5º ano) com a mesma identidade visual
 * acolhedora do 1º ano (superfície clara, alto contraste, toque mínimo 48px e texto sem cortes).
 */
export function UnifiedLumiBanner({
  gradeYear,
  title,
  greetingText,
  completedCount,
  totalCount,
  fluencyFocus,
  onSpeak,
}: UnifiedLumiBannerProps) {
  const persona = getLumiPersona(gradeYear);
  const theme = getUnifiedGradeTheme(gradeYear);

  return (
    <section className={`am-card-hero p-4 sm:p-6 ${theme.heroSurfaceClass}`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3.5">
          <img
            src="/mascote-lumi.png"
            alt="Mascote Lumi do AlfaMundo"
            className="h-16 w-16 shrink-0 rounded-2xl border-2 border-amber-300 bg-white object-contain p-1 shadow-xs sm:h-20 sm:w-20"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`am-badge ${theme.badgeClass}`}>
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                Lumi • {persona.badgeLabel}
              </span>
              <span className={`am-badge ${theme.subBadgeClass}`}>{persona.ageRange}</span>
              <span className={`am-badge ${theme.subBadgeClass}`}>
                {completedCount}/{totalCount} missões
              </span>
            </div>

            <h2 className="am-heading-hero mt-2">{title}</h2>
            <p className="am-safe-text mt-1 text-sm font-bold text-slate-800">{greetingText}</p>
            <p className="am-safe-text mt-1 text-xs font-semibold text-slate-600">
              {persona.subtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSpeak}
          className={`btn-playful am-btn-touch inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold sm:w-auto ${theme.primaryBtnClass}`}
        >
          <Volume2 className="h-4 w-4 shrink-0" />
          Ouvir a Lumi
        </button>
      </div>

      <div className="mt-4">
        <UnifiedProgressBar
          value={completedCount}
          max={Math.max(1, totalCount)}
          label={`Progresso da Trilha do ${gradeYear}º Ano`}
          trackClass={theme.progressTrackClass}
          fillClass={theme.progressFillClass}
          showSummary
          summaryText={`${completedCount} de ${totalCount} missões`}
        />
      </div>

      {fluencyFocus && (
        <div className={`mt-3.5 rounded-2xl p-3 text-xs font-semibold sm:text-sm ${theme.fluencyBoxClass}`}>
          <span className="font-extrabold text-slate-900">
            Foco de fluência leitora ({gradeYear}º ano):{' '}
          </span>
          <span className="am-safe-text">{fluencyFocus}</span>
        </div>
      )}
    </section>
  );
}
