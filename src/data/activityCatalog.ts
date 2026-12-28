import type {
  BimesterNumber,
  LockedActivityVisibility,
  ReadingBankCategory,
  TerritoryId,
} from '../types/alfamundo';

export type ActivityKind = 'territory' | 'notebook' | 'fluency' | 'diagnostic';

export interface BimesterActivitySpec {
  id: string;
  bimester: BimesterNumber;
  kind: ActivityKind;
  title: string;
  subtitle: string;
  emoji: string;
  bnccCodes: string[];
  territoryId?: TerritoryId;
  notebookBimester?: BimesterNumber;
  fluencyCategories?: ReadingBankCategory[];
  diagnosticBimester?: BimesterNumber;
}

export const ALL_ACTIVITY_KEYS = [
  'territory:floresta',
  'territory:ilha',
  'territory:reino',
  'territory:trem',
  'territory:vila',
  'territory:castelo',
  'notebook:1',
  'notebook:2',
  'notebook:3',
  'notebook:4',
  'fluency:1',
  'fluency:2',
  'fluency:3',
  'fluency:4',
  'diagnostic:1',
  'diagnostic:2',
  'diagnostic:3',
  'diagnostic:4',
] as const;

export const BIMESTER_ACTIVITY_CATALOG: BimesterActivitySpec[] = [
  // 1º Bimestre
  {
    id: 'territory:floresta',
    bimester: 1,
    kind: 'territory',
    title: 'Floresta das Letras',
    subtitle: 'Vogais, alfabeto e relação letra × símbolo',
    emoji: '🔤',
    bnccCodes: ['EF01LP04', 'EF01LP07', 'EF01LP10'],
    territoryId: 'floresta',
  },
  {
    id: 'territory:ilha',
    bimester: 1,
    kind: 'territory',
    title: 'Ilha das Sílabas',
    subtitle: 'Rimas, aliterações e contagem de sílabas',
    emoji: '🧩',
    bnccCodes: ['EF01LP06', 'EF01LP08'],
    territoryId: 'ilha',
  },
  {
    id: 'notebook:1',
    bimester: 1,
    kind: 'notebook',
    title: 'Caderno de Leitura — 1º Bimestre',
    subtitle: '10 palavras de sílabas iniciais + gravação de voz',
    emoji: '📓',
    bnccCodes: ['EF01LP01', 'EF01LP05'],
    notebookBimester: 1,
  },
  {
    id: 'fluency:1',
    bimester: 1,
    kind: 'fluency',
    title: 'Fluência 60 PPM — Sílabas Simples & Monossílabas',
    subtitle: 'Leitura cronometrada de palavras curtas e padrão CV',
    emoji: '⏱️',
    bnccCodes: ['EF12LP01', 'EF01LP01'],
    fluencyCategories: ['silabas_simples', 'monossilabas'],
  },
  {
    id: 'diagnostic:1',
    bimester: 1,
    kind: 'diagnostic',
    title: 'Ditado Diagnóstico — Tema Animais',
    subtitle: 'Sondagem inicial (4 palavras + 1 frase)',
    emoji: '🐘',
    bnccCodes: ['EF01LP02', 'EF01LP05', 'EF01LP06'],
    diagnosticBimester: 1,
  },

  // 2º Bimestre
  {
    id: 'territory:reino',
    bimester: 2,
    kind: 'territory',
    title: 'Reino das Palavras',
    subtitle: 'Consoantes contínuas, pares mínimos e montagem de palavras',
    emoji: '🏰',
    bnccCodes: ['EF01LP05', 'EF01LP08', 'EF01LP09'],
    territoryId: 'reino',
  },
  {
    id: 'notebook:2',
    bimester: 2,
    kind: 'notebook',
    title: 'Caderno de Leitura — 2º Bimestre',
    subtitle: '10 palavras com consoantes contínuas (F, V, S, M, N, L)',
    emoji: '📓',
    bnccCodes: ['EF01LP07', 'EF01LP08'],
    notebookBimester: 2,
  },
  {
    id: 'fluency:2',
    bimester: 2,
    kind: 'fluency',
    title: 'Fluência 60 PPM — Dissílabas & Trissílabas',
    subtitle: 'Desafio de 1 minuto com palavras de 2 e 3 sílabas',
    emoji: '⏱️',
    bnccCodes: ['EF12LP01', 'EF01LP08'],
    fluencyCategories: ['dissilabas', 'trissilabas'],
  },
  {
    id: 'diagnostic:2',
    bimester: 2,
    kind: 'diagnostic',
    title: 'Ditado Diagnóstico — Tema Brinquedos',
    subtitle: 'Sondagem do 2º bimestre (4 palavras + 1 frase)',
    emoji: '🪁',
    bnccCodes: ['EF01LP02', 'EF01LP07', 'EF01LP08'],
    diagnosticBimester: 2,
  },

  // 3º Bimestre
  {
    id: 'territory:trem',
    bimester: 3,
    kind: 'territory',
    title: 'Trem das Frases',
    subtitle: 'Espaçamento entre palavras e organização de frases',
    emoji: '🚂',
    bnccCodes: ['EF01LP12', 'EF01LP02'],
    territoryId: 'trem',
  },
  {
    id: 'notebook:3',
    bimester: 3,
    kind: 'notebook',
    title: 'Caderno de Leitura — 3º Bimestre',
    subtitle: '10 palavras com pares P/B, T/D, C/G e dígrafos',
    emoji: '📓',
    bnccCodes: ['EF01LP09', 'EF01LP13'],
    notebookBimester: 3,
  },
  {
    id: 'fluency:3',
    bimester: 3,
    kind: 'fluency',
    title: 'Fluência 60 PPM — Polissílabas & Frases Curtas',
    subtitle: 'Desafio de 1 minuto com palavras maiores e frases',
    emoji: '⏱️',
    bnccCodes: ['EF12LP01', 'EF01LP12'],
    fluencyCategories: ['polissilabas', 'frases_curtas'],
  },
  {
    id: 'diagnostic:3',
    bimester: 3,
    kind: 'diagnostic',
    title: 'Ditado Diagnóstico — Tema Alimentos',
    subtitle: 'Sondagem do 3º bimestre (4 palavras + 1 frase)',
    emoji: '🍉',
    bnccCodes: ['EF01LP02', 'EF01LP08'],
    diagnosticBimester: 3,
  },

  // 4º Bimestre
  {
    id: 'territory:vila',
    bimester: 4,
    kind: 'territory',
    title: 'Vila das Histórias',
    subtitle: 'Parlendas, quadrinhas, bilhetes e compreensão leitora',
    emoji: '📚',
    bnccCodes: ['EF01LP16'],
    territoryId: 'vila',
  },
  {
    id: 'territory:castelo',
    bimester: 4,
    kind: 'territory',
    title: 'Castelo da Fluência',
    subtitle: 'Leitura expressiva, pontuação e revisão final do 1º ano',
    emoji: '🏯',
    bnccCodes: ['EF12LP01', 'EF01LP14', 'EF01LP16'],
    territoryId: 'castelo',
  },
  {
    id: 'notebook:4',
    bimester: 4,
    kind: 'notebook',
    title: 'Caderno de Leitura — 4º Bimestre',
    subtitle: '10 palavras com sílabas complexas e dígrafos (CH, LH, NH)',
    emoji: '📓',
    bnccCodes: ['EF01LP11', 'EF12LP01'],
    notebookBimester: 4,
  },
  {
    id: 'fluency:4',
    bimester: 4,
    kind: 'fluency',
    title: 'Fluência 60 PPM — Pequenos Textos BNCC',
    subtitle: 'Parlendas, quadrinhas, cantigas e mini-histórias',
    emoji: '⏱️',
    bnccCodes: ['EF01LP16', 'EF12LP01'],
    fluencyCategories: ['pequenos_textos'],
  },
  {
    id: 'diagnostic:4',
    bimester: 4,
    kind: 'diagnostic',
    title: 'Ditado Diagnóstico — Tema Natureza',
    subtitle: 'Sondagem final do 1º ano (4 palavras + 1 frase)',
    emoji: '🌻',
    bnccCodes: ['EF01LP02', 'EF01LP08'],
    diagnosticBimester: 4,
  },
];

