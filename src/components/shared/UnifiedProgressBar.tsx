interface UnifiedProgressBarProps {
  value: number;
  max: number;
  label: string;
  trackClass?: string;
  fillClass?: string;
  minVisiblePercent?: number;
  showSummary?: boolean;
  summaryText?: string;
}

/**
 * Barra de progresso acessível e padronizada para toda a plataforma (1º ao 5º ano).
 */
export function UnifiedProgressBar({
  value,
  max,
  label,
  trackClass = 'bg-amber-100',
  fillClass = 'bg-gradient-to-r from-amber-400 to-orange-500',
  minVisiblePercent = 4,
  showSummary = false,
  summaryText,
}: UnifiedProgressBarProps) {
  const safeMax = Math.max(1, max);
  const clampedValue = Math.max(0, Math.min(safeMax, value));
  const rawPct = Math.round((clampedValue / safeMax) * 100);
  const visualPct = clampedValue === 0 ? 0 : Math.max(minVisiblePercent, rawPct);

  return (
    <div className="min-w-0 w-full space-y-1">
      {showSummary && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-slate-700">
          <span className="am-safe-text">{label}</span>
          <span className="shrink-0 text-slate-900">
            {summaryText ?? `${clampedValue}/${safeMax} (${rawPct}%)`}
          </span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={clampedValue}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        className={`am-progress-track ${trackClass}`}
      >
        <div
          className={`am-progress-fill ${fillClass}`}
          style={{ width: `${visualPct}%` }}
        />
      </div>
    </div>
  );
}
