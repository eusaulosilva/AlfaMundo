import type {
  AttemptLog,
  BimesterNumber,
  DiagnosticHypothesis,
  DiagnosticSurvey,
  FluencyLevel,
  LiteracyPhase,
  SaebDescriptorCode,
  StudentProfile,
  TerritoryId,
} from '../types/alfamundo';

export interface SaebDescriptorMeta {
  code: SaebDescriptorCode;
  bimester: BimesterNumber;
  cncaCycle: string;
  bncc: string;
  shortTitle: string;
  description: string;
  territory: TerritoryId;
  classroomActivity: string;
  printableKey: string;
}

export const SAEB_DESCRIPTORS_1ANO: SaebDescriptorMeta[] = [
  {
    code: 'H01',
    bimester: 1,
    cncaCycle: 'Ciclo I',
    bncc: 'EF01LP04',
    shortTitle: 'Letras × Símbolos',
    description: 'Distinguir letras do alfabeto de desenhos, números e outros sinais gráficos.',
    territory: 'floresta',
    classroomActivity: 'Caça às letras em rótulos, embalagens e cartazes da sala.',
    printableKey: 'silabas',
  },
  {
    code: 'H02',
    bimester: 1,
    cncaCycle: 'Ciclo I',
    bncc: 'EF01LP10 / EF01LP11',
    shortTitle: 'Alfabeto e Fonemas',
    description: 'Reconhecer letras em diferentes formatos (bastão/minúscula) e associar sons.',
    territory: 'floresta',
    classroomActivity: 'Bingo do alfabeto fônico com cartelas em CAIXA ALTA e minúscula.',
    printableKey: 'silabas',
  },
  {
    code: 'H03',
    bimester: 1,
    cncaCycle: 'Ciclo I',
    bncc: 'EF01LP01',
    shortTitle: 'Direção da Escrita',
    description: 'Reconhecer a direção convencional da leitura/escrita (esquerda→direita, cima→baixo).',
    territory: 'floresta',
    classroomActivity: 'Leitura apontada com o dedinho em parlendas no cartaz coletivo.',
    printableKey: 'frases',
  },
  {
    code: 'H04',
    bimester: 3,
    cncaCycle: 'Ciclo II–III',
    bncc: 'EF01LP12',
    shortTitle: 'Espaços em Frases',
    description: 'Reconhecer a separação das palavras na escrita por espaços em branco.',
    territory: 'trem',
    classroomActivity: 'Frase fatiada na lousa: cortar tiras de papel entre cada palavra.',
    printableKey: 'tesourinha',
  },
  {
    code: 'H05',
    bimester: 1,
    cncaCycle: 'Ciclo I',
    bncc: 'EF01LP08',
    shortTitle: 'Rimas',
    description: 'Identificar palavras que rimam (semelhança sonora final).',
    territory: 'ilha',
    classroomActivity: 'Caixa mágica das rimas com objetos ou figuras pareadas em roda.',
    printableKey: 'rimas',
  },
  {
    code: 'H06',
    bimester: 2,
    cncaCycle: 'Ciclo II',
    bncc: 'EF01LP06 / EF01LP08',
    shortTitle: 'Sílabas (Início/Meio/Fim)',
    description: 'Identificar semelhanças sonoras entre sílabas inicial, medial e final.',
    territory: 'ilha',
    classroomActivity: 'Contagem silábica com palmas e fichas coloridas por pedacinho.',
    printableKey: 'silabas',
  },
  {
    code: 'H07',
    bimester: 2,
    cncaCycle: 'Ciclo II',
    bncc: 'EF01LP07 / EF01LP09',
    shortTitle: 'Palavras Canônicas (CV)',
    description: 'Ler palavras formadas por sílabas canônicas (CV) e discriminar pares mínimos.',
    territory: 'reino',
    classroomActivity: 'Alfabeto móvel com troca de letra inicial (PATO→GATO, FACA→VACA).',
    printableKey: 'pares',
  },
  {
    code: 'H08',
    bimester: 4,
    cncaCycle: 'Ciclo III',
    bncc: 'EF01LP08 / EF12LP01',
    shortTitle: 'Sílabas Complexas',
    description: 'Ler palavras com sílabas não canônicas (CVC, CCV e dígrafos CH, LH, NH, RR, SS).',
    territory: 'reino',
    classroomActivity: 'Trilha de cartões com dígrafos destacados em cor (CHAVE, MILHO, PRATO).',
    printableKey: 'palavras',
  },
  {
    code: 'H09',
    bimester: 3,
    cncaCycle: 'Ciclo II–III',
    bncc: 'EF01LP12 / EF01LP02',
    shortTitle: 'Leitura de Frases',
    description: 'Ler e organizar frases simples com compreensão de sentido.',
    territory: 'trem',
    classroomActivity: 'Montar frases com fichas de palavras imantadas na lousa.',
    printableKey: 'frases',
  },
  {
    code: 'H10',
    bimester: 4,
    cncaCycle: 'Ciclo III',
    bncc: 'EF12LP04',
    shortTitle: 'Informação Explícita',
    description: 'Localizar informações explícitas em pequenos textos ouvidos ou lidos.',
    territory: 'vila',
    classroomActivity: 'Roda de leitura diária com perguntas de "Quem?", "Onde?" e "O quê?".',
    printableKey: 'generos',
  },
  {
    code: 'H11',
    bimester: 3,
    cncaCycle: 'Ciclo III',
    bncc: 'EF01LP16 / EF15LP18',
    shortTitle: 'Gêneros e Verbal/Visual',
    description: 'Reconhecer finalidade de gêneros cotidianos e articular texto verbal e não verbal.',
    territory: 'vila',
    classroomActivity: 'Explorar bilhetes reais da escola, convites de aniversário e tirinhas.',
    printableKey: 'generos',
  },
];

