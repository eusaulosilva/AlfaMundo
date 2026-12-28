import { ChevronDown, ChevronUp, X } from "lucide-react";
import type { BimesterNumber, BnccSkill } from "../../types/alfamundo";

export interface BimesterCoverageRow {
  bimester: BimesterNumber;
  targetSkills: BnccSkill[];
  plannedCodes: Set<string>;
  completedCodes: Set<string>;
  coveredCount: number;
  completedCount: number;
  total: number;
  pct: number;
  completedPct: number;
}

export interface BnccCoveragePanelProps {
  bnccSkills: BnccSkill[];
  skillByCode: Record<string, BnccSkill>;
  bimesterCoverage: BimesterCoverageRow[];
  totalUniqueCoveredSkills: number;
  coverageOpen: boolean;
  expandedSkillCode: string | null;
  onToggleOpen: () => void;
  onToggleExpandedSkill: (code: string | null) => void;
  onSelectBnccFilter: (code: string) => void;
}

export function BnccCoveragePanel({
  bnccSkills,
  skillByCode,
  bimesterCoverage,
  totalUniqueCoveredSkills,
  coverageOpen,
  expandedSkillCode,
  onToggleOpen,
  onToggleExpandedSkill,
  onSelectBnccFilter,
}: BnccCoveragePanelProps) {
  const setCoverageOpen = (_fn: boolean | ((prev: boolean) => boolean)) => onToggleOpen();
  const setExpandedSkillCode = (val: string | null | ((prev: string | null) => string | null)) => {
    if (typeof val === "function") {
      onToggleExpandedSkill(val(expandedSkillCode));
    } else {
      onToggleExpandedSkill(val);
    }
  };
  const setBnccFilter = (code: string) => onSelectBnccFilter(code);
  void setCoverageOpen;

  return (
        <div className="mt-5 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold text-indigo-950 sm:text-sm">
                📊 Cobertura das Habilidades BNCC por Bimestre ({totalUniqueCoveredSkills}/
                {bnccSkills.length} mapeadas no ano)
              </p>
              <p className="text-[11px] font-semibold text-indigo-900/80">
                Toque em um código BNCC abaixo para filtrar os planos ou ver a descrição completa.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCoverageOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-[11px] font-extrabold text-indigo-900 shadow-2xs hover:bg-indigo-100"
            >
              {coverageOpen ? (
                <>
                  Recolher <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Expandir <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>

          {coverageOpen && (
            <div className="mt-3.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {bimesterCoverage.map((item) => (
                <div
                  key={item.bimester}
                  className="rounded-2xl border border-indigo-200/80 bg-white p-3.5 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-slate-900">
                      {item.bimester}º Bimestre
                    </span>
                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-extrabold text-indigo-900">
                      {item.coveredCount}/{item.total} ({item.pct}%)
                    </span>
                  </div>

                  {/* Dual progress bar: planned (indigo) + completed (emerald) */}
                  <div className="relative mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-indigo-300 transition-all duration-300"
                      style={{ width: `${item.pct}%` }}
                    />
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${item.completedPct}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[10px] font-bold text-slate-500">
                    ✅ {item.completedCount} concluídas • 🗓️ {item.coveredCount} planejadas
                  </p>

                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {item.targetSkills.map((sk) => {
                      const isDone = item.completedCodes.has(sk.code);
                      const isPlanned = item.plannedCodes.has(sk.code);
                      return (
                        <button
                          key={sk.code}
                          type="button"
                          onClick={() =>
                            setExpandedSkillCode((prev) => (prev === sk.code ? null : sk.code))
                          }
                          title={`${sk.code}: ${sk.description}`}
                          className={`rounded-md border px-1.5 py-0.5 text-[10px] font-extrabold transition ${
                            isDone
                              ? 'border-emerald-300 bg-emerald-100 text-emerald-950'
                              : isPlanned
                                ? 'border-indigo-300 bg-indigo-100 text-indigo-950'
                                : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-indigo-300'
                          }`}
                        >
                          {sk.code}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {expandedSkillCode && skillByCode[expandedSkillCode] && (
            <div className="mt-3 flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-indigo-300 bg-white p-3.5 text-xs">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-indigo-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
                    {skillByCode[expandedSkillCode].code}
                  </span>
                  <span className="font-extrabold text-slate-900">
                    {skillByCode[expandedSkillCode].knowledgeObject}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    • {skillByCode[expandedSkillCode].axis}
                  </span>
                </div>
                <p className="font-semibold leading-relaxed text-slate-700">
                  {skillByCode[expandedSkillCode].description}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setBnccFilter(expandedSkillCode)}
                  className="rounded-xl bg-indigo-50 px-3 py-1.5 text-[11px] font-extrabold text-indigo-900 hover:bg-indigo-100"
                >
                  Filtrar planos com {expandedSkillCode}
                </button>
                <button
                  type="button"
                  onClick={() => setExpandedSkillCode(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Fechar detalhe da habilidade"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
  );
}
