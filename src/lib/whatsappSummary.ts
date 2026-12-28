import { PHASE_LABELS } from '../data/curriculum';
import type {
  AttemptLog,
  FluencyTimedTest,
  LiteracyPhase,
  ReadingEntry,
  StudentProfile,
} from '../types/alfamundo';

export interface HomePhaseGuide {
  phase: LiteracyPhase;
  headline: string;
  goal: string;
  fiveMinRoutine: string[];
  recommendedAppAction: string;
  shortWhatsAppTip: string;
}

export const HOME_GUIDANCE_BY_PHASE: Record<LiteracyPhase, HomePhaseGuide> = {
  pre_silabico: {
    phase: 'pre_silabico',
    headline: 'Fase Pré-silábica — Descobrindo letras, sons e rimas',
    goal: 'Ajudar a criança a perceber que a escrita representa os sons da fala e reconhecer o próprio nome e as vogais.',
    fiveMinRoutine: [
      'Brinque 2 minutos de rimas no caminho ou em casa ("o que rima com BOLA? MOLA, COLA, ESCOLA!").',
      'Bata palmas contando os pedacinhos (sílabas) de 3 objetos da casa (CA-SA, ME-SA, PA-NE-LA).',
      'Mostre rótulos e placas do dia a dia apontando a primeira letra com o dedo (da esquerda para a direita).',
    ],
    recommendedAppAction: 'Quadro Fônico (Sons das Letras) + Traçado A–Z + Floresta das Letras.',
    shortWhatsAppTip:
      'Brinque 5 minutinhos por dia de rimas e de bater palmas contando os pedacinhos das palavras (ex.: BO-LA, CA-SA) e explore o Quadro Fônico no AlfaMundo.',
  },
  silabico: {
    phase: 'silabico',
    headline: 'Fase Silábica — Conectando cada sílaba ao seu som',
    goal: 'Consolidar a relação entre letras e sílabas simples (CV) e ouvir o som inicial, do meio e do fim das palavras.',
    fiveMinRoutine: [
      'Escolha 4 palavras do Caderno de Leitura e leia apontando cada sílaba devagarzinho.',
      'Peça para a criança dizer qual pedacinho começa ou termina palavras parecidas (PATO × GATO, BOLA × MOLA).',
      'Faça o Desafio Diário da Lumi (3 minutos) para reforçar as sílabas sem cansar.',
    ],
    recommendedAppAction: 'Ilha das Sílabas + Caderno de Leitura (10 palavras) + Desafio Diário.',
    shortWhatsAppTip:
      'Pratiquem juntos 5 palavras por dia no Caderno de Leitura do AlfaMundo, apontando cada sílaba com o dedo e celebrando cada acerto!',
  },
  silabico_alfabetico: {
    phase: 'silabico_alfabetico',
    headline: 'Fase Silábico-alfabética — Montando palavras completas',
    goal: 'Avançar para a escrita completa de todas as letras da palavra e ler frases curtas com espaçamento.',
    fiveMinRoutine: [
      'Leia 1 frase curta em voz alta apontando os espaços em branco entre as palavras.',
      'Brinque de trocar a primeira letra de uma palavra para criar outra (FACA → VACA, PATO → BATO).',
      'Pratique 1 minuto no desafio de Fluência 60 PPM com palavras de 2 e 3 sílabas.',
    ],
    recommendedAppAction: 'Reino das Palavras + Trem das Frases + Fluência 60 PPM.',
    shortWhatsAppTip:
      'Incentive a leitura de frases curtas apontando os espaços entre as palavras e façam 1 minutinho no Reino das Palavras ou na Fluência 60 PPM!',
  },
  alfabetico: {
    phase: 'alfabetico',
    headline: 'Fase Alfabética — Rumo à fluência de 60 PPM e compreensão',
    goal: 'Ganhar ritmo, entonação e compreensão leitora em parlendas, bilhetes, quadrinhas e pequenas histórias.',
    fiveMinRoutine: [
      'Faça leitura compartilhada de 1 parlenda ou mini-história (uma linha você, uma linha a criança).',
      'Converse sobre o texto: "Quem aparece na história? Onde aconteceu? O que você mais gostou?"',
      'Pratique 1 minuto no desafio de Fluência 60 PPM e cole figurinhas leitoras no Álbum da Lumi!',
    ],
    recommendedAppAction: 'Vila das Histórias + Castelo dos Leitores + Fluência 60 PPM (Pequenos Textos).',
    shortWhatsAppTip:
      'Façam leitura compartilhada de 5 minutinhos por dia (parlendas ou historinhas curtas) e pratiquem o desafio de 60 PPM no AlfaMundo!',
  },
};

export function buildFamilyWhatsAppSummary(input: {
  student: StudentProfile;
  teacherName?: string;
  logs: AttemptLog[];
  timedTests: FluencyTimedTest[];
  readingEntries: ReadingEntry[];
}): string {
  const { student, teacherName, logs, timedTests, readingEntries } = input;
  const studentLogs = logs.filter((l) => l.studentId === student.id);
  const studentTests = timedTests.filter((t) => t.studentId === student.id);
  const studentReadings = readingEntries.filter((r) => r.studentId === student.id);

  const bestPpm = studentTests.reduce((max, t) => Math.max(max, t.ppm), 0);
  const totalWordsRead = studentReadings.reduce((acc, r) => acc + r.completedCount, 0);
  const phaseLabel = PHASE_LABELS[student.phase] || 'Em desenvolvimento';
  const guide = HOME_GUIDANCE_BY_PHASE[student.phase] || HOME_GUIDANCE_BY_PHASE.silabico;

  const lines = [
    `🦉 *AlfaMundo — Acompanhamento de ${student.name}*`,
    `📚 Turma: ${student.turma}${student.turno ? ` (${student.turno})` : ''}`,
    '',
    `✨ *Resumo do Progresso (1º Ano • BNCC):*`,
    `• Fase atual: *${phaseLabel}*`,
    `• Estrelas conquistadas: *${student.totalStarsEarned} ⭐* (${student.badges.length}/6 medalhas da trilha)`,
    `• Missões concluídas: *${studentLogs.length}*`,
    totalWordsRead > 0 ? `• Palavras lidas no Caderno: *${totalWordsRead}*` : null,
    bestPpm > 0
      ? `• Melhor marca de Fluência: *${bestPpm} PPM* (meta do 1º ano: 60 PPM)`
      : null,
    '',
    `💡 *Dica de 5 minutos para fazer em casa:*`,
    guide.shortWhatsAppTip,
    '',
    `🌐 Acesse o app: https://alfamundo.cloud.run`,
    teacherName ? `Com carinho, Prof.ª ${teacherName}` : 'Com carinho, Equipe AlfaMundo',
  ].filter((line): line is string => line !== null);

  return lines.join('\n');
}
