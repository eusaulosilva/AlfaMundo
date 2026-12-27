import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Hand, Lock, ShieldCheck } from 'lucide-react';

interface MathChallenge {
  question: string;
  answer: number;
}

function generateAdultChallenge(): MathChallenge {
  // Always beyond 1st-grade arithmetic (multiplications or two-digit additions)
  const useMultiplication = Math.random() < 0.55;
  if (useMultiplication) {
    const a = Math.floor(Math.random() * 5) + 4; // 4..8
    const b = Math.floor(Math.random() * 6) + 3; // 3..8
    return { question: `${a} × ${b} = ?`, answer: a * b };
  }
  const a = Math.floor(Math.random() * 16) + 14; // 14..29
  const b = Math.floor(Math.random() * 14) + 13; // 13..26
  return { question: `${a} + ${b} = ?`, answer: a + b };
}

interface ParentalGateModalProps {
  actionLabel: string;
  onUnlock: () => void;
  onCancel: () => void;
}

const HOLD_DURATION_MS = 2000;

export function ParentalGateModal({
  actionLabel,
  onUnlock,
  onCancel,
}: ParentalGateModalProps) {
  const [challenge, setChallenge] = useState<MathChallenge>(() => generateAdultChallenge());
  const [inputValue, setInputValue] = useState('');
  const [wrongMsg, setWrongMsg] = useState(false);

  // Hold-for-2-seconds state (pointer events with iOS/Android contextmenu protection)
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const holdStartRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const unlockedRef = useRef(false);

  const stopHold = () => {
    setIsHolding(false);
    holdStartRef.current = null;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (!unlockedRef.current) {
      setHoldProgress(0);
    }
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startHold = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (unlockedRef.current) return;
    setIsHolding(true);
    holdStartRef.current = performance.now();

    const tick = (now: number) => {
      if (holdStartRef.current === null || unlockedRef.current) return;
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(100, Math.round((elapsed / HOLD_DURATION_MS) * 100));
      setHoldProgress(pct);
      if (elapsed >= HOLD_DURATION_MS) {
        unlockedRef.current = true;
        stopHold();
        onUnlock();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const handleMathSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(inputValue.trim());
    if (Number.isFinite(numeric) && numeric === challenge.answer) {
      unlockedRef.current = true;
      onUnlock();
      return;
    }
    setWrongMsg(true);
    setInputValue('');
    setChallenge(generateAdultChallenge());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Área dos Responsáveis"
    >
      <div className="w-full max-w-md rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-2xl sm:p-6">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h3 className="mt-3 font-display text-xl font-bold text-slate-900">
            Área dos Responsáveis
          </h3>
          <p className="mt-1 text-xs font-semibold text-slate-600">
            Proteção infantil ativa antes de abrir: <strong>{actionLabel}</strong>. Escolha uma das
            duas formas rápidas abaixo para continuar.
          </p>
        </div>

        {/* Option 1: Quick Adult Math Challenge */}
        <form
          onSubmit={handleMathSubmit}
          className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4"
        >
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
            <Lock className="h-3.5 w-3.5 text-indigo-600" />
            Opção 1 — Resolva a conta rápida:
          </p>
          <div className="mt-2.5 flex items-center gap-2">
            <span className="rounded-xl bg-white px-3.5 py-2.5 font-display text-base font-bold text-slate-900 shadow-2xs">
              {challenge.question}
            </span>
            <input
              type="number"
              inputMode="numeric"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setWrongMsg(false);
              }}
              placeholder="Resposta"
              className="min-h-[44px] w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm font-extrabold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[44px] shrink-0 rounded-xl bg-slate-900 px-4 py-2 text-xs font-extrabold text-white hover:bg-slate-800"
            >
              Entrar
            </button>
          </div>
          {wrongMsg && (
            <p className="mt-2 text-[11px] font-bold text-rose-600">
              Resposta incorreta. Geramos uma nova conta para tentar novamente.
            </p>
          )}
        </form>

        {/* Option 2: Hold for 2 seconds with visual progress */}
        <div className="mt-3 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4">
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-950">
            <Hand className="h-3.5 w-3.5 text-indigo-600" />
            Opção 2 — Ou segure pressionado por 2 segundos:
          </p>
          <button
            type="button"
            onPointerDown={startHold}
            onPointerUp={stopHold}
            onPointerCancel={stopHold}
            onPointerLeave={stopHold}
            onContextMenu={(e) => e.preventDefault()}
            style={{
              userSelect: 'none',
              WebkitUserSelect: 'none',
              WebkitTouchCallout: 'none',
              touchAction: 'none',
            }}
            className="relative mt-2.5 flex min-h-[52px] w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-indigo-400 bg-white px-4 py-3 text-xs font-extrabold text-indigo-950 shadow-2xs active:scale-[0.99]"
          >
            <div
              className="pointer-events-none absolute inset-y-0 left-0 bg-indigo-500/25 transition-none"
              style={{ width: `${holdProgress}%` }}
            />
            <span className="relative z-10">
              {isHolding
                ? `Continue segurando... ${holdProgress}%`
                : 'Segurar por 2 segundos para liberar'}
            </span>
          </button>
        </div>

        {/* Prominent Return Button for Children */}
        <button
          type="button"
          onClick={onCancel}
          className="btn-playful mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 px-5 py-3 text-sm font-extrabold text-white hover:bg-amber-600"
        >
          <ArrowLeft className="h-5 w-5" />
          Voltar para as atividades
        </button>
      </div>
    </div>
  );
}
