import { registerGradeMissions } from '../../lib/missionEngine';
import { GRADE_2_MISSIONS } from './grade2Missions';
import { GRADE_3_MISSIONS } from './grade3Missions';
import { GRADE_4_MISSIONS } from './grade4Missions';
import { GRADE_5_MISSIONS } from './grade5Missions';

let registered = false;

/**
 * Registra os bancos oficiais de missões multi-ano no motor comum.
 * Etapas 3, 4, 5 e 6: 2º, 3º, 4º e 5º ano (o 1º ano mantém seu módulo nativo 100% preservado).
 */
export function registerAllMultiYearTrails(): void {
  if (registered) return;
  registerGradeMissions(2, GRADE_2_MISSIONS);
  registerGradeMissions(3, GRADE_3_MISSIONS);
  registerGradeMissions(4, GRADE_4_MISSIONS);
  registerGradeMissions(5, GRADE_5_MISSIONS);
  registered = true;
}

// Registro automático na importação do módulo
registerAllMultiYearTrails();

export { GRADE_2_MISSIONS, GRADE_3_MISSIONS, GRADE_4_MISSIONS, GRADE_5_MISSIONS };