export const HYPOTHESIS_LABELS: Record<DiagnosticHypothesis, string> = {
  pre_silabico: 'Pré-silábico',
  silabico_sem_valor: 'Silábico sem valor sonoro',
  silabico_com_valor: 'Silábico com valor sonoro',
  silabico_alfabetico: 'Silábico-alfabético',
  alfabetico: 'Alfabético',
};

export const FLUENCY_LABELS: Record<FluencyLevel, string> = {
  pendente: 'Aguardando escuta da Professora',
  pre_leitor: 'Pré-leitor (em aquisição inicial)',
  leitor_iniciante: 'Leitor Iniciante (silabando / decodificando)',
  leitor_fluente: 'Leitor Fluente (leitura contínua)',
};

export const SONDAGEM_TEMPLATES: {
  bimester: BimesterNumber;
  semanticField: string;
  polissilaba: string;
  trissilaba: string;
  dissilaba: string;
  monossilaba: string;
  sentence: string;
}[] = [
  {
    bimester: 1,
    semanticField: 'Animais',
    polissilaba: 'ELEFANTE',
    trissilaba: 'MACACO',
    dissilaba: 'SAPO',
    monossilaba: 'RÃ',
    sentence: 'O SAPO PULA NO LAGO.',
  },
  {
    bimester: 2,
    semanticField: 'Brinquedos',
    polissilaba: 'BICICLETA',
    trissilaba: 'BONECA',
    dissilaba: 'BOLA',
    monossilaba: 'PÁ',
    sentence: 'A BOLA ROLA NA SALA.',
  },
  {
    bimester: 3,
    semanticField: 'Alimentos',
    polissilaba: 'MELANCIA',
    trissilaba: 'PIPOCA',
    dissilaba: 'UVA',
    monossilaba: 'PÃO',
    sentence: 'ANA COME PIPOCA DOCE.',
  },
  {
    bimester: 4,
    semanticField: 'Natureza',
    polissilaba: 'BORBOLETA',
    trissilaba: 'ÁRVORE',
    dissilaba: 'FLOR',
    monossilaba: 'SOL',
    sentence: 'O SOL BRILHA NA FLOR.',
  },
];

export type DescriptorMastery = 'consolidado' | 'desenvolvimento' | 'atencao' | 'pendente';

export function computeStudentDescriptorMastery(
  student: StudentProfile,
  logs: AttemptLog[],
  surveys: DiagnosticSurvey[]
): Record<SaebDescriptorCode, DescriptorMastery> {
  const sLogs = logs.filter((l) => l.studentId === student.id);
  const sSurveys = surveys.filter((s) => s.studentId === student.id);
  const latestSurvey = sSurveys[sSurveys.length - 1];

  const result = {} as Record<SaebDescriptorCode, DescriptorMastery>;

  for (const desc of SAEB_DESCRIPTORS_1ANO) {
    const tLogs = sLogs.filter((l) => l.territory === desc.territory);
    const hasExplicitMiss = tLogs.some((l) =>
      l.missedTopics.some((topic) => topic.includes(desc.code))
    );

    if (tLogs.length > 0) {
      const totalQ = tLogs.reduce((acc, l) => acc + l.totalQuestions, 0);
      const totalS = tLogs.reduce((acc, l) => acc + l.score, 0);
      const pct = totalQ > 0 ? Math.round((totalS / totalQ) * 100) : 0;

      if (hasExplicitMiss && pct < 80) {
        result[desc.code] = 'atencao';
      } else if (pct >= 80) {
        result[desc.code] = 'consolidado';
      } else if (pct >= 55) {
        result[desc.code] = 'desenvolvimento';
      } else {
        result[desc.code] = 'atencao';
      }
      continue;
    }

    // Fallback softly to worldStars or latest diagnostic hypothesis
    const worldPts = student.worldStars[desc.territory] || 0;
    if (worldPts >= 6) {
      result[desc.code] = 'consolidado';
    } else if (worldPts > 0) {
      result[desc.code] = 'desenvolvimento';
    } else if (latestSurvey?.hypothesis === 'alfabetico' && desc.bimester <= 2) {
      result[desc.code] = 'consolidado';
    } else {
      result[desc.code] = 'pendente';
    }
  }

  return result;
}

