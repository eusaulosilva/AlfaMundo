import { useMemo, useState } from 'react';
import {
  CalendarDays,
  CalendarRange,
  Download,
  Eye,
  HeartHandshake,
  Paperclip,
  School,
  X,
} from 'lucide-react';
import {
  decodeBase64ChunksToBlob,
  formatFileSize,
  getPlanFileBadge,
  isPreviewablePlanMime,
} from '../lib/planAttachmentCodec';
import { formatFriendlyError } from '../lib/literacyFormat';
import type {
  BimesterNumber,
  BnccSkill,
  SharedParentAttachment,
  SharedParentPlan,
} from '../types/alfamundo';

interface ParentSchoolFollowupProps {
  studentName: string;
  studentTurma: string;
  isLinkedToTeacher: boolean;
  bnccSkills: BnccSkill[];
  sharedPlans: SharedParentPlan[];
  sharedAttachments: SharedParentAttachment[];
  onLoadSharedAttachmentChunks: (attachmentId: string, expectedChunks: number) => Promise<string[]>;
}

const STATUS_BADGE: Record<string, string> = {
  planejado: 'bg-slate-100 text-slate-700',
  em_andamento: 'bg-amber-100 text-amber-950',
  concluido: 'bg-emerald-100 text-emerald-950',
};

const STATUS_LABEL: Record<string, string> = {
  planejado: '🗓️ Planejado',
  em_andamento: '⏳ Em andamento',
  concluido: '✅ Concluído',
};

