import { createPortal } from "react-dom";
import { Printer, X } from "lucide-react";
import type { BnccSkill, PedagogicalPlan } from "../../types/alfamundo";
import { formatDateBr, SCOPE_META, STATUS_META } from "./planMeta";

export interface PlanPrintModalProps {
  plan: PedagogicalPlan;
  skillByCode: Record<string, BnccSkill>;
  onClose: () => void;
}

export function PlanPrintModal({ plan: printingPlan, skillByCode, onClose }: PlanPrintModalProps) {
  const setPrintingPlan = (_v: null) => onClose();
  void setPrintingPlan;

  return createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Imprimir Planejamento — ${printingPlan.title}`}
            className="print-modal-sheet fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 p-3 backdrop-blur-xs print:static print:inset-auto print:bg-white print:p-0 sm:p-6"
          >
            <div className="mx-auto max-w-4xl rounded-3xl bg-white shadow-2xl print:max-w-none print:rounded-none print:shadow-none">
              <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-t-3xl border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-6">
                <div className="flex items-center gap-2">
                  <img
                    src="/icon-192.png?v=3"
                    alt="Logo AlfaMundo — Coruja Lumi"
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                  <span className="text-sm font-extrabold text-slate-900">
                    Planejamento Pedagógico BNCC (PDF / A4)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-indigo-700"
                  >
                    <Printer className="h-4 w-4" />
                    Imprimir / Salvar em PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintingPlan(null)}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" />
                    Fechar
                  </button>
                </div>
              </div>

              <article className="space-y-5 p-5 text-slate-900 sm:p-8 print:p-4">
                <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-indigo-200 pb-4">
                  <div className="flex items-center gap-3.5">
                    <img
                      src="/logo-alfamundo.png?v=3"
                      alt="Logo Oficial AlfaMundo — Coruja Lumi"
                      className="h-20 w-20 shrink-0 rounded-2xl object-cover shadow-xs ring-2 ring-lime-300"
                    />
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
                        AlfaMundo • Planejamento {SCOPE_META[printingPlan.scope].label} • 1º Ano BNCC
                      </p>
                      <h1 className="mt-1 font-display text-2xl font-bold text-slate-950">
                        {printingPlan.title}
                      </h1>
                      <p className="mt-1 text-xs font-semibold text-slate-600">
                        {printingPlan.bimester > 0 ? `${printingPlan.bimester}º Bimestre • ` : ''}
                        {printingPlan.periodLabel}
                        {printingPlan.startDate && printingPlan.endDate
                          ? ` (${formatDateBr(printingPlan.startDate)} a ${formatDateBr(printingPlan.endDate)})`
                          : ''}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-right text-[11px] font-extrabold text-slate-700">
                    <p>Status: {STATUS_META[printingPlan.status].label}</p>
                    <p>Emitido em {new Date().toLocaleDateString('pt-BR')}</p>
                  </div>
                </header>

                {printingPlan.bnccCodes.length > 0 && (
                  <section className="space-y-2">
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Habilidades BNCC (1º Ano — Língua Portuguesa)
                    </h2>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {printingPlan.bnccCodes.map((code) => {
                        const skill = skillByCode[code];
                        return (
                          <div
                            key={code}
                            className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-2.5 text-xs"
                          >
                            <span className="font-mono text-[11px] font-black text-indigo-900">
                              {code}
                            </span>
                            {skill && (
                              <>
                                <span className="ml-2 font-bold text-slate-800">
                                  {skill.knowledgeObject}
                                </span>
                                <p className="mt-1 text-[11px] text-slate-600">
                                  {skill.description}
                                </p>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {printingPlan.objectives && (
                  <section className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-xs">
                    <h2 className="text-[11px] font-extrabold uppercase tracking-wide text-indigo-800">
                      Objetivos de Aprendizagem
                    </h2>
                    <p className="mt-1.5 whitespace-pre-line font-semibold leading-relaxed text-slate-800">
                      {printingPlan.objectives}
                    </p>
                  </section>
                )}

                {printingPlan.activities && (
                  <section className="rounded-2xl border border-slate-200 bg-white p-4 text-xs">
                    <h2 className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-800">
                      Conteúdos & Atividades Previstas
                    </h2>
                    <p className="mt-1.5 whitespace-pre-line font-semibold leading-relaxed text-slate-800">
                      {printingPlan.activities}
                    </p>
                  </section>
                )}

                {printingPlan.familyGuidance && printingPlan.scope !== 'anual' && (
                  <section className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs">
                    <h2 className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-900">
                      Orientações para a Família
                    </h2>
                    <p className="mt-1.5 whitespace-pre-line font-semibold leading-relaxed text-emerald-950">
                      {printingPlan.familyGuidance}
                    </p>
                  </section>
                )}

                {(printingPlan.resourcesNotes || printingPlan.notes) && (
                  <section className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 text-xs">
                    {printingPlan.resourcesNotes && (
                      <p className="font-semibold text-slate-700">
                        <strong className="text-slate-900">Recursos & Materiais:</strong>{' '}
                        {printingPlan.resourcesNotes}
                      </p>
                    )}
                    {printingPlan.notes && (
                      <p className="font-semibold text-slate-700">
                        <strong className="text-slate-900">Observações Pedagógicas:</strong>{' '}
                        {printingPlan.notes}
                      </p>
                    )}
                  </section>
                )}

                <footer className="mt-6 flex items-center justify-between gap-3 border-t border-slate-200 pt-3 text-[10px] font-bold text-slate-500">
                  <div className="flex items-center gap-2">
                    <img
                      src="/icon-192.png?v=3"
                      alt="Logo AlfaMundo — Coruja Lumi"
                      className="h-6 w-6 rounded-md object-cover"
                    />
                    <span>ALFAMUNDO • MASCOTE LUMI • PLANEJAMENTO PEDAGÓGICO 1º ANO BNCC</span>
                  </div>
                  <span>alfamundo.cloud.run</span>
                </footer>
              </article>
            </div>
          </div>,
          document.body
        );
}
