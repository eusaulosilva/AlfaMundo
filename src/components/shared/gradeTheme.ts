import type { GradeYear } from '../../types/alfamundo';

export interface UnifiedGradeTheme {
  gradeYear: GradeYear;
  /** Superfície principal do banner (alinhada à identidade acolhedora do 1º ano) */
  heroSurfaceClass: string;
  /** Selo principal da Lumi / ano */
  badgeClass: string;
  /** Selo secundário (faixa etária / contagem) */
  subBadgeClass: string;
  /** Botão principal de ação (tátil, alto contraste) */
  primaryBtnClass: string;
  /** Botão ativo de filtro (bimestre) */
  activeFilterClass: string;
  /** Borda/fundo suave do bloco de foco de fluência */
  fluencyBoxClass: string;
  /** Trilha da barra de progresso */
  progressTrackClass: string;
  /** Preenchimento da barra de progresso */
  progressFillClass: string;
  /** Destaque do card de fase ao passar o mouse */
  phaseCardHoverClass: string;
  /** Selo de código da fase */
  phaseCodeBadgeClass: string;
}

/**
 * Identidade visual unificada do AlfaMundo (1º ao 5º ano).
 * Usa a estética acolhedora do 1º ano (fundos claros quentes, bordas 2px e alto contraste)
 * como base para todos os anos, adaptando sutilmente a cor de destaque à faixa etária
 * sem desconectar visualmente a plataforma.
 */
export const UNIFIED_GRADE_THEMES: Record<GradeYear, UnifiedGradeTheme> = {
  1: {
    gradeYear: 1,
    heroSurfaceClass:
      'border-amber-300 bg-gradient-to-br from-amber-100 via-orange-50 to-sky-50 text-slate-900',
    badgeClass: 'border border-amber-300 bg-white/90 text-amber-900',
    subBadgeClass: 'border border-amber-200 bg-amber-50/90 text-amber-900',
    primaryBtnClass: 'bg-amber-500 text-white hover:bg-amber-600',
    activeFilterClass: 'bg-amber-500 text-white shadow-xs',
    fluencyBoxClass: 'border border-amber-200/90 bg-white/85 text-slate-800',
    progressTrackClass: 'bg-amber-100',
    progressFillClass: 'bg-gradient-to-r from-amber-400 to-orange-500',
    phaseCardHoverClass: 'hover:border-amber-300 hover:bg-white',
    phaseCodeBadgeClass: 'border border-amber-200 bg-amber-50 text-amber-900',
  },
  2: {
    gradeYear: 2,
    heroSurfaceClass:
      'border-amber-300 bg-gradient-to-br from-amber-50 via-orange-50/70 to-emerald-50 text-slate-900',
    badgeClass: 'border border-emerald-300 bg-white/90 text-emerald-900',
    subBadgeClass: 'border border-amber-200 bg-amber-50/90 text-amber-900',
    primaryBtnClass: 'bg-emerald-600 text-white hover:bg-emerald-700',
    activeFilterClass: 'bg-emerald-600 text-white shadow-xs',
    fluencyBoxClass: 'border border-emerald-200/90 bg-white/85 text-slate-800',
    progressTrackClass: 'bg-emerald-100',
    progressFillClass: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    phaseCardHoverClass: 'hover:border-emerald-300 hover:bg-white',
    phaseCodeBadgeClass: 'border border-emerald-200 bg-emerald-50 text-emerald-900',
  },
  3: {
    gradeYear: 3,
    heroSurfaceClass:
      'border-amber-300 bg-gradient-to-br from-amber-50 via-sky-50/80 to-indigo-50 text-slate-900',
    badgeClass: 'border border-sky-300 bg-white/90 text-sky-900',
    subBadgeClass: 'border border-amber-200 bg-amber-50/90 text-amber-900',
    primaryBtnClass: 'bg-sky-600 text-white hover:bg-sky-700',
    activeFilterClass: 'bg-sky-600 text-white shadow-xs',
    fluencyBoxClass: 'border border-sky-200/90 bg-white/85 text-slate-800',
    progressTrackClass: 'bg-sky-100',
    progressFillClass: 'bg-gradient-to-r from-sky-500 to-indigo-500',
    phaseCardHoverClass: 'hover:border-sky-300 hover:bg-white',
    phaseCodeBadgeClass: 'border border-sky-200 bg-sky-50 text-sky-900',
  },
  4: {
    gradeYear: 4,
    heroSurfaceClass:
      'border-amber-300 bg-gradient-to-br from-amber-50 via-indigo-50/75 to-violet-50 text-slate-900',
    badgeClass: 'border border-indigo-300 bg-white/90 text-indigo-900',
    subBadgeClass: 'border border-amber-200 bg-amber-50/90 text-amber-900',
    primaryBtnClass: 'bg-indigo-600 text-white hover:bg-indigo-700',
    activeFilterClass: 'bg-indigo-600 text-white shadow-xs',
    fluencyBoxClass: 'border border-indigo-200/90 bg-white/85 text-slate-800',
    progressTrackClass: 'bg-indigo-100',
    progressFillClass: 'bg-gradient-to-r from-indigo-500 to-violet-500',
    phaseCardHoverClass: 'hover:border-indigo-300 hover:bg-white',
    phaseCodeBadgeClass: 'border border-indigo-200 bg-indigo-50 text-indigo-900',
  },
  5: {
    gradeYear: 5,
    heroSurfaceClass:
      'border-amber-300 bg-gradient-to-br from-amber-50 via-violet-50/75 to-sky-50 text-slate-900',
    badgeClass: 'border border-violet-300 bg-white/90 text-violet-900',
    subBadgeClass: 'border border-amber-200 bg-amber-50/90 text-amber-900',
    primaryBtnClass: 'bg-violet-600 text-white hover:bg-violet-700',
    activeFilterClass: 'bg-violet-600 text-white shadow-xs',
    fluencyBoxClass: 'border border-violet-200/90 bg-white/85 text-slate-800',
    progressTrackClass: 'bg-violet-100',
    progressFillClass: 'bg-gradient-to-r from-violet-500 to-indigo-600',
    phaseCardHoverClass: 'hover:border-violet-300 hover:bg-white',
    phaseCodeBadgeClass: 'border border-violet-200 bg-violet-50 text-violet-900',
  },
};

export function getUnifiedGradeTheme(gradeYear: GradeYear): UnifiedGradeTheme {
  return UNIFIED_GRADE_THEMES[gradeYear] ?? UNIFIED_GRADE_THEMES[1];
}
