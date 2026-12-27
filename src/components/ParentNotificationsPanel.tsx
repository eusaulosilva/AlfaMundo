import { useMemo, useState } from 'react';
import { Bell, BookOpenCheck, CheckCheck, ClipboardCheck, LockOpen, Mic } from 'lucide-react';
import type { TeacherReleaseSettingsDoc } from '../data/activityCatalog';
import { getEffectiveReleaseForTurma } from '../data/activityCatalog';
import type {
  DiagnosticSession,
  DiagnosticSurvey,
  FluencyRecord,
  SharedParentAttachment,
  SharedParentPlan,
} from '../types/alfamundo';

const SEEN_STORAGE_KEY = 'alfamundo_parent_notif_seen_v1';

export interface ParentNotificationItem {
  id: string;
  kind: 'plan' | 'attachment' | 'release' | 'fluency' | 'diagnostic';
  title: string;
  subtitle: string;
  timestamp: string;
}

export function getLastSeenNotificationTimestamp(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(SEEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function buildParentNotifications(params: {
  studentId: string;
  studentTurma: string;
  sharedPlans: SharedParentPlan[];
  sharedAttachments: SharedParentAttachment[];
  releaseDoc: TeacherReleaseSettingsDoc | null;
  fluencyRecords: FluencyRecord[];
  diagnosticSessions: DiagnosticSession[];
  surveys: DiagnosticSurvey[];
}): ParentNotificationItem[] {
  const items: ParentNotificationItem[] = [];

  params.sharedPlans.forEach((plan) => {
    items.push({
      id: `plan_${plan.id}`,
      kind: 'plan',
      title: `Novo planejamento ${plan.scope === 'semanal' ? 'semanal' : 'bimestral'}: ${plan.title}`,
      subtitle: `${plan.bimester}º Bimestre • ${plan.periodLabel}${
        plan.familyGuidance ? ' • Com orientações para casa' : ''
      }`,
      timestamp: plan.updatedAt,
    });
  });

  params.sharedAttachments.forEach((att) => {
    items.push({
      id: `att_${att.id}`,
      kind: 'attachment',
      title: `Novo material compartilhado: ${att.title}`,
      subtitle: `${att.bimester}º Bimestre • ${att.fileName}`,
      timestamp: att.updatedAt,
    });
  });

  if (params.releaseDoc) {
    const effective = getEffectiveReleaseForTurma(params.releaseDoc, params.studentTurma);
    const openCount = Object.values(effective.releasedActivities).filter(Boolean).length;
    if (openCount > 0) {
      items.push({
        id: `rel_${params.releaseDoc.updatedAt}`,
        kind: 'release',
        title: `Atividades liberadas pela professora (${openCount} abertas)`,
        subtitle: `Confira as missões e treinos disponíveis para a turma ${params.studentTurma}.`,
        timestamp: params.releaseDoc.updatedAt,
      });
    }
  }

  params.fluencyRecords
    .filter((r) => r.studentId === params.studentId && r.fluencyLevel !== 'pendente')
    .forEach((r) => {
      items.push({
        id: `flu_${r.id}`,
        kind: 'fluency',
        title: `Leitura em voz alta avaliada (${r.notebookTitle})`,
        subtitle: r.teacherFeedback || 'A professora registrou o retorno da gravação de leitura.',
        timestamp: r.updatedAt,
      });
    });

  params.diagnosticSessions
    .filter((s) => s.studentId === params.studentId && s.validationStatus === 'validado')
    .forEach((s) => {
      items.push({
        id: `diag_${s.id}`,
        kind: 'diagnostic',
        title: `Ditado Diagnóstico validado (${s.bimester}º Bimestre — ${s.semanticField})`,
        subtitle: s.teacherNotes || 'A professora validou a hipótese de escrita do estudante.',
        timestamp: s.updatedAt,
      });
    });

  params.surveys
    .filter((s) => s.studentId === params.studentId)
    .forEach((s) => {
      items.push({
        id: `surv_${s.id}`,
        kind: 'diagnostic',
        title: `Sondagem do ${s.bimester}º Bimestre atualizada`,
        subtitle: s.notes || `Campo semântico: ${s.semanticField}`,
        timestamp: s.updatedAt,
      });
    });

  items.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  return items.slice(0, 12);
}

export function countUnreadParentNotifications(items: ParentNotificationItem[]): number {
  const seen = getLastSeenNotificationTimestamp();
  if (!seen) return items.length;
  return items.filter((item) => item.timestamp > seen).length;
}

interface ParentNotificationsPanelProps {
  notifications: ParentNotificationItem[];
  onSeenChange?: () => void;
}

export function ParentNotificationsPanel({
  notifications,
  onSeenChange,
}: ParentNotificationsPanelProps) {
  const [seenAt, setSeenAt] = useState<string>(() => getLastSeenNotificationTimestamp());

  const unreadCount = useMemo(
    () => (seenAt ? notifications.filter((n) => n.timestamp > seenAt).length : notifications.length),
    [notifications, seenAt]
  );

  const handleMarkAllSeen = () => {
    const now = new Date().toISOString();
    setSeenAt(now);
    try {
      window.localStorage.setItem(SEEN_STORAGE_KEY, now);
    } catch {
      // ignore storage errors
    }
    onSeenChange?.();
  };

  if (notifications.length === 0) {
    return null;
  }

  return (
    <section className="rounded-3xl border-2 border-sky-200 bg-gradient-to-br from-sky-50/80 via-white to-indigo-50/60 p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-2xl bg-sky-600 text-white">
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-black text-white">
                {unreadCount}
              </span>
            )}
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Central de Avisos da Escola
            </h3>
            <p className="text-[11px] font-semibold text-slate-600">
              Atualizações de planejamentos compartilhados, bimestres liberados e avaliações.
            </p>
          </div>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllSeen}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-sky-200 bg-white px-3 py-1 text-[11px] font-extrabold text-sky-900 hover:bg-sky-50"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Marcar como lidos
          </button>
        )}
      </div>

      <div className="mt-3 space-y-2">
        {notifications.slice(0, 5).map((item) => {
          const isUnread = !seenAt || item.timestamp > seenAt;
          const Icon =
            item.kind === 'release'
              ? LockOpen
              : item.kind === 'fluency'
                ? Mic
                : item.kind === 'diagnostic'
                  ? ClipboardCheck
                  : BookOpenCheck;

          return (
            <div
              key={item.id}
              className={`flex items-start gap-2.5 rounded-2xl border p-3 ${
                isUnread
                  ? 'border-sky-300 bg-white shadow-2xs'
                  : 'border-slate-200/80 bg-white/60'
              }`}
            >
              <div
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                  isUnread ? 'bg-sky-100 text-sky-800' : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <p className="text-xs font-extrabold text-slate-900">{item.title}</p>
                  <span className="text-[10px] font-bold text-slate-500">
                    {new Date(item.timestamp).toLocaleDateString('pt-BR')}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] font-semibold text-slate-600">{item.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
