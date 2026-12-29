import {
  ALFAMUNDO_INSTITUTIONAL_TITLE,
  ALFAMUNDO_PEDAGOGICAL_AUTHOR,
  getLearningIndicatorLabel,
} from '../data/pedagogicalCatalog';
import { FLUENCY_EXPRESSIVENESS_LABELS } from './missionEngine';
import type {
  LearningIndicatorId,
  MissionAttemptRecord,
  PedagogicalIntervention,
  StudentProfile,
} from '../types/alfamundo';

export interface IndicatorSummaryCounts {
  ainda_nao_demonstrada: number;
  realiza_com_apoio: number;
  realiza_com_autonomia: number;
  total: number;
}

/**
 * Consolida os 3 indicadores oficiais de aprendizagem (usando o resultado mais recente de cada missão por aluno).
 */
export function summarizeLearningIndicators(
  attempts: MissionAttemptRecord[]
): IndicatorSummaryCounts {
  const latestByStudentMission = new Map<string, MissionAttemptRecord>();
  for (const att of attempts) {
    const key = `${att.studentId}::${att.missionCode}`;
    const prev = latestByStudentMission.get(key);
    if (!prev || att.createdAt > prev.createdAt) {
      latestByStudentMission.set(key, att);
    }
  }

  const counts: IndicatorSummaryCounts = {
    ainda_nao_demonstrada: 0,
    realiza_com_apoio: 0,
    realiza_com_autonomia: 0,
    total: 0,
  };

  for (const att of latestByStudentMission.values()) {
    counts[att.indicatorId] += 1;
    counts.total += 1;
  }

  return counts;
}

function escapeCsvCell(value: string | number | undefined | null): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  if (/[;"\n,]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Gera conteúdo CSV (separado por ponto-e-vírgula, padrão Excel Brasil, com BOM UTF-8)
 * contendo o desempenho consolidado individual e coletivo de missões (digitais + impressas)
 * e evolução da fluência leitora multifatorial.
 */
export function buildTeacherReportCsv(input: {
  students: StudentProfile[];
  missionAttempts: MissionAttemptRecord[];
  interventions: PedagogicalIntervention[];
  teacherName: string;
}): string {
  const lines: string[] = [];
  lines.push(
    [
      escapeCsvCell(ALFAMUNDO_INSTITUTIONAL_TITLE),
      escapeCsvCell(`Autoria pedagógica: ${ALFAMUNDO_PEDAGOGICAL_AUTHOR}`),
      escapeCsvCell(`Professora: ${input.teacherName}`),
      escapeCsvCell(`Gerado em: ${new Date().toLocaleDateString('pt-BR')}`),
    ].join(';')
  );
  lines.push('');
  lines.push(
    [
      'Estudante',
      'Turma',
      'Ano Escolar',
      'Código Missão',
      'Fase',
      'Bimestre',
      'Origem',
      'Acertos',
      'Total',
      'Indicador Oficial',
      'Habilidades BNCC',
      'Descritores SAEB',
      'Fluência PPM',
      'Precisão (%)',
      'Expressividade',
      'Compreensão (%)',
      'Estrelas',
      'Observação Docente',
      'Data',
    ].join(';')
  );

  const studentById = new Map(input.students.map((s) => [s.id, s]));

  for (const att of input.missionAttempts) {
    const stu = studentById.get(att.studentId);
    lines.push(
      [
        escapeCsvCell(stu?.name || att.studentName),
        escapeCsvCell(stu?.turma || '—'),
        escapeCsvCell(`${att.gradeYear}º ano`),
        escapeCsvCell(att.missionCode),
        escapeCsvCell(`F${att.phaseNumber}`),
        escapeCsvCell(`${att.bimester}º bimestre`),
        escapeCsvCell(att.source === 'impresso' ? 'Caderno Impresso' : 'Digital'),
        escapeCsvCell(att.score),
        escapeCsvCell(att.totalQuestions),
        escapeCsvCell(getLearningIndicatorLabel(att.indicatorId)),
        escapeCsvCell(att.bnccCodes.join(', ')),
        escapeCsvCell(att.saebCodes.join(', ')),
        escapeCsvCell(att.fluencyMetrics?.ppm ?? ''),
        escapeCsvCell(att.fluencyMetrics?.accuracyPercent ?? ''),
        escapeCsvCell(
          att.fluencyMetrics?.expressiveness
            ? FLUENCY_EXPRESSIVENESS_LABELS[att.fluencyMetrics.expressiveness]
            : ''
        ),
        escapeCsvCell(att.fluencyMetrics?.comprehensionPercent ?? ''),
        escapeCsvCell(att.starsEarned),
        escapeCsvCell(att.teacherNote || ''),
        escapeCsvCell(att.createdAt.slice(0, 10)),
      ].join(';')
    );
  }

  if (input.interventions.length > 0) {
    lines.push('');
    lines.push('INTERVENÇÕES PEDAGÓGICAS REGISTRADAS');
    lines.push(
      [
        'Data',
        'Escopo',
        'Estudante',
        'Turma',
        'Ano Escolar',
        'Habilidade / Foco',
        'Indicador Inicial',
        'Observações',
      ].join(';')
    );
    for (const inv of input.interventions) {
      lines.push(
        [
          escapeCsvCell(inv.date),
          escapeCsvCell(inv.scope === 'aluno' ? 'Individual' : 'Coletivo (Turma)'),
          escapeCsvCell(inv.studentName || 'Turma inteira'),
          escapeCsvCell(inv.turma),
          escapeCsvCell(`${inv.gradeYear}º ano`),
          escapeCsvCell(inv.focusSkill),
          escapeCsvCell(
            inv.indicatorBefore ? getLearningIndicatorLabel(inv.indicatorBefore) : ''
          ),
          escapeCsvCell(inv.notes),
        ].join(';')
      );
    }
  }

  return '\uFEFF' + lines.join('\r\n');
}

/**
 * Dispara o download de um arquivo CSV/planilha no navegador.
 */
export function downloadCsvFile(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Mapeia o indicador oficial escolhido manualmente no caderno impresso para uma pontuação equivalente
 * e estrelas proporcionais (para contabilizar progresso e recompensas sem exigir repetição digital).
 */
export function buildManualPrintScore(
  indicatorId: LearningIndicatorId,
  totalQuestions: number,
  baseStarsReward: number
): { score: number; starsEarned: number } {
  const safeTotal = Math.max(1, totalQuestions);
  const safeReward = Math.max(4, baseStarsReward);
  if (indicatorId === 'realiza_com_autonomia') {
    return { score: safeTotal, starsEarned: safeReward };
  }
  if (indicatorId === 'realiza_com_apoio') {
    return {
      score: Math.max(1, Math.round(safeTotal * 0.7)),
      starsEarned: Math.max(3, Math.round(safeReward * 0.75)),
    };
  }
  return {
    score: Math.max(0, Math.round(safeTotal * 0.3)),
    starsEarned: Math.max(2, Math.round(safeReward * 0.5)),
  };
}
