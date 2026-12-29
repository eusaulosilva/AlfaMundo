interface ConfettiBurstProps {
  active: boolean;
  calmMode?: boolean;
}

const PIECES = [
  { left: '6%', delay: '0ms', color: 'bg-amber-400', shape: 'rounded-full', symbol: '⭐' },
  { left: '14%', delay: '90ms', color: 'bg-emerald-400', shape: 'rounded-sm', symbol: '' },
  { left: '22%', delay: '40ms', color: 'bg-sky-400', shape: 'rounded-full', symbol: '✨' },
  { left: '31%', delay: '140ms', color: 'bg-rose-400', shape: 'rounded-sm', symbol: '' },
  { left: '40%', delay: '60ms', color: 'bg-violet-400', shape: 'rounded-full', symbol: '🌟' },
  { left: '49%', delay: '110ms', color: 'bg-amber-500', shape: 'rounded-sm', symbol: '' },
  { left: '58%', delay: '30ms', color: 'bg-teal-400', shape: 'rounded-full', symbol: '⭐' },
  { left: '67%', delay: '160ms', color: 'bg-pink-400', shape: 'rounded-sm', symbol: '' },
  { left: '76%', delay: '70ms', color: 'bg-sky-500', shape: 'rounded-full', symbol: '🎉' },
  { left: '84%', delay: '120ms', color: 'bg-emerald-500', shape: 'rounded-sm', symbol: '' },
  { left: '92%', delay: '50ms', color: 'bg-amber-400', shape: 'rounded-full', symbol: '✨' },
];

export function ConfettiBurst({ active, calmMode = false }: ConfettiBurstProps) {
  const globalReducedMotion =
    typeof document !== 'undefined' &&
    document.documentElement.dataset.reducedMotion === 'true';
  if (!active || calmMode || globalReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-12 z-50 h-72 overflow-hidden"
    >
      {PIECES.map((piece, idx) => (
        <span
          key={idx}
          style={{ left: piece.left, animationDelay: piece.delay }}
          className={`animate-confetti-piece absolute top-0 ${
            piece.symbol
              ? 'text-xl sm:text-2xl'
              : `h-3 w-3 ${piece.color} ${piece.shape} shadow-xs`
          }`}
        >
          {piece.symbol}
        </span>
      ))}
    </div>
  );
}