export interface TeacherReleaseSettingsDoc {
  ownerId: string;
  defaultConfig: {
    lockedVisibility: LockedActivityVisibility;
    releasedActivities: Record<string, boolean>;
  };
  byTurma: Record<
    string,
    {
      lockedVisibility: LockedActivityVisibility;
      releasedActivities: Record<string, boolean>;
    }
  >;
  weeklyMission?: import('../types/alfamundo').WeeklyMissionAssignment;
  updatedAt: string;
}

export function buildDefaultReleasedMap(): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  ALL_ACTIVITY_KEYS.forEach((key) => {
    map[key] = false; // Locked by default until teacher releases!
  });
  return map;
}

export function buildEmptyTeacherReleaseDoc(ownerId: string): TeacherReleaseSettingsDoc {
  return {
    ownerId,
    defaultConfig: {
      lockedVisibility: 'locked_visible',
      releasedActivities: buildDefaultReleasedMap(),
    },
    byTurma: {},
    updatedAt: new Date().toISOString(),
  };
}

export function getEffectiveReleaseForTurma(
  doc: TeacherReleaseSettingsDoc | null,
  turma: string
): {
  lockedVisibility: LockedActivityVisibility;
  releasedActivities: Record<string, boolean>;
} {
  if (!doc) {
    return {
      lockedVisibility: 'locked_visible',
      releasedActivities: buildDefaultReleasedMap(),
    };
  }
  const cleanTurma = turma.trim();
  if (cleanTurma && doc.byTurma && doc.byTurma[cleanTurma]) {
    return doc.byTurma[cleanTurma];
  }
  return doc.defaultConfig;
}

export function fluencyCategoryToBimester(category: ReadingBankCategory): BimesterNumber {
  if (category === 'silabas_simples' || category === 'monossilabas') return 1;
  if (category === 'dissilabas' || category === 'trissilabas') return 2;
  if (category === 'polissilabas' || category === 'frases_curtas') return 3;
  return 4;
}

export function isActivityReleasedForStudent(params: {
  enforced: boolean;
  releaseDoc: TeacherReleaseSettingsDoc | null;
  studentTurma: string;
  activityKey: string;
}): boolean {
  if (!params.enforced) return true;
  const effective = getEffectiveReleaseForTurma(params.releaseDoc, params.studentTurma);
  return Boolean(effective.releasedActivities[params.activityKey]);
}

export function getActivityBimester(activityKey: string): BimesterNumber {
  const found = BIMESTER_ACTIVITY_CATALOG.find((a) => a.id === activityKey);
  return found ? found.bimester : 1;
}
