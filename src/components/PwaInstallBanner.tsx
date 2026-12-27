import { useEffect, useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_STORAGE_KEY = 'alfamundo_pwa_banner_dismissed_until';
const DISMISS_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.matchMedia?.('(display-mode: fullscreen)').matches ||
    Boolean(nav.standalone)
  );
}

function isIosOrIpadOs(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  const platform = window.navigator.platform || '';
  const maxTouch = window.navigator.maxTouchPoints || 0;
  return /iPad|iPhone|iPod/i.test(ua) || (platform === 'MacIntel' && maxTouch > 1);
}

function isDismissedRecently(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(DISMISS_STORAGE_KEY);
    if (!raw) return false;
    const until = Number(raw);
    return Number.isFinite(until) && until > Date.now();
  } catch {
    return false;
  }
}

interface PwaInstallBannerProps {
  /** Never show while a child is actively playing a mission, fluency test, or dictation */
  hiddenDuringActivity: boolean;
}

export function PwaInstallBanner({ hiddenDuringActivity }: PwaInstallBannerProps) {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState<boolean>(() => isStandaloneMode());
  const [dismissed, setDismissed] = useState<boolean>(() => isDismissedRecently());
  const [isIos] = useState<boolean>(() => isIosOrIpadOs());
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
      setShowIosGuide(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    setShowIosGuide(false);
    try {
      window.localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now() + DISMISS_DURATION_MS));
    } catch {
      // Ignore storage error
    }
  };

  const handleAndroidInstall = async () => {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstalled(true);
      }
    } finally {
      setInstallPrompt(null);
    }
  };

  // Strictly mobile/tablet (<1024px via Tailwind lg:hidden), never installed, never during active child activities
  if (installed || dismissed || hiddenDuringActivity) return null;
  if (!installPrompt && !isIos) return null;

  return (
    <>
      <div
        className="no-print fixed inset-x-3 z-30 lg:hidden"
        style={{ bottom: 'calc(4.65rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="mx-auto flex max-w-xl items-center justify-between gap-2.5 rounded-2xl border-2 border-amber-300 bg-white/95 px-3.5 py-2.5 shadow-lg backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <Smartphone className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-slate-900">
                Instale o app AlfaMundo
              </p>
              <p className="truncate text-[11px] font-semibold text-slate-600">
                Abre em tela cheia como aplicativo!
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {installPrompt ? (
              <button
                type="button"
                onClick={() => void handleAndroidInstall()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-white shadow-2xs hover:bg-amber-600"
              >
                <Download className="h-3.5 w-3.5" />
                Instalar aplicativo
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowIosGuide(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-white shadow-2xs hover:bg-amber-600"
              >
                <Share className="h-3.5 w-3.5" />
                Como instalar
              </button>
            )}
            <button
              type="button"
              onClick={handleDismiss}
              className="min-h-[38px] rounded-xl px-2 py-1.5 text-[11px] font-extrabold text-slate-500 hover:bg-slate-100"
            >
              Agora não
            </button>
          </div>
        </div>
      </div>

      {/* iOS / iPadOS Visual Install Guide Modal */}
      {showIosGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:items-center lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Como instalar o AlfaMundo no iPhone ou iPad"
        >
          <div className="w-full max-w-md rounded-3xl border-2 border-amber-300 bg-white p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Instalar no iPhone ou iPad 📱
                </h3>
                <p className="mt-0.5 text-xs font-semibold text-slate-600">
                  Siga estes 3 passinhos no Safari:
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Fechar instruções"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <ol className="mt-4 space-y-2.5 text-xs font-bold text-slate-800">
              <li className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-500 text-xs font-extrabold text-white">
                  1
                </span>
                <span>
                  Toque no botão <strong>Compartilhar</strong> (ícone de quadrado com seta para cima
                  na barra do Safari).
                </span>
              </li>
              <li className="flex items-center gap-3 rounded-2xl border border-sky-200 bg-sky-50/70 p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-extrabold text-white">
                  2
                </span>
                <span>
                  Role e toque em <strong>“Adicionar à Tela de Início”</strong>.
                </span>
              </li>
              <li className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-extrabold text-white">
                  3
                </span>
                <span>
                  Toque em <strong>“Adicionar”</strong> no canto superior direito. Pronto!
                </span>
              </li>
            </ol>

            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleDismiss}
                className="min-h-[42px] rounded-2xl px-3.5 py-2 text-xs font-extrabold text-slate-500 hover:bg-slate-100"
              >
                Não mostrar por 7 dias
              </button>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="min-h-[42px] rounded-2xl bg-amber-500 px-5 py-2 text-xs font-extrabold text-white hover:bg-amber-600"
              >
                Entendi!
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
