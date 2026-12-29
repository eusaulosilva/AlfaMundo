import { registerGradeMissions } from '../../lib/missionEngine';
import { GRADE_1_MISSIONS } from './grade1Missions';
import { GRADE_2_MISSIONS } from './grade2Missions';
import { GRADE_3_MISSIONS } from './grade3Missions';
import { GRADE_4_MISSIONS } from './grade4Missions';
import { GRADE_5_MISSIONS } from './grade5Missions';

let registered = false;

/**
 * Registra os bancos oficiais de missões multi-ano no motor comum (1º ao 5º ano).
 * O 1º ano mantém seu módulo nativo 100% preservado e recebe 24 missões extras
 * alinhadas às 12 fases do catálogo BNCC/CNCA (habilitando também Recomposição para o 2º ano).
 */
export function registerAllMultiYearTrails(): void {
  if (registered) return;
  registerGradeMissions(1, GRADE_1_MISSIONS);
  registerGradeMissions(2, GRADE_2_MISSIONS);
  registerGradeMissions(3, GRADE_3_MISSIONS);
  registerGradeMissions(4, GRADE_4_MISSIONS);
  registerGradeMissions(5, GRADE_5_MISSIONS);
  registered = true;
}

// Registro automático na importação do módulo
registerAllMultiYearTrails();

export {
  GRADE_1_MISSIONS,
  GRADE_2_MISSIONS,
  GRADE_3_MISSIONS,
  GRADE_4_MISSIONS,
  GRADE_5_MISSIONS,
};
