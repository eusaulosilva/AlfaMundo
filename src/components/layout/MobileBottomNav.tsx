import {
  AudioLines,
  BookOpen,
  CalendarRange,
  ClipboardCheck,
  Compass,
  GraduationCap,
  LockOpen,
  MoreHorizontal,
  Timer,
} from "lucide-react";
import type { AppView, GradeYear, UserAreaMode } from "../../types/alfamundo";
import type { TeacherTabId } from "../TeacherDashboard";

export interface MobileBottomNavProps {
  isAdultPanelView: boolean;
  isTeacherAccount: boolean;
  areaMode: UserAreaMode;
  view: AppView;
  gradeYear?: GradeYear;
  teacherTab: TeacherTabId;
  unreadParentNotifCount: number;
  onOpenTeacherSection: (tab: TeacherTabId) => void;
  onSelectView: (view: AppView) => void;
  onOpenMore: () => void;
}

export function MobileBottomNav({
  isAdultPanelView,
  isTeacherAccount,
  areaMode,
  view,
  gradeYear = 1,
  teacherTab,
  unreadParentNotifCount,
  onOpenTeacherSection,
  onSelectView,
  onOpenMore,
}: MobileBottomNavProps) {
  const openTeacherSection = onOpenTeacherSection;
  const setView = onSelectView;
  const setMobileMoreOpen = (open: boolean) => {
    if (open) onOpenMore();
  };

  return (
      <nav
        className={`no-print safe-bottom-nav fixed inset-x-0 bottom-0 z-30 border-t px-2 pt-1.5 shadow-lg backdrop-blur-md lg:hidden ${
          isAdultPanelView
            ? 'border-slate-200 bg-white/95'
            : 'border-amber-200 bg-[#FFFBF2]/95'
        }`}
        aria-label="Navegação móvel"
      >
        {isTeacherAccount && areaMode === 'educador' ? (
          <div className="mx-auto grid max-w-2xl grid-cols-5 gap-1">
            {(
              [
                {
                  id: 'turma',
                  label: 'Turma',
                  icon: GraduationCap,
                  active: view === 'professor' && teacherTab === 'turma',
                  onClick: () => openTeacherSection('turma'),
                },
                {
                  id: 'planejamento',
                  label: 'Planos',
                  icon: CalendarRange,
                  active: view === 'professor' && teacherTab === 'planejamento',
                  onClick: () => openTeacherSection('planejamento'),
                },
                {
                  id: 'bimestres',
                  label: 'Bimestres',
                  icon: LockOpen,
                  active: view === 'professor' && teacherTab === 'bimestres',
                  onClick: () => openTeacherSection('bimestres'),
                },
                {
                  id: 'sondagem',
                  label: 'Sondagem',
                  icon: ClipboardCheck,
                  active: view === 'professor' && teacherTab === 'sondagem',
                  onClick: () => openTeacherSection('sondagem'),
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className={`flex min-h-[52px] flex-col items-center justify-center rounded-2xl px-1 py-1.5 text-[11px] font-extrabold transition active:scale-95 ${
                    item.active
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="mb-0.5 h-5 w-5" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setMobileMoreOpen(true)}
              className="flex min-h-[52px] flex-col items-center justify-center rounded-2xl px-1 py-1.5 text-[11px] font-extrabold text-slate-600 transition hover:bg-slate-100 active:scale-95"
            >
              <MoreHorizontal className="mb-0.5 h-5 w-5" />
              <span className="truncate">Mais</span>
            </button>
          </div>
        ) : (
          <div className="mx-auto grid max-w-2xl grid-cols-5 gap-1">
            {(
              [
                {
                  id: 'mapa',
                  label: 'Trilha',
                  icon: Compass,
                  active: view === 'mapa' || view === 'missao',
                  onClick: () => setView('mapa'),
                },
                {
                  id: 'fonico',
                  label: gradeYear === 1 ? 'Sons' : 'Ortogr.',
                  icon: AudioLines,
                  active: view === 'fonico',
                  onClick: () => setView('fonico'),
                },
                {
                  id: 'caderno',
                  label: 'Caderno',
                  icon: BookOpen,
                  active: view === 'caderno',
                  onClick: () => setView('caderno'),
                },
                {
                  id: 'fluencia',
                  label: gradeYear === 1 ? '60 PPM' : 'Fluência',
                  icon: Timer,
                  active: view === 'fluencia',
                  onClick: () => setView('fluencia'),
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className={`flex min-h-[52px] flex-col items-center justify-center rounded-2xl px-1 py-1.5 text-[11px] font-extrabold transition active:scale-95 ${
                    item.active
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-amber-100/60'
                  }`}
                >
                  <Icon className="mb-0.5 h-5 w-5" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setMobileMoreOpen(true)}
              className={`relative flex min-h-[52px] flex-col items-center justify-center rounded-2xl px-1 py-1.5 text-[11px] font-extrabold transition active:scale-95 ${
                view === 'familia' || view === 'diagnostico' || view === 'mercadinho'
                  ? 'bg-slate-800 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-amber-100/60'
              }`}
            >
              {unreadParentNotifCount > 0 && (
                <span className="absolute right-2 top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-black text-white">
                  {unreadParentNotifCount > 9 ? '9+' : unreadParentNotifCount}
                </span>
              )}
              <MoreHorizontal className="mb-0.5 h-5 w-5" />
              <span className="truncate">{view === 'familia' ? 'Mais' : 'Pais/Mais'}</span>
            </button>
          </div>
        )}
      </nav>
  );
}