export interface ProductiveGroup {
  id: string;
  title: string;
  focusDescriptors: string;
  students: StudentProfile[];
  activityIdea: string;
  tone: 'rose' | 'amber' | 'emerald';
}

export function buildProductiveGroups(
  students: StudentProfile[],
  logs: AttemptLog[],
  surveys: DiagnosticSurvey[]
): ProductiveGroup[] {
  const groupBase: StudentProfile[] = [];
  const groupMiddle: StudentProfile[] = [];
  const groupAdvanced: StudentProfile[] = [];

  for (const st of students) {
    const mastery = computeStudentDescriptorMastery(st, logs, surveys);
    const earlyNeeds =
      st.phase === 'pre_silabico' ||
      mastery.H01 === 'atencao' ||
      mastery.H02 === 'atencao' ||
      mastery.H05 === 'atencao';

    const advancedReady =
      st.phase === 'alfabetico' ||
      (mastery.H06 === 'consolidado' && mastery.H07 === 'consolidado');

    if (earlyNeeds) {
      groupBase.push(st);
    } else if (advancedReady) {
      groupAdvanced.push(st);
    } else {
      groupMiddle.push(st);
    }
  }

  return [
    {
      id: 'g-base',
      title: 'Grupo 1 — Consciência Fonológica e Letras',
      focusDescriptors: 'H01 • H02 • H03 • H05 (Ciclo I)',
      students: groupBase,
      activityIdea:
        'Explorar o Quadro Fônico com pistas de boquinha, Caixa de Rimas concreta e missão Detetive das Letras em CAIXA ALTA.',
      tone: 'rose',
    },
    {
      id: 'g-meio',
      title: 'Grupo 2 — Sílabas, Pares Mínimos e Construção',
      focusDescriptors: 'H06 • H07 • H04 (Ciclo II)',
      students: groupMiddle,
      activityIdea:
        'Alfabeto móvel para troca de fonema inicial (PATO→GATO), Caderno de Leitura do 2º/3º bimestre e Tesourinha das Frases.',
      tone: 'amber',
    },
    {
      id: 'g-avancado',
      title: 'Grupo 3 — Sílabas Complexas, Gêneros e Fluência',
      focusDescriptors: 'H08 • H09 • H10 • H11 (Ciclo III → SAEB)',
      students: groupAdvanced,
      activityIdea:
        'Leitura em voz alta gravada (Fluência), leitura de tirinhas/bilhetes na Vila das Histórias e desafio de Palavras de Monstrinho.',
      tone: 'emerald',
    },
  ];
}

export interface FamilyTip {
  emoji: string;
  title: string;
  body: string;
}

export function getFamilyTipsForPhase(phase: LiteracyPhase): FamilyTip[] {
  if (phase === 'pre_silabico') {
    return [
      {
        emoji: '🗣️',
        title: 'Fale o SOM da letra, não apenas o nome',
        body: 'No Método Fônico, ajude a criança a ouvir "ssss" (cobrinha) para S e "ffff" (ventinho) para F. Abra o Quadro Fônico juntos por 3 minutos!',
      },
      {
        emoji: '🎵',
        title: 'Brinque de rimas no caminho da escola',
        body: 'Pergunte "O que rima com GATO? PATO! E com BOLA? MOLA!". Brincar com os sons acelera muito a alfabetização.',
      },
      {
        emoji: '🔤',
        title: 'Ative "CAIXA ALTA" no botão Inclusão',
        body: 'Para quem está começando, letras maiúsculas (BOLA, SAPO) facilitam o reconhecimento visual sem cansar a criança.',
      },
    ];
  }

  if (phase === 'silabico') {
    return [
      {
        emoji: '👏',
        title: 'Bata palmas para cada pedacinho',
        body: 'Peça para falar devagar batendo palmas: SA-PO (2 palmas), PI-PO-CA (3 palmas). Depois joguem juntos a Ilha das Sílabas!',
      },
      {
        emoji: '📓',
        title: 'Rotina leve de 5 minutos no Caderno',
        body: 'Leiam 5 a 10 palavras do Caderno de Leitura sem pressa. Elogie cada tentativa — errar faz parte de descobrir os sons.',
      },
      {
        emoji: '🎙️',
        title: 'Grave a leitura para a Professora Kátia',
        body: 'As crianças adoram ouvir a própria voz! Gravem uma leitura curtinha para a professora acompanhar a evolução.',
      },
    ];
  }

  return [
    {
      emoji: '✂️',
      title: 'Observe os espaços entre as palavras',
      body: 'Ao ler frases no Trem das Frases ou em livros infantis, passe o dedinho mostrando onde termina uma palavra e começa a próxima.',
    },
    {
      emoji: '📖',
      title: 'Converse sobre o texto lido',
      body: 'Depois de ler um bilhete, convite ou historinha na Vila das Histórias, pergunte: "Quem estava lá? O que aconteceu primeiro?".',
    },
    {
      emoji: '🎙️',
      title: 'Treine leitura em voz alta com calma',
      body: 'Use o gravador de leitura do Caderno para praticar ritmo e entonação — sem cronômetro e comemorando cada conquista!',
    },
  ];
}
