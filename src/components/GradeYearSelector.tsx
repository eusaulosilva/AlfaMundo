import { useState } from 'react';
import { CheckCircle2, GraduationCap, Lock, ShieldCheck } from 'lucide-react';
import {
  ALL_GRADE_YEARS,
  getGradeTrail,
  getLumiPersona,
} from '../data/pedagogicalCatalog';
import type { GradeYear } from '../types/alfamundo';

interface GradeYearSelectorProps {
  selectedGradeYear: GradeYear;
  /** Ano escolar em que o estudante possui matrícula aprovada (null para professor/admin) */
  enrolledGradeYear: GradeYear | null;
  isTeacherOrAdmin: boolean;
  studentTurma?: string;
  onSelectGradeYear: (year: GradeYear) => void;
}

/**
 * Seletor de Ano Escolar (1º ao 5º ano — Anos Iniciais).
 * - Professor/Admin: navega livremente entre os 5 anos.
 * - Aluno/Pais: destaca exclusivamente o ano com matrícula aprovada; os demais ficam bloqueados com cadeado.
 */
export function GradeYearSelector({
  selectedGradeYear,
  enrolledGradeYear,
  isTeacherOrAdmin,
  studentTurma,
  onSelectGradeYear,
}: GradeYearSelectorProps) {
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

  const handleClick = (year: GradeYear) => {
    const isLocked = !isTeacherOrAdmin && enrolledGradeYear !== year;
    if (isLocked) {
      setLockedNotice(
        `Acesso exclusivo ao ${enrolledGradeYear || 1}º ano${
          studentTurma ? ` (${studentTurma})` : ''
        }. Os demais anos permanecem bloqueados conforme sua matrícula escolar.`
      );
      return;
    }
    setLockedNotice(null);
    onSelectGradeYear(year);
  };

  return (
    <section
      aria-label="Seletor de Ano Escolar (1º ao 5º ano)"
      className="rounded-3xl border-2 border-indigo-100 bg-white/95 p-3.5 shadow-xs sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
            <GraduationCap className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-sm font-extrabold text-slate-900 sm:text-base">
              Anos Iniciais do Ensino Fundamental (1º ao 5º ano)
            </h2>
            <p className="text-[11px] font-semibold text-slate-500">
              {isTeacherOrAdmin
                ? 'Modo Educador: navegue livremente entre todos os anos para gerenciar trilhas e turmas.'
                : `Matrícula ativa no ${enrolledGradeYear || 1}º ano${
                    studentTurma ? ` • Turma ${studentTurma}` : ''
                  } — acesso exclusivo ao seu ano escolar.`}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
            isTeacherOrAdmin
              ? 'bg-indigo-100 text-indigo-800'
              : 'bg-emerald-100 text-emerald-800'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {isTeacherOrAdmin ? 'Acesso Docente (1º–5º)' : `${enrolledGradeYear || 1}º Ano Liberado`}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {ALL_GRADE_YEARS.map((year) => {
          const persona = getLumiPersona(year);
          const trail = getGradeTrail(year);
          const isSelected = selectedGradeYear === year;
          const isLocked = !isTeacherOrAdmin && enrolledGradeYear !== year;

          return (
            <button
              key={year}
              type="button"
              onClick={() => handleClick(year)}
              aria-disabled={isLocked}
              className={`group relative flex min-h-[86px] min-w-0 flex-col justify-between rounded-2xl border-2 p-2.5 text-left transition sm:p-3 ${
                year === 5 ? 'col-span-2 sm:col-span-1' : ''
              } ${
                isLocked
                  ? 'cursor-not-allowed border-slate-200 bg-slate-50/90 text-slate-400 opacity-80 hover:border-slate-300'
                  : isSelected
                    ? `border-indigo-500 bg-gradient-to-br ${persona.gradientClass} text-white shadow-md`
                    : 'border-slate-200 bg-white text-slate-800 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-sm'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xl leading-none" aria-hidden="true">
                  {persona.emoji}
                </span>
                {isLocked ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-extrabold text-slate-600">
                    <Lock className="h-3 w-3" />
                    Bloqueado
                  </span>
                ) : isSelected ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-extrabold text-white">
                    <CheckCircle2 className="h-3 w-3" />
                    Ativo
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                    {trail.fases.length} fases
                  </span>
                )}
              </div>

              <div className="mt-2">
                <p
                  className={`font-display text-xs font-extrabold sm:text-sm ${
                    isSelected && !isLocked ? 'text-white' : isLocked ? 'text-slate-500' : 'text-slate-900'
                  }`}
                >
                  {persona.fullTitle}
                </p>
                <p
                  className={`mt-0.5 text-[11px] font-semibold ${
                    isSelected && !isLocked ? 'text-white/90' : 'text-slate-500'
                  }`}
                >
                  {isLocked ? 'Exclusivo para alunos desta etapa' : persona.ageRange}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {lockedNotice && (
        <div
          role="status"
          className="mt-3 flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900"
        >
          <Lock className="h-4 w-4 shrink-0 text-amber-700" />
          <span>{lockedNotice}</span>
        </div>
      )}
    </section>
  );
}
