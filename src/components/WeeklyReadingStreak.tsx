import { useMemo } from 'react';
import { CalendarHeart, Sparkles, Star, Trophy } from 'lucide-react';
import type {
  AttemptLog,
  DiagnosticSession,
  FluencyTimedTest,
  ReadingEntry,
} from '../types/alfamundo';

interface WeeklyReadingStreakProps {
  studentId: string;
  studentName: string;
  readingEntries: ReadingEntry[];
  attemptLogs: AttemptLog[];
  timedTests: FluencyTimedTest[];
  diagnosticSessions: DiagnosticSession[];
  compact?: boolean;
}

const WEEKDAY_LABELS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'] as const;

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getMondayOfCurrentWeek(): Date {
  const now = new Date();
  const day = now.getDay(); // 0=Sun..6=Sat
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

/**
 * Rotina Lúdica Semanal (sem punição): celebra cada dia de prática de leitura/atividades
 * do aluno na semana atual (Seg → Dom) com medalhas encorajadoras.
 */
export function WeeklyReadingStreak({
  studentId,
  studentName,
  readingEntries,
  attemptLogs,
  timedTests,
  diagnosticSessions,
  compact = false,
}: WeeklyReadingStreakProps) {
  const { days, activeCount, todayKey } = useMemo(() => {
    const activeDates = new Set<string>();

    readingEntries
      .filter((e) => e.studentId === studentId && e.completedCount > 0)
      .forEach((e) => activeDates.add(e.dateKey));

    attemptLogs
      .filter((l) => l.studentId === studentId)
      .forEach((l) => {
        if (l.createdAt && l.createdAt.length >= 10) {
          activeDates.add(l.createdAt.slice(0, 10));
        }
      });

    timedTests
      .filter((t) => t.studentId === studentId)
      .forEach((t) => {
        if (t.createdAt && t.createdAt.length >= 10) {
          activeDates.add(t.createdAt.slice(0, 10));
        }
      });

    diagnosticSessions
      .filter((s) => s.studentId === studentId)
      .forEach((s) => {
        if (s.createdAt && s.createdAt.length >= 10) {
          activeDates.add(s.createdAt.slice(0, 10));
        }
      });

    const monday = getMondayOfCurrentWeek();
    const today = toLocalDateKey(new Date());
    const list = WEEKDAY_LABELS.map((label, idx) => {
      const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + idx);
      const key = toLocalDateKey(d);
      return {
        label,
        dateKey: key,
        dayNum: d.getDate(),
        active: activeDates.has(key),
        isToday: key === today,
      };
    });

    return {
      days: list,
      activeCount: list.filter((d) => d.active).length,
      todayKey: today,
    };
  }, [studentId, readingEntries, attemptLogs, timedTests, diagnosticSessions]);

  const milestone =
    activeCount >= 5
      ? {
          emoji: '🏆',
          title: 'Super Leitor da Semana!',
          hint: `${studentName} já praticou ${activeCount} dias nesta semana. Parabéns!`,
          badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
        }
      : activeCount >= 3
        ? {
            emoji: '🌟',
            title: 'Explorador Dedicado!',
            hint: `Faltam só ${5 - activeCount} dia(s) para conquistar o troféu semanal!`,
            badgeClass: 'bg-amber-100 text-amber-950 border-amber-300',
          }
        : {
            emoji: '🌱',
            title: 'Sementinha da Leitura',
            hint: 'Cada dia com 5 minutinhos de leitura acende uma estrelinha aqui!',
            badgeClass: 'bg-sky-100 text-sky-900 border-sky-200',
          };

  return (
    <section
      aria-label={`Rotina semanal de leitura de ${studentName}`}
      data-today={todayKey}
      className={`rounded-[1.75rem] border-2 border-amber-200 bg-gradient-to-br from-amber-50/90 via-white to-sky-50/70 shadow-2xs ${
        compact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-400 text-white shadow-2xs">
            <CalendarHeart className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900 sm:text-base">
              Rotina Lúdica da Semana
            </h3>
            <p className="text-[11px] font-bold text-slate-600">{milestone.hint}</p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-extrabold ${milestone.badgeClass}`}
        >
          {activeCount >= 5 ? <Trophy className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
          <span>
            {milestone.emoji} {milestone.title} ({activeCount}/7)
          </span>
        </span>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1.5 sm:gap-2">
        {days.map((d) => (
          <div
            key={d.dateKey}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 px-1 py-2 text-center transition ${
              d.active
                ? 'border-amber-400 bg-gradient-to-b from-amber-100 to-amber-200/80 text-amber-950 shadow-2xs'
                : d.isToday
                  ? 'border-sky-400 bg-sky-50 text-sky-900'
                  : 'border-dashed border-slate-200 bg-white/80 text-slate-400'
            }`}
          >
            <span className="text-[10px] font-extrabold uppercase">{d.label}</span>
            <div className="mt-1 flex h-7 w-7 items-center justify-center rounded-full">
              {d.active ? (
                <Star className="h-5 w-5 fill-amber-500 text-amber-600" />
              ) : (
                <span className="text-xs font-extrabold">{d.dayNum}</span>
              )}
            </div>
            {d.isToday && (
              <span className="mt-0.5 text-[9px] font-black uppercase text-sky-700">Hoje</span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
