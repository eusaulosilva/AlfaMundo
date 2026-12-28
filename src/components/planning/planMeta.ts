import {
  Calendar,
  CalendarDays,
  CalendarRange,
} from "lucide-react";
import type {
  BimesterNumber,
  PedagogicalPlanScope,
  PedagogicalPlanStatus,
} from "../../types/alfamundo";

export const SCOPE_META: Record<
  PedagogicalPlanScope,
  { label: string; shortLabel: string; description: string; icon: typeof Calendar }
> = {
  anual: {
    label: 'Planejamento Anual',
    shortLabel: 'Anual',
    description: 'Visão macro do 1º Ano (metas de alfabetização, SEA e fluência leitora ao longo do ano).',
    icon: Calendar,
  },
  bimestral: {
    label: 'Planejamento Bimestral',
    shortLabel: 'Bimestral (1º–4º)',
    description: 'Organização pedagógica do 1º ao 4º bimestre com cobertura das habilidades BNCC.',
    icon: CalendarRange,
  },
  semanal: {
    label: 'Planejamento Semanal',
    shortLabel: 'Semanal',
    description: 'Rotina prática da semana com bancos de palavras, ditados, leitura em voz alta e atividades.',
    icon: CalendarDays,
  },
};

export const STATUS_META: Record<
  PedagogicalPlanStatus,
  { label: string; badgeClass: string; dot: string }
> = {
  planejado: {
    label: 'Planejado',
    badgeClass: 'border-slate-300 bg-slate-100 text-slate-800',
    dot: '🗓️',
  },
  em_andamento: {
    label: 'Em andamento',
    badgeClass: 'border-amber-300 bg-amber-100 text-amber-950',
    dot: '⏳',
  },
  concluido: {
    label: 'Concluído',
    badgeClass: 'border-emerald-300 bg-emerald-100 text-emerald-950',
    dot: '✅',
  },
};

export interface PlanStarterTemplate {
  id: string;
  label: string;
  scope: PedagogicalPlanScope;
  bimester: 0 | BimesterNumber;
  title: string;
  periodLabel: string;
  bnccCodes: string[];
  objectives: string;
  activities: string;
  preferredBankIds: string[];
  resourcesNotes: string;
  notes: string;
}

