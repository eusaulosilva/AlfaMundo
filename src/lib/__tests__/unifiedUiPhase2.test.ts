import { describe, expect, it } from 'bun:test';
import { getUnifiedGradeTheme, UNIFIED_GRADE_THEMES } from '../../components/shared/gradeTheme';
import type { GradeYear } from '../../types/alfamundo';

describe('Fase 2 — Sistema Visual Unificado e Identidade Multi-Ano (1º ao 5º)', () => {
  it('fornece temas completos e coerentes com a identidade clara do 1º ano para todos os 5 anos', () => {
    const grades: GradeYear[] = [1, 2, 3, 4, 5];
    for (const g of grades) {
      const theme = getUnifiedGradeTheme(g);
      expect(theme.gradeYear).toBe(g);
      expect(theme.heroSurfaceClass).toContain('border-amber-300');
      expect(theme.heroSurfaceClass).toContain('text-slate-900');
      expect(theme.progressTrackClass.length).toBeGreaterThan(0);
      expect(theme.progressFillClass.length).toBeGreaterThan(0);
      expect(theme.primaryBtnClass).toContain('text-white');
    }
    expect(Object.keys(UNIFIED_GRADE_THEMES)).toHaveLength(5);
  });
});
