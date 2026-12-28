import { Users } from "lucide-react";
import { PHASE_LABELS } from "../../data/curriculum";
import {
  buildProductiveGroups,
  computeStudentDescriptorMastery,
  SAEB_DESCRIPTORS_1ANO,
  type DescriptorMastery,
} from "../../data/pedagogy";
import type { AttemptLog, DiagnosticSurvey, StudentProfile } from "../../types/alfamundo";
import type { SheetKind } from "../PrintableStudio";

const MASTERY_STYLE: Record<DescriptorMastery, { bg: string; label: string; dot: string }> = {
  consolidado: { bg: "bg-emerald-100 text-emerald-900 border-emerald-300", label: "Consolidado", dot: "🟢" },
  desenvolvimento: { bg: "bg-amber-100 text-amber-950 border-amber-300", label: "Em Desenv.", dot: "🟡" },
  atencao: { bg: "bg-rose-100 text-rose-900 border-rose-300", label: "Intervenção", dot: "🔴" },
  pendente: { bg: "bg-slate-100 text-slate-500 border-slate-200", label: "Pendente", dot: "⚪" },
};

export interface TeacherSaebTabProps {
  filteredRoster: StudentProfile[];
  attemptLogs: AttemptLog[];
  surveys: DiagnosticSurvey[];
  onSelectStudent: (studentId: string) => void;
  onOpenPrintables: (sheet: SheetKind) => void;
}

export function TeacherSaebTab({
  filteredRoster,
  attemptLogs,
  surveys,
  onSelectStudent,
  onOpenPrintables,
}: TeacherSaebTabProps) {
  const productiveGroups = buildProductiveGroups(filteredRoster, attemptLogs, surveys);

  return (
        <div className="space-y-6">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Mapa de Domínio por Descritor SAEB / CNCA (1º Ano)
                </h3>
                <p className="text-xs font-semibold text-slate-600">
                  Acompanhamento contínuo dos 11 descritores essenciais (`H01` a `H11`) para preparar
                  toda a turma ao ciclo de alfabetização.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px] font-extrabold">
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-900">🟢 Consolidado</span>
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-950">🟡 Em Desenv.</span>
                <span className="rounded-full bg-rose-100 px-2.5 py-1 text-rose-900">🔴 Intervenção</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">⚪ Pendente</span>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b-2 border-slate-200 bg-slate-50">
                    <th className="px-3 py-2.5 font-extrabold text-slate-800">Estudante</th>
                    {SAEB_DESCRIPTORS_1ANO.map((d) => (
                      <th
                        key={d.code}
                        title={`${d.code} (${d.bncc}): ${d.description}`}
                        className="px-2 py-2.5 text-center font-extrabold text-slate-700"
                      >
                        <span className="block">{d.code}</span>
                        <span className="block text-[9px] font-semibold text-slate-400">
                          {d.bimester}ºB
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRoster.map((st) => {
                    const mastery = computeStudentDescriptorMastery(st, attemptLogs, surveys);
                    return (
                      <tr key={st.id} className="hover:bg-amber-50/40">
                        <td className="px-3 py-2.5">
                          <button
                            type="button"
                            onClick={() => onSelectStudent(st.id)}
                            className="text-left font-extrabold text-slate-900 hover:text-amber-700"
                          >
                            {st.name}
                            <span className="block text-[10px] font-semibold text-slate-400">
                              {st.turma} • {PHASE_LABELS[st.phase]}
                            </span>
                          </button>
                        </td>
                        {SAEB_DESCRIPTORS_1ANO.map((d) => {
                          const status = mastery[d.code];
                          const style = MASTERY_STYLE[status];
                          return (
                            <td key={d.code} className="px-1.5 py-2 text-center">
                              <span
                                title={`${st.name} • ${d.code} (${d.shortTitle}): ${style.label}`}
                                className={`inline-flex items-center justify-center rounded-lg border px-2 py-1 text-[11px] font-extrabold ${style.bg}`}
                              >
                                {style.dot}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Productive Grouping Suggestions */}
          <section className="rounded-3xl border border-amber-200 bg-amber-50/50 p-5 shadow-xs">
            <h3 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900">
              <Users className="h-5 w-5 text-amber-600" />
              Reagrupamento Produtivo Sugerido (Sala de Aula)
            </h3>
            <p className="text-xs font-semibold text-slate-600">
              Agrupamento automático dos estudantes por proximidade de aprendizagem para oficinas
              dirigidas em sala.
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {productiveGroups.map((group) => (
                <div
                  key={group.id}
                  className="flex flex-col justify-between rounded-2xl border-2 border-white bg-white p-4 shadow-xs"
                >
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        group.tone === 'rose'
                          ? 'bg-rose-100 text-rose-800'
                          : group.tone === 'amber'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {group.focusDescriptors}
                    </span>
                    <h4 className="mt-2 font-display text-base font-bold text-slate-900">
                      {group.title}
                    </h4>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {group.students.length > 0 ? (
                        group.students.map((st) => (
                          <span
                            key={st.id}
                            className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800"
                          >
                            {st.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs italic text-slate-400">
                          Nenhum estudante neste grupo no momento.
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs font-semibold text-slate-600">
                    🎯 <strong>Oficina sugerida:</strong> {group.activityIdea}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Legend of all 11 Descriptors */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Guia Rápido dos Descritores SAEB / CNCA (1º Ano)
                </h3>
                <p className="text-xs font-semibold text-slate-600">
                  Cada descritor tem ficha imprimível A4 própria e um Simulado SAEB/CNCA completo com gabarito.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onOpenPrintables('simulado_saeb')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-indigo-700"
                >
                  🎯 Imprimir Simulado SAEB/CNCA (H01–H11)
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPrintables('letras')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border-2 border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-extrabold text-indigo-900 hover:bg-indigo-100"
                >
                  🔤 Ficha Letras (H01–H03)
                </button>
              </div>
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {SAEB_DESCRIPTORS_1ANO.map((d) => (
                <div key={d.code} className="flex flex-col justify-between rounded-2xl border border-slate-100 bg-slate-50 p-3 text-xs">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-slate-900">
                        {d.code} — {d.shortTitle}
                      </span>
                      <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-sky-800">
                        {d.bncc}
                      </span>
                    </div>
                    <p className="mt-1 font-semibold text-slate-600">{d.description}</p>
                    <p className="mt-1 text-[11px] font-bold text-emerald-800">
                      Sala de aula: {d.classroomActivity}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenPrintables(d.printableKey as SheetKind)}
                    className="mt-2.5 self-start rounded-lg border border-sky-200 bg-white px-2.5 py-1 text-[11px] font-extrabold text-sky-900 hover:bg-sky-50"
                  >
                    🖨️ Imprimir ficha ({d.code})
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
  );
}