export const STARTER_TEMPLATES: PlanStarterTemplate[] = [
  {
    id: 'tpl_anual_1ano',
    label: 'Plano Anual 1º Ano (Alfabetização BNCC)',
    scope: 'anual',
    bimester: 0,
    title: 'Plano Anual de Alfabetização — 1º Ano (SEA, Consciência Fonológica e Fluência)',
    periodLabel: 'Ano Letivo Completo (1º ao 4º Bimestre)',
    bnccCodes: [
      'EF01LP01', 'EF01LP02', 'EF01LP04', 'EF01LP05', 'EF01LP06', 'EF01LP07',
      'EF01LP08', 'EF01LP09', 'EF01LP10', 'EF01LP11', 'EF01LP12', 'EF01LP13',
      'EF01LP16', 'EF12LP01',
    ],
    objectives:
      'Garantir que todos os estudantes do 1º ano se apropriem do Sistema de Escrita Alfabética (SEA), desenvolvam consciência fonológica, reconheçam letra bastão/imprensa/cursiva e alcancem leitura inicial com fluência rumo a 60 PPM.',
    activities:
      '• 1º Bim: Vogais, alfabeto, rimas, segmentação silábica e sondagem diagnóstica inicial.\n• 2º Bim: Consoantes contínuas (F, V, S, Z, M, N, L) e sílabas canônicas CV.\n• 3º Bim: Oclusivas (P/B, T/D, C/G), escrita de frases com espaçamento e treino cronometrado.\n• 4º Bim: Sílabas complexas, parlendas/quadrinhas/pequenos textos e consolidação de 60 PPM.',
    preferredBankIds: ['seed_silabas_simples', 'seed_dissilabas', 'seed_frases_curtas', 'seed_pequenos_textos'],
    resourcesNotes: 'Quadro Fônico AlfaMundo, Caderno Digital, Ditado Mágico, Fichas A4 e alfabeto móvel.',
    notes: 'Reavaliar agrupamentos produtivos após cada sondagem diagnóstica bimestral.',
  },
  {
    id: 'tpl_bim1',
    label: '1º Bimestre — Alfabeto & Consciência Silábica',
    scope: 'bimestral',
    bimester: 1,
    title: '1º Bimestre: Protocolos de Leitura, Alfabeto e Sílabas Orais',
    periodLabel: '1º Bimestre (Fev a Abr)',
    bnccCodes: ['EF01LP01', 'EF01LP03', 'EF01LP04', 'EF01LP05', 'EF01LP06', 'EF01LP10', 'EF01LP11', 'EF01LP16'],
    objectives:
      'Distinguir letras de outros sinais gráficos, recitar e reconhecer o alfabeto em letra bastão, orientar a leitura da esquerda para a direita e segmentar palavras em sílabas oralmente.',
    activities:
      '• Chamada diária com crachás em letra bastão.\n• Roda de parlendas e cantigas com acompanhamento do dedo.\n• Jogos de contagem de sílabas com palmas e Ilha das Sílabas.\n• Aplicação do 1º Ditado Diagnóstico (tema Animais).',
    preferredBankIds: ['seed_monossilabas', 'seed_silabas_simples'],
    resourcesNotes: 'Crachás em caixa alta, cartaz do alfabeto, Quadro Fônico (Bloco 1).',
    notes: 'Dar atenção especial aos estudantes na hipótese pré-silábica com atividades de som inicial.',
  },
  {
    id: 'tpl_bim2',
    label: '2º Bimestre — Fonemas Contínuos & Sílabas CV',
    scope: 'bimestral',
    bimester: 2,
    title: '2º Bimestre: Relação Fonema-Grafema e Decodificação de Sílabas Simples',
    periodLabel: '2º Bimestre (Mai a Jul)',
    bnccCodes: ['EF01LP02', 'EF01LP05', 'EF01LP06', 'EF01LP07', 'EF01LP08', 'EF01LP09', 'EF01LP12', 'EF12LP01'],
    objectives:
      'Estabelecer correspondência fonema-grafema em sílabas canônicas (CV), comparar sílabas iniciais/mediais/finais e ler palavras dissílabas e trissílabas familiares.',
    activities:
      '• Treino articulatório de fonemas contínuos (F, V, S, M, N, L) com áudio da professora.\n• Montagem de palavras no Reino das Palavras e Caderno de Leitura.\n• 2º Ditado Diagnóstico (tema Brinquedos) e início do treino de fluência.',
    preferredBankIds: ['seed_silabas_simples', 'seed_dissilabas', 'seed_trissilabas'],
    resourcesNotes: 'Alfabeto móvel, espelhos para boquinhas fônicas, Caderno Digital.',
    notes: 'Incentivar gravações curtas de leitura em família pelo Caderno.',
  },
  {
    id: 'tpl_bim3',
    label: '3º Bimestre — Espaçamento, Frases & Fluência',
    scope: 'bimestral',
    bimester: 3,
    title: '3º Bimestre: Escrita de Frases, Espaçamento e Decodificação Fluente',
    periodLabel: '3º Bimestre (Ago a Out)',
    bnccCodes: ['EF01LP02', 'EF01LP07', 'EF01LP08', 'EF01LP09', 'EF01LP12', 'EF01LP13', 'EF01LP14', 'EF12LP01'],
    objectives:
      'Escrever frases curtas respeitando espaços em branco entre palavras, discriminar pares mínimos (P/B, T/D, C/G) e ampliar a velocidade e precisão leitora.',
    activities:
      '• Oficinas de fatiamento de frases (Trem das Frases).\n• Leitura cronometrada semanal (Teste de Fluência 60 PPM) com marcação de palavras difíceis.\n• 3º Ditado Diagnóstico (tema Alimentos).',
    preferredBankIds: ['seed_trissilabas', 'seed_polissilabas', 'seed_frases_curtas'],
    resourcesNotes: 'Banco de Frases Curtas, Cronômetro 60 PPM, Fichas Impressas A4.',
    notes: 'Alternar entre letra bastão e imprensa minúscula para transição gradual (EF01LP11).',
  },
  {
    id: 'tpl_bim4',
    label: '4º Bimestre — Pequenos Textos & Meta 60 PPM',
    scope: 'bimestral',
    bimester: 4,
    title: '4º Bimestre: Leitura de Pequenos Textos, Pontuação e Consolidação (60 PPM)',
    periodLabel: '4º Bimestre (Out a Dez)',
    bnccCodes: ['EF01LP02', 'EF01LP08', 'EF01LP11', 'EF01LP12', 'EF01LP14', 'EF01LP15', 'EF01LP16', 'EF12LP01'],
    objectives:
      'Ler e compreender quadrinhas, parlendas, bilhetes e mini-histórias com entonação adequada à pontuação e consolidar a fase alfabética com fluência próxima ou superior a 60 PPM.',
    activities:
      '• Sarau de leitura com parlendas e quadrinhas do banco de Pequenos Textos.\n• Produção coletiva e individual de bilhetes e listas.\n• 4º Ditado Diagnóstico (tema Natureza) e emissão do Boletim Individual A4.',
    preferredBankIds: ['seed_frases_curtas', 'seed_pequenos_textos'],
    resourcesNotes: 'Banco de Pequenos Textos, Boletim A4, Teste de Fluência 60 PPM.',
    notes: 'Celebrar o avanço individual de cada estudante com a família no encerramento do ano.',
  },
  {
    id: 'tpl_semanal',
    label: 'Semana Modelo — Família Silábica + Fluência',
    scope: 'semanal',
    bimester: 2,
    title: 'Semana: Consoantes Contínuas (M, P, B) + Leitura em Voz Alta',
    periodLabel: 'Semana 01 (Segunda a Sexta)',
    bnccCodes: ['EF01LP06', 'EF01LP07', 'EF01LP08', 'EF01LP12', 'EF12LP01'],
    objectives:
      'Associar os fonemas /m/, /p/ e /b/ às suas grafias, segmentar dissílabas e praticar leitura diária de 10 palavras com apoio sonoro.',
    activities:
      '• Seg: Roda de leitura de parlenda e apresentação do som no Quadro Fônico.\n• Ter: Montagem de palavras CV com alfabeto móvel.\n• Qua: Caderno de Leitura (10 palavras) + gravação de áudio.\n• Qui: Ditado ilustrado em duplas produtivas.\n• Sex: Desafio cronometrado de 1 minuto (Fluência 60 PPM).',
    preferredBankIds: ['seed_silabas_simples', 'seed_dissilabas'],
    resourcesNotes: 'Quadro Fônico, Banco Sílabas Simples, Caderno Digital.',
    notes: 'Anotar estudantes que trocam P por B para reforço na sexta-feira.',
  },
];

export function formatDateBr(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '';
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}