function formatDateBr(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '';
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

export function ParentSchoolFollowup({
  studentName,
  studentTurma,
  isLinkedToTeacher,
  bnccSkills,
  sharedPlans,
  sharedAttachments,
  onLoadSharedAttachmentChunks,
}: ParentSchoolFollowupProps) {
  const [scopeTab, setScopeTab] = useState<'todos' | 'semanal' | 'bimestral'>('todos');
  const [bimesterFilter, setBimesterFilter] = useState<'todos' | BimesterNumber>('todos');
  const [busyAttachmentId, setBusyAttachmentId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<{
    attachment: SharedParentAttachment;
    objectUrl: string;
    kind: 'pdf' | 'image';
  } | null>(null);

  const skillByCode = useMemo(
    () => Object.fromEntries(bnccSkills.map((s) => [s.code, s])),
    [bnccSkills]
  );

  const filteredPlans = useMemo(() => {
    return sharedPlans.filter((p) => {
      if (scopeTab !== 'todos' && p.scope !== scopeTab) return false;
      if (bimesterFilter !== 'todos' && p.bimester !== bimesterFilter) return false;
      return true;
    });
  }, [sharedPlans, scopeTab, bimesterFilter]);

  const filteredAttachments = useMemo(() => {
    return sharedAttachments.filter((a) => {
      if (scopeTab !== 'todos' && a.scope !== scopeTab) return false;
      if (bimesterFilter !== 'todos' && a.bimester !== bimesterFilter) return false;
      return true;
    });
  }, [sharedAttachments, scopeTab, bimesterFilter]);

  const closePreview = () => {
    if (previewData?.objectUrl) URL.revokeObjectURL(previewData.objectUrl);
    setPreviewData(null);
  };

  const handlePreviewAttachment = async (att: SharedParentAttachment) => {
    const kind = isPreviewablePlanMime(att.mimeType);
    if (!kind) return;
    setBusyAttachmentId(att.id);
    setErrorMsg(null);
    try {
      const chunks = await onLoadSharedAttachmentChunks(att.id, att.chunkCount);
      const blob = decodeBase64ChunksToBlob(chunks, att.mimeType);
      const objectUrl = URL.createObjectURL(blob);
      setPreviewData({ attachment: att, objectUrl, kind });
    } catch (err) {
      setErrorMsg(
        formatFriendlyError(
          err instanceof Error ? err.message : '',
          'Não foi possível abrir a pré-visualização deste arquivo agora.'
        )
      );
    } finally {
      setBusyAttachmentId(null);
    }
  };

  const handleDownloadAttachment = async (att: SharedParentAttachment) => {
    setBusyAttachmentId(att.id);
    setErrorMsg(null);
    try {
      const chunks = await onLoadSharedAttachmentChunks(att.id, att.chunkCount);
      const blob = decodeBase64ChunksToBlob(chunks, att.mimeType);
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = att.fileName || `${att.title}.bin`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 15_000);
    } catch (err) {
      setErrorMsg(
        formatFriendlyError(
          err instanceof Error ? err.message : '',
          'Não foi possível baixar o documento agora.'
        )
      );
    } finally {
      setBusyAttachmentId(null);
    }
  };

  return (
    <section className="space-y-5">
      <div className="rounded-3xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-5 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-extrabold text-indigo-800 shadow-2xs">
              <School className="h-3.5 w-3.5 text-indigo-600" />
              Acompanhamento Escolar • {studentTurma}
            </span>
            <h3 className="mt-2 font-display text-xl font-bold text-slate-900">
              Planejamento Compartilhado para a Família de {studentName}
            </h3>
            <p className="mt-1 text-xs font-semibold text-slate-600">
              Veja os temas da semana e do bimestre liberados pela professora, objetivos de leitura
              (BNCC 1º ao 5º ano) e dicas práticas de como apoiar em casa.
            </p>
          </div>
        </div>

        {/* Period Filters */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'todos', label: 'Todos os períodos' },
              { id: 'semanal', label: '📆 Semanal' },
              { id: 'bimestral', label: '🗓️ Bimestral' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setScopeTab(item.id)}
              className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                scopeTab === item.id
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-white text-slate-700 hover:bg-indigo-100'
              }`}
            >
              {item.label}
            </button>
          ))}

          <select
            value={bimesterFilter}
            onChange={(e) =>
              setBimesterFilter(
                e.target.value === 'todos' ? 'todos' : (Number(e.target.value) as BimesterNumber)
              )
            }
            aria-label="Filtrar acompanhamento por bimestre"
            className="min-h-[36px] rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800"
          >
            <option value="todos">Todos os bimestres</option>
            <option value={1}>1º Bimestre</option>
            <option value={2}>2º Bimestre</option>
            <option value={3}>3º Bimestre</option>
            <option value={4}>4º Bimestre</option>
          </select>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start justify-between gap-2 overflow-hidden rounded-2xl border-2 border-rose-300 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-900"
        >
          <span className="min-w-0 break-words">{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="shrink-0 rounded-lg px-2 py-0.5 hover:bg-rose-100"
          >
            Fechar
          </button>
        </div>
      )}

      {!isLinkedToTeacher ? (
        <div className="rounded-3xl border-2 border-dashed border-indigo-200 bg-white p-6 text-center">
          <p className="text-3xl">🏫</p>
          <p className="mt-2 font-display text-base font-bold text-slate-900">
            Aguardando vínculo com a turma da professora
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs font-semibold text-slate-600">
            Assim que a professora vincular seu e-mail verificado ao cadastro de{' '}
            <strong>{studentName}</strong>, os planejamentos semanais, bimestrais e materiais que ela
            compartilhar aparecerão automaticamente aqui!
          </p>
        </div>
      ) : filteredPlans.length === 0 && filteredAttachments.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-white p-6 text-center">
          <p className="text-3xl">📅</p>
          <p className="mt-2 font-display text-base font-bold text-slate-900">
            Nenhum planejamento compartilhado neste período
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs font-semibold text-slate-500">
            Quando a professora liberar um planejamento semanal ou bimestral para as famílias, ele
            ficará disponível aqui em modo somente leitura.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Shared Weekly & Bimester Plans (Read-Only, Zero Private Notes) */}
          {filteredPlans.map((plan) => {
            const dateRange =
              plan.startDate && plan.endDate
                ? `${formatDateBr(plan.startDate)} a ${formatDateBr(plan.endDate)}`
                : '';

            return (
              <article
                key={plan.id}
                className="rounded-3xl border border-indigo-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                    {plan.scope === 'semanal' ? (
                      <>
                        <CalendarDays className="h-3 w-3" /> Semanal
                      </>
                    ) : (
                      <>
                        <CalendarRange className="h-3 w-3" /> Bimestral
                      </>
                    )}
                  </span>
                  <span className="rounded-lg bg-slate-900 px-2 py-0.5 text-[10px] font-extrabold text-white">
                    {plan.bimester}º Bimestre
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                    {plan.periodLabel}
                    {dateRange ? ` • ${dateRange}` : ''}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      STATUS_BADGE[plan.status] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {STATUS_LABEL[plan.status] || plan.status}
                  </span>
                </div>

                <h4 className="mt-2 font-display text-lg font-bold text-slate-900">{plan.title}</h4>

                {plan.objectives && (
                  <div className="mt-3 rounded-2xl bg-slate-50 p-3.5 text-xs">
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-indigo-800">
                      O que estamos aprendendo (Objetivos)
                    </p>
                    <p className="mt-1 whitespace-pre-line font-semibold leading-relaxed text-slate-700">
                      {plan.objectives}
                    </p>
                  </div>
                )}

                {plan.familyGuidance && (
                  <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs">
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-emerald-900">
                      <HeartHandshake className="h-4 w-4 text-emerald-600" />
                      Orientações para a família apoiar em casa
                    </p>
                    <p className="mt-1 whitespace-pre-line font-semibold leading-relaxed text-emerald-950">
                      {plan.familyGuidance}
                    </p>
                  </div>
                )}

                {plan.bnccCodes.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {plan.bnccCodes.map((code) => {
                      const sk = skillByCode[code];
                      return (
                        <span
                          key={code}
                          title={sk ? `${sk.code}: ${sk.description}` : code}
                          className="rounded-lg border border-indigo-100 bg-indigo-50/70 px-2 py-0.5 text-[10px] font-extrabold text-indigo-900"
                        >
                          {code}
                          {sk ? ` • ${sk.knowledgeObject}` : ''}
                        </span>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}

          {/* Shared Planning Attachments (Read-Only) */}
          {filteredAttachments.length > 0 && (
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <h4 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
                <Paperclip className="h-4 w-4 text-indigo-600" />
                Materiais e Cronogramas Anexados pela Professora ({filteredAttachments.length})
              </h4>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {filteredAttachments.map((att) => {
                  const badge = getPlanFileBadge(att.mimeType);
                  const previewKind = isPreviewablePlanMime(att.mimeType);
                  const isBusy = busyAttachmentId === att.id;
                  return (
                    <div
                      key={att.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-extrabold ${badge.color}`}
                          >
                            {badge.emoji} {badge.label}
                          </span>
                          <span className="rounded-lg bg-slate-900 px-2 py-0.5 text-[10px] font-extrabold text-white">
                            {att.bimester}º Bim
                          </span>
                          <span className="text-[10px] font-bold text-slate-500">
                            {formatFileSize(att.sizeBytes)}
                          </span>
                        </div>
                        <p className="font-display text-sm font-bold text-slate-900">{att.title}</p>
                        <p className="truncate text-[11px] font-semibold text-slate-500">
                          {att.fileName}
                          {att.weekLabel ? ` • ${att.weekLabel}` : ''}
                        </p>
                        {att.familyGuidance && (
                          <p className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-950">
                            💡 {att.familyGuidance}
                          </p>
                        )}
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {previewKind && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handlePreviewAttachment(att)}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-indigo-700 disabled:opacity-60"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Visualizar
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDownloadAttachment(att)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Baixar
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Read-Only Preview Modal */}
      {previewData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-3 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
              <div className="min-w-0">
                <h5 className="truncate font-display text-base font-bold text-slate-900">
                  {previewData.attachment.title}
                </h5>
                <p className="truncate text-[11px] font-semibold text-slate-500">
                  {previewData.attachment.fileName}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={previewData.objectUrl}
                  download={previewData.attachment.fileName}
                  className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-extrabold text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  Baixar
                </a>
                <button
                  type="button"
                  onClick={closePreview}
                  className="rounded-xl border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-3">
              {previewData.kind === 'pdf' ? (
                <iframe
                  src={previewData.objectUrl}
                  title={previewData.attachment.title}
                  className="h-[72dvh] w-full rounded-2xl border border-slate-200 bg-white"
                />
              ) : (
                <img
                  src={previewData.objectUrl}
                  alt={previewData.attachment.title}
                  className="mx-auto max-h-[72dvh] rounded-2xl object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
