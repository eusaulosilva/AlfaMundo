import { X, type LucideIcon } from 'lucide-react';

export interface MobileDrawerItem {
  id: string;
  label: string;
  description?: string;
  icon: LucideIcon;
  badge?: string;
  active?: boolean;
  onSelect: () => void;
}

interface MobileMoreDrawerProps {
  open: boolean;
  title: string;
  items: MobileDrawerItem[];
  onClose: () => void;
}

export function MobileMoreDrawer({ open, title, items, onClose }: MobileMoreDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 backdrop-blur-xs lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-t-3xl border-t-2 border-slate-200 bg-white p-5 shadow-2xl"
        style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-200" />
        <div className="flex items-center justify-between gap-2 pb-3">
          <h3 className="font-display text-lg font-bold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200"
            aria-label="Fechar menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid max-h-[60dvh] grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  item.onSelect();
                  onClose();
                }}
                className={`flex min-h-[54px] items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left transition active:scale-[0.98] ${
                  item.active
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Icon
                    className={`h-5 w-5 shrink-0 ${
                      item.active ? 'text-amber-400' : 'text-indigo-600'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold">{item.label}</p>
                    {item.description && (
                      <p
                        className={`truncate text-[11px] font-semibold ${
                          item.active ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
                {item.badge && (
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      item.active ? 'bg-amber-400 text-slate-950' : 'bg-indigo-100 text-indigo-900'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
