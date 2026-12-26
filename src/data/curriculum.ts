import type {
  AttemptLog,
  LiteracyPhase,
  MarketItem,
  ReadingNotebookDay,
  StudentProfile,
  TerritoryId,
  TerritoryMeta,
} from '../types/alfamundo';

export const TERRITORIES: TerritoryMeta[] = [
  {
    id: 'floresta',
    order: 1,
    title: 'Floresta das Letras',
    subtitle: 'Reconhecimento de letras e sons.',
    emoji: '🔤',
    bnccCode: 'EF01LP04 / EF01LP07',
    bnccDescription:
      'Distinguir as letras do alfabeto e relacionar fonemas à sua representação escrita.',
    accentBg: 'bg-emerald-500',
    accentBorder: 'border-emerald-300',
    accentText: 'text-emerald-700',
    badgeName: 'Guardião das Letras',
    badgeEmoji: '🌿',
    missionTitle: 'Missão: Explorando as Letras',
  },
  {
    id: 'ilha',
    order: 2,
    title: 'Ilha das Sílabas',
    subtitle: 'Formação e combinação de sílabas.',
    emoji: '🧩',
    bnccCode: 'EF01LP06 / EF01LP08',
    bnccDescription:
      'Segmentar oralmente palavras em sílabas e relacionar elementos sonoros com sílabas escritas.',
    accentBg: 'bg-sky-500',
    accentBorder: 'border-sky-300',
    accentText: 'text-sky-700',
    badgeName: 'Navegador das Sílabas',
    badgeEmoji: '🏝️',
    missionTitle: 'Missão: Descobrindo as Sílabas',
  },
  {
    id: 'reino',
    order: 3,
    title: 'Reino das Palavras',
    subtitle: 'Leitura e escrita de palavras.',
    emoji: '🏰',
    bnccCode: 'EF01LP05 / EF01LP09',
    bnccDescription:
      'Reconhecer o sistema de escrita alfabética e construir palavras combinando sílabas.',
    accentBg: 'bg-violet-500',
    accentBorder: 'border-violet-300',
    accentText: 'text-violet-700',
    badgeName: 'Construtor de Palavras',
    badgeEmoji: '👑',
    missionTitle: 'Missão: Montando Palavras',
  },
  {
    id: 'trem',
    order: 4,
    title: 'Trem das Frases',
    subtitle: 'Organização e leitura de frases.',
    emoji: '🚂',
    bnccCode: 'EF01LP12 / EF01LP02',
    bnccDescription:
      'Reconhecer a separação das palavras na escrita por espaços em branco e estruturar frases.',
    accentBg: 'bg-amber-500',
    accentBorder: 'border-amber-300',
    accentText: 'text-amber-700',
    badgeName: 'Maquinista das Frases',
    badgeEmoji: '🎫',
    missionTitle: 'Missão: Vagões em Ordem',
  },
  {
    id: 'vila',
    order: 5,
    title: 'Vila das Histórias',
    subtitle: 'Leitura e compreensão de textos.',
    emoji: '📚',
    bnccCode: 'EF12LP04 / EF01LP16',
    bnccDescription:
      'Ler e compreender pequenos textos narrativos e identificar personagens, ações e sentidos.',
    accentBg: 'bg-rose-500',
    accentBorder: 'border-rose-300',
    accentText: 'text-rose-700',
    badgeName: 'Contador de Histórias',
    badgeEmoji: '📖',
    missionTitle: 'Missão: Pequenas Histórias',
  },
  {
    id: 'castelo',
    order: 6,
    title: 'Castelo dos Leitores',
    subtitle: 'Conquistas e desafios individuais.',
    emoji: '🏆',
    bnccCode: 'EF01LP01 / EF12LP01',
    bnccDescription:
      'Ler palavras novas com precisão e consolidar autonomia leitora com desafios adaptativos.',
    accentBg: 'bg-orange-500',
    accentBorder: 'border-orange-300',
    accentText: 'text-orange-700',
    badgeName: 'Mestre Leitor',
    badgeEmoji: '🏆',
    missionTitle: 'Missão: Grande Desafio do Castelo',
  },
];

export const TERRITORY_MAP: Record<TerritoryId, TerritoryMeta> = TERRITORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<TerritoryId, TerritoryMeta>
);

export const PHASE_LABELS: Record<LiteracyPhase, string> = {
  pre_silabico: 'Pré-silábico',
  silabico: 'Silábico',
  silabico_alfabetico: 'Silábico-alfabético',
  alfabetico: 'Alfabético',
};

export interface ChoiceQuestion {
  kind: 'choice';
  id: string;
  territory: TerritoryId;
  difficulty: 1 | 2 | 3;
  prompt: string;
  spokenPrompt: string;
  promptKey?: string;
  emoji: string;
  word: string;
  hint: string;
  options: string[];
  correctAnswer: string;
  topicTag: string;
}

export interface WordBuildQuestion {
  kind: 'word_build';
  id: string;
  territory: TerritoryId;
  difficulty: 1 | 2 | 3;
  prompt: string;
  spokenPrompt: string;
  promptKey?: string;
  emoji: string;
  word: string;
  syllables: string[];
  distractors: string[];
  hint: string;
  topicTag: string;
}

export interface SentenceTrainQuestion {
  kind: 'sentence_train';
  id: string;
  territory: TerritoryId;
  difficulty: 1 | 2 | 3;
  prompt: string;
  spokenPrompt: string;
  emoji: string;
  words: string[];
  hint: string;
  topicTag: string;
}

export interface StoryQuestion {
  kind: 'story';
  id: string;
  territory: TerritoryId;
  difficulty: 1 | 2 | 3;
  title: string;
  emoji: string;
  sentences: string[];
  question: string;
  options: string[];
  correctAnswer: string;
  hint: string;
  topicTag: string;
}

export type MissionQuestion =
  | ChoiceQuestion
  | WordBuildQuestion
  | SentenceTrainQuestion
  | StoryQuestion;

export const LETTER_QUESTIONS: ChoiceQuestion[] = [
  {
    kind: 'choice',
    id: 'fl-1',
    territory: 'floresta',
    difficulty: 1,
    prompt: 'Com qual letra começa?',
    spokenPrompt: 'Com qual letra começa a palavra Abelha?',
    promptKey: 'word_abelha',
    emoji: '🐝',
    word: 'ABELHA',
    hint: 'Escute o primeiro som bem aberto: A-be-lha!',
    options: ['A', 'E', 'O'],
    correctAnswer: 'A',
    topicTag: 'Vogal A',
  },
  {
    kind: 'choice',
    id: 'fl-2',
    territory: 'floresta',
    difficulty: 1,
    prompt: 'Com qual letra começa?',
    spokenPrompt: 'Com qual letra começa a palavra Elefante?',
    promptKey: 'word_elefante',
    emoji: '🐘',
    word: 'ELEFANTE',
    hint: 'Começa com a vogal do som É ou Ê: E-le-fan-te!',
    options: ['I', 'E', 'U'],
    correctAnswer: 'E',
    topicTag: 'Vogal E',
  },
  {
    kind: 'choice',
    id: 'fl-3',
    territory: 'floresta',
    difficulty: 1,
    prompt: 'Com qual letra começa?',
    spokenPrompt: 'Com qual letra começa a palavra Uva?',
    promptKey: 'word_uva',
    emoji: '🍇',
    word: 'UVA',
    hint: 'Faz biquinho para falar: U-va!',
    options: ['A', 'O', 'U'],
    correctAnswer: 'U',
    topicTag: 'Vogal U',
  },
  {
    kind: 'choice',
    id: 'fl-4',
    territory: 'floresta',
    difficulty: 1,
    prompt: 'Com qual letra começa?',
    spokenPrompt: 'Com qual letra começa a palavra Bola?',
    promptKey: 'word_bola',
    emoji: '⚽',
    word: 'BOLA',
    hint: 'Junta os lábios para começar: B-o-la!',
    options: ['B', 'P', 'M'],
    correctAnswer: 'B',
    topicTag: 'Letra B',
  },
  {
    kind: 'choice',
    id: 'fl-5',
    territory: 'floresta',
    difficulty: 1,
    prompt: 'Com qual letra começa?',
    spokenPrompt: 'Com qual letra começa a palavra Sapo?',
    promptKey: 'word_sapo',
    emoji: '🐸',
    word: 'SAPO',
    hint: 'Começa com o som de cobrinha: Sss-a-po!',
    options: ['S', 'M', 'L'],
    correctAnswer: 'S',
    topicTag: 'Letra S',
  },
  {
    kind: 'choice',
    id: 'fl-6',
    territory: 'floresta',
    difficulty: 2,
    prompt: 'Com qual letra começa?',
    spokenPrompt: 'Com qual letra começa a palavra Foca?',
    promptKey: 'word_foca',
    emoji: '🦭',
    word: 'FOCA',
    hint: 'Assopra suave nos dentes: Fff-o-ca!',
    options: ['V', 'F', 'P'],
    correctAnswer: 'F',
    topicTag: 'Letra F',
  },
  {
    kind: 'choice',
    id: 'fl-7',
    territory: 'floresta',
    difficulty: 2,
    prompt: 'Com qual letra começa?',
    spokenPrompt: 'Com qual letra começa a palavra Gato?',
    promptKey: 'word_gato',
    emoji: '🐱',
    word: 'GATO',
    hint: 'Começa com a letra G de Gato!',
    options: ['C', 'G', 'D'],
    correctAnswer: 'G',
    topicTag: 'Letra G',
  },
  {
    kind: 'choice',
    id: 'fl-8',
    territory: 'floresta',
    difficulty: 3,
    prompt: 'Com qual letra começa?',
    spokenPrompt: 'Com qual letra começa a palavra Jacaré?',
    promptKey: 'word_jacare',
    emoji: '🐊',
    word: 'JACARÉ',
    hint: 'O som inicial é J de Ja-ca-ré!',
    options: ['J', 'Z', 'G'],
    correctAnswer: 'J',
    topicTag: 'Letra J',
  },
];

export const SYLLABLE_QUESTIONS: ChoiceQuestion[] = [
  {
    kind: 'choice',
    id: 'il-1',
    territory: 'ilha',
    difficulty: 1,
    prompt: 'Com qual sílaba começa?',
    spokenPrompt: 'Com qual sílaba começa a palavra Sapo?',
    promptKey: 'word_sapo',
    emoji: '🐸',
    word: 'SAPO',
    hint: 'Bata palmas: SA - PO! A primeira sílaba é SA.',
    options: ['SA', 'PA', 'MA'],
    correctAnswer: 'SA',
    topicTag: 'Sílaba SA',
  },
  {
    kind: 'choice',
    id: 'il-2',
    territory: 'ilha',
    difficulty: 1,
    prompt: 'Com qual sílaba começa?',
    spokenPrompt: 'Com qual sílaba começa a palavra Bola?',
    promptKey: 'word_bola',
    emoji: '⚽',
    word: 'BOLA',
    hint: 'Bata palmas: BO - LA! Começa com BO.',
    options: ['BA', 'BO', 'LA'],
    correctAnswer: 'BO',
    topicTag: 'Sílaba BO',
  },
  {
    kind: 'choice',
    id: 'il-3',
    territory: 'ilha',
    difficulty: 1,
    prompt: 'Com qual sílaba começa?',
    spokenPrompt: 'Com qual sílaba começa a palavra Casa?',
    promptKey: 'word_casa',
    emoji: '🏠',
    word: 'CASA',
    hint: 'Ouça devagar: CA - SA!',
    options: ['CA', 'CO', 'SA'],
    correctAnswer: 'CA',
    topicTag: 'Sílaba CA',
  },
  {
    kind: 'choice',
    id: 'il-4',
    territory: 'ilha',
    difficulty: 1,
    prompt: 'Com qual sílaba começa?',
    spokenPrompt: 'Com qual sílaba começa a palavra Pato?',
    promptKey: 'word_pato',
    emoji: '🦆',
    word: 'PATO',
    hint: 'Separe em pedacinhos: PA - TO!',
    options: ['BA', 'PA', 'TA'],
    correctAnswer: 'PA',
    topicTag: 'Sílaba PA',
  },
  {
    kind: 'choice',
    id: 'il-5',
    territory: 'ilha',
    difficulty: 1,
    prompt: 'Com qual sílaba começa?',
    spokenPrompt: 'Com qual sílaba começa a palavra Mala?',
    promptKey: 'word_mala',
    emoji: '🧳',
    word: 'MALA',
    hint: 'Fale bem devagar: MA - LA!',
    options: ['NA', 'MA', 'LA'],
    correctAnswer: 'MA',
    topicTag: 'Sílaba MA',
  },
  {
    kind: 'choice',
    id: 'il-6',
    territory: 'ilha',
    difficulty: 2,
    prompt: 'Com qual sílaba começa?',
    spokenPrompt: 'Com qual sílaba começa a palavra Foca?',
    promptKey: 'word_foca',
    emoji: '🦭',
    word: 'FOCA',
    hint: 'O primeiro pedacinho é FO de FO - CA!',
    options: ['FO', 'VO', 'FA'],
    correctAnswer: 'FO',
    topicTag: 'Sílaba FO',
  },
  {
    kind: 'choice',
    id: 'il-7',
    territory: 'ilha',
    difficulty: 2,
    prompt: 'Com qual sílaba começa?',
    spokenPrompt: 'Com qual sílaba começa a palavra Vela?',
    promptKey: 'word_vela',
    emoji: '🕯️',
    word: 'VELA',
    hint: 'Separe comigo: VE - LA!',
    options: ['FE', 'VE', 'LA'],
    correctAnswer: 'VE',
    topicTag: 'Sílaba VE',
  },
  {
    kind: 'choice',
    id: 'il-8',
    territory: 'ilha',
    difficulty: 3,
    prompt: 'Qual sílaba completa a palavra BA _ NA?',
    spokenPrompt: 'Qual sílaba está no meio da palavra Banana?',
    promptKey: 'word_banana',
    emoji: '🍌',
    word: 'BANANA',
    hint: 'Fale nos dedinhos: BA - NA - NA!',
    options: ['MA', 'NA', 'LA'],
    correctAnswer: 'NA',
    topicTag: 'Sílaba medial NA',
  },
];

export const WORD_BUILD_QUESTIONS: WordBuildQuestion[] = [
  {
    kind: 'word_build',
    id: 're-1',
    territory: 'reino',
    difficulty: 1,
    prompt: 'Monte a palavra tocando nas sílabas na ordem certa:',
    spokenPrompt: 'Monte a palavra Sapo usando as sílabas.',
    promptKey: 'word_sapo',
    emoji: '🐸',
    word: 'SAPO',
    syllables: ['SA', 'PO'],
    distractors: ['MA', 'LA'],
    hint: 'Primeiro SA, depois PO!',
    topicTag: 'Palavra SAPO',
  },
  {
    kind: 'word_build',
    id: 're-2',
    territory: 'reino',
    difficulty: 1,
    prompt: 'Monte a palavra tocando nas sílabas na ordem certa:',
    spokenPrompt: 'Monte a palavra Bola usando as sílabas.',
    promptKey: 'word_bola',
    emoji: '⚽',
    word: 'BOLA',
    syllables: ['BO', 'LA'],
    distractors: ['PA', 'TO'],
    hint: 'Começa com BO e termina com LA.',
    topicTag: 'Palavra BOLA',
  },
  {
    kind: 'word_build',
    id: 're-3',
    territory: 'reino',
    difficulty: 1,
    prompt: 'Monte a palavra tocando nas sílabas na ordem certa:',
    spokenPrompt: 'Monte a palavra Pato usando as sílabas.',
    promptKey: 'word_pato',
    emoji: '🦆',
    word: 'PATO',
    syllables: ['PA', 'TO'],
    distractors: ['GA', 'CA'],
    hint: 'Junte PA com TO!',
    topicTag: 'Palavra PATO',
  },
  {
    kind: 'word_build',
    id: 're-4',
    territory: 'reino',
    difficulty: 2,
    prompt: 'Monte a palavra tocando nas sílabas na ordem certa:',
    spokenPrompt: 'Monte a palavra Pipoca usando as sílabas.',
    promptKey: 'word_pipoca',
    emoji: '🍿',
    word: 'PIPOCA',
    syllables: ['PI', 'PO', 'CA'],
    distractors: ['BA'],
    hint: 'São três pedacinhos: PI - PO - CA!',
    topicTag: 'Trissílaba PIPOCA',
  },
  {
    kind: 'word_build',
    id: 're-5',
    territory: 'reino',
    difficulty: 2,
    prompt: 'Monte a palavra tocando nas sílabas na ordem certa:',
    spokenPrompt: 'Monte a palavra Panela usando as sílabas.',
    promptKey: 'word_panela',
    emoji: '🍲',
    word: 'PANELA',
    syllables: ['PA', 'NE', 'LA'],
    distractors: ['BO'],
    hint: 'Conte três palmas: PA - NE - LA!',
    topicTag: 'Trissílaba PANELA',
  },
  {
    kind: 'word_build',
    id: 're-6',
    territory: 'reino',
    difficulty: 3,
    prompt: 'Monte a palavra tocando nas sílabas na ordem certa:',
    spokenPrompt: 'Monte a palavra Cavalo usando as sílabas.',
    promptKey: 'word_cavalo',
    emoji: '🐴',
    word: 'CAVALO',
    syllables: ['CA', 'VA', 'LO'],
    distractors: ['FA', 'TO'],
    hint: 'Ouça cada pedaço: CA - VA - LO!',
    topicTag: 'Trissílaba CAVALO',
  },
];

export const SENTENCE_QUESTIONS: SentenceTrainQuestion[] = [
  {
    kind: 'sentence_train',
    id: 'tr-1',
    territory: 'trem',
    difficulty: 1,
    prompt: 'Coloque os vagões na ordem para formar a frase:',
    spokenPrompt: 'Organize a frase: O sapo pula.',
    emoji: '🐸',
    words: ['O', 'SAPO', 'PULA'],
    hint: 'Começa com O, depois quem é o animal, e o que ele faz!',
    topicTag: 'Frase simples (3 palavras)',
  },
  {
    kind: 'sentence_train',
    id: 'tr-2',
    territory: 'trem',
    difficulty: 1,
    prompt: 'Coloque os vagões na ordem para formar a frase:',
    spokenPrompt: 'Organize a frase: A bola rola.',
    emoji: '⚽',
    words: ['A', 'BOLA', 'ROLA'],
    hint: 'A frase fala sobre A BOLA...',
    topicTag: 'Frase simples (3 palavras)',
  },
  {
    kind: 'sentence_train',
    id: 'tr-3',
    territory: 'trem',
    difficulty: 2,
    prompt: 'Coloque os vagões na ordem para formar a frase:',
    spokenPrompt: 'Organize a frase: O gato bebe leite.',
    emoji: '🐱',
    words: ['O', 'GATO', 'BEBE', 'LEITE'],
    hint: 'Quem bebe? O GATO. O que ele bebe? LEITE!',
    topicTag: 'Frase com complemento',
  },
  {
    kind: 'sentence_train',
    id: 'tr-4',
    territory: 'trem',
    difficulty: 2,
    prompt: 'Coloque os vagões na ordem para formar a frase:',
    spokenPrompt: 'Organize a frase: Ana lê o livro.',
    emoji: '📖',
    words: ['ANA', 'LÊ', 'O', 'LIVRO'],
    hint: 'Começa com o nome da menina: ANA...',
    topicTag: 'Frase sobre leitura',
  },
  {
    kind: 'sentence_train',
    id: 'tr-5',
    territory: 'trem',
    difficulty: 3,
    prompt: 'Coloque os vagões na ordem para formar a frase:',
    spokenPrompt: 'Organize a frase: O pato nada no lago.',
    emoji: '🦆',
    words: ['O', 'PATO', 'NADA', 'NO', 'LAGO'],
    hint: 'O PATO faz o quê? NADA NO LAGO!',
    topicTag: 'Frase longa (5 palavras)',
  },
];

export const STORY_QUESTIONS: StoryQuestion[] = [
  {
    kind: 'story',
    id: 'vi-1',
    territory: 'vila',
    difficulty: 1,
    title: 'O Sapo Pepe',
    emoji: '🐸',
    sentences: [
      'Pepe é um sapo verde e alegre.',
      'Ele gosta de pular perto do lago azul.',
      'No lago, Pepe encontrou uma pipa amarela.',
    ],
    question: 'O que o sapo Pepe encontrou no lago?',
    options: ['Uma pipa amarela', 'Uma bola vermelha', 'Um bolo de milho'],
    correctAnswer: 'Uma pipa amarela',
    hint: 'Releia a última frase da história com atenção!',
    topicTag: 'Compreensão literal',
  },
  {
    kind: 'story',
    id: 'vi-2',
    territory: 'vila',
    difficulty: 1,
    title: 'O Caderno de Lili',
    emoji: '📓',
    sentences: [
      'Lili adora abrir seu caderno de leitura todo dia.',
      'Hoje ela leu dez palavras novas para sua avó.',
      'A avó sorriu e deu um abraço bem forte em Lili.',
    ],
    question: 'Para quem Lili leu as dez palavras novas?',
    options: ['Para sua avó', 'Para o gato', 'Para o vizinho'],
    correctAnswer: 'Para sua avó',
    hint: 'Escute novamente a segunda frase da história!',
    topicTag: 'Identificação de personagem',
  },
  {
    kind: 'story',
    id: 'vi-3',
    territory: 'vila',
    difficulty: 2,
    title: 'A Coruja Sofia',
    emoji: '🦉',
    sentences: [
      'Na floresta das letras vive a coruja Sofia.',
      'Todas as noites ela guarda estrelas brilhantes no chapéu.',
      'Sofia ajuda as crianças a descobrir o som de cada sílaba.',
    ],
    question: 'Onde a coruja Sofia guarda as estrelas brilhantes?',
    options: ['No chapéu', 'Na mala', 'No barco'],
    correctAnswer: 'No chapéu',
    hint: 'A pista está bem no meio da história!',
    topicTag: 'Localização de informação',
  },
  {
    kind: 'story',
    id: 'vi-4',
    territory: 'vila',
    difficulty: 2,
    title: 'O Trem das Cores',
    emoji: '🚂',
    sentences: [
      'O trem colorido saiu cedinho da estação.',
      'No primeiro vagão iam livros de poemas.',
      'No segundo vagão viajavam letras cantando bem alto.',
    ],
    question: 'O que ia no primeiro vagão do trem?',
    options: ['Livros de poemas', 'Bananas maduras', 'Sapos pulando'],
    correctAnswer: 'Livros de poemas',
    hint: 'Volte na segunda frase: "No primeiro vagão iam..."',
    topicTag: 'Sequência narrativa',
  },
];

export function buildMissionQuestions(
  territory: TerritoryId,
  difficultyLevel: 1 | 2 | 3,
  recentLogs: AttemptLog[]
): MissionQuestion[] {
  const missedSet = new Set(recentLogs.flatMap((l) => l.missedTopics));

  const prioritize = <T extends { difficulty: 1 | 2 | 3; topicTag: string }>(pool: T[], count: number): T[] => {
    const scored = [...pool].sort((a, b) => {
      const aMissed = missedSet.has(a.topicTag) ? -2 : 0;
      const bMissed = missedSet.has(b.topicTag) ? -2 : 0;
      const aDist = Math.abs(a.difficulty - difficultyLevel);
      const bDist = Math.abs(b.difficulty - difficultyLevel);
      return aMissed + aDist - (bMissed + bDist);
    });
    return scored.slice(0, Math.min(count, scored.length));
  };

  if (territory === 'floresta') {
    return prioritize(LETTER_QUESTIONS, 5);
  }
  if (territory === 'ilha') {
    // Always keep SAPO (the proposal's iconic demo) first on level 1/2
    const rest = prioritize(SYLLABLE_QUESTIONS.slice(1), 4);
    return [SYLLABLE_QUESTIONS[0], ...rest];
  }
  if (territory === 'reino') {
    return prioritize(WORD_BUILD_QUESTIONS, 5);
  }
  if (territory === 'trem') {
    return prioritize(SENTENCE_QUESTIONS, 4);
  }
  if (territory === 'vila') {
    return prioritize(STORY_QUESTIONS, 3);
  }

  // Castelo dos Leitores: adaptive mixed grand challenge across all skills
  return [
    ...prioritize(LETTER_QUESTIONS, 1),
    ...prioritize(SYLLABLE_QUESTIONS, 1),
    ...prioritize(WORD_BUILD_QUESTIONS, 1),
    ...prioritize(SENTENCE_QUESTIONS, 1),
    ...prioritize(STORY_QUESTIONS, 1),
  ];
}

export const READING_NOTEBOOK_DAYS: ReadingNotebookDay[] = [
  {
    id: 'dia-animais',
    title: 'Caderno 1 — Animais Amigos',
    subtitle: '10 palavras diárias com sílabas simples',
    words: [
      { word: 'SAPO', syllables: ['SA', 'PO'], emoji: '🐸', tip: 'Duas sílabas simples: SA + PO', promptKey: 'word_sapo' },
      { word: 'PATO', syllables: ['PA', 'TO'], emoji: '🦆', tip: 'Começa com PA de panela', promptKey: 'word_pato' },
      { word: 'GATO', syllables: ['GA', 'TO'], emoji: '🐱', tip: 'Rima com PATO!', promptKey: 'word_gato' },
      { word: 'FOCA', syllables: ['FO', 'CA'], emoji: '🦭', tip: 'Começa com FO', promptKey: 'word_foca' },
      { word: 'VACA', syllables: ['VA', 'CA'], emoji: '🐄', tip: 'Termina com CA como FOCA', promptKey: 'word_vaca' },
      { word: 'LOBO', syllables: ['LO', 'BO'], emoji: '🐺', tip: 'Duas sílabas com a vogal O', promptKey: 'word_lobo' },
      { word: 'TATU', syllables: ['TA', 'TU'], emoji: '🦔', tip: 'Repete a letra T: TA + TU', promptKey: 'word_tatu' },
      { word: 'MACACO', syllables: ['MA', 'CA', 'CO'], emoji: '🐒', tip: 'Três sílabas divertidas!', promptKey: 'word_macaco' },
      { word: 'CAVALO', syllables: ['CA', 'VA', 'LO'], emoji: '🐴', tip: 'Três palmas: CA - VA - LO', promptKey: 'word_cavalo' },
      { word: 'TUCANO', syllables: ['TU', 'CA', 'NO'], emoji: '🦜', tip: 'Começa com TU de tatu', promptKey: 'word_tucano' },
    ],
  },
  {
    id: 'dia-casa-escola',
    title: 'Caderno 2 — Casa e Escola',
    subtitle: '10 palavras do cotidiano escolar',
    words: [
      { word: 'CASA', syllables: ['CA', 'SA'], emoji: '🏠', tip: 'Duas sílabas: CA + SA', promptKey: 'word_casa' },
      { word: 'BOLA', syllables: ['BO', 'LA'], emoji: '⚽', tip: 'Começa com BO', promptKey: 'word_bola' },
      { word: 'MALA', syllables: ['MA', 'LA'], emoji: '🧳', tip: 'Rima com SALA e BOLA (LA)', promptKey: 'word_mala' },
      { word: 'VELA', syllables: ['VE', 'LA'], emoji: '🕯️', tip: 'Começa com VE', promptKey: 'word_vela' },
      { word: 'DADO', syllables: ['DA', 'DO'], emoji: '🎲', tip: 'Repete a letra D: DA + DO', promptKey: 'word_dado' },
      { word: 'PIPA', syllables: ['PI', 'PA'], emoji: '🪁', tip: 'Começa com PI e termina com PA', promptKey: 'word_pipa' },
      { word: 'LÁPIS', syllables: ['LÁ', 'PIS'], emoji: '✏️', tip: 'Ferramenta de escrever!', promptKey: 'word_lapis' },
      { word: 'PANELA', syllables: ['PA', 'NE', 'LA'], emoji: '🍲', tip: 'Três sílabas: PA - NE - LA', promptKey: 'word_panela' },
      { word: 'BONECA', syllables: ['BO', 'NE', 'CA'], emoji: '🪆', tip: 'Começa com BO de bola', promptKey: 'word_boneca' },
      { word: 'PIPOCA', syllables: ['PI', 'PO', 'CA'], emoji: '🍿', tip: 'Três sílabas: PI - PO - CA', promptKey: 'word_pipoca' },
    ],
  },
  {
    id: 'dia-natureza',
    title: 'Caderno 3 — Natureza e Frutas',
    subtitle: '10 palavras para ampliar o vocabulário',
    words: [
      { word: 'LUA', syllables: ['LU', 'A'], emoji: '🌙', tip: 'Termina com a vogal A', promptKey: 'word_lua' },
      { word: 'SOL', syllables: ['SOL'], emoji: '☀️', tip: 'Uma única sílaba forte!', promptKey: 'word_sol' },
      { word: 'UVA', syllables: ['U', 'VA'], emoji: '🍇', tip: 'Começa com a vogal U', promptKey: 'word_uva' },
      { word: 'PERA', syllables: ['PE', 'RA'], emoji: '🍐', tip: 'Duas sílabas: PE + RA', promptKey: 'word_pera' },
      { word: 'MATA', syllables: ['MA', 'TA'], emoji: '🌳', tip: 'Começa com MA de mala', promptKey: 'word_mata' },
      { word: 'LAGO', syllables: ['LA', 'GO'], emoji: '🏞️', tip: 'Onde o sapo pula!', promptKey: 'word_lago' },
      { word: 'BANANA', syllables: ['BA', 'NA', 'NA'], emoji: '🍌', tip: 'Três sílabas com NA repetido', promptKey: 'word_banana' },
      { word: 'TOMATE', syllables: ['TO', 'MA', 'TE'], emoji: '🍅', tip: 'Três palmas: TO - MA - TE', promptKey: 'word_tomate' },
      { word: 'MENINA', syllables: ['ME', 'NI', 'NA'], emoji: '👧', tip: 'Três sílabas: ME - NI - NA', promptKey: 'word_menina' },
      { word: 'ABELHA', syllables: ['A', 'BE', 'LHA'], emoji: '🐝', tip: 'Começa com a vogal A!', promptKey: 'word_abelha' },
    ],
  },
];

export const MARKET_ITEMS: MarketItem[] = [
  {
    id: 'avatar_coruja',
    name: 'Corujinha Sábia',
    category: 'avatar',
    emoji: '🦉',
    price: 0,
    description: 'Companheira inicial do AlfaMundo.',
  },
  {
    id: 'avatar_sapo',
    name: 'Sapinho Pepe',
    category: 'avatar',
    emoji: '🐸',
    price: 6,
    description: 'Adora pular pelas sílabas da ilha!',
  },
  {
    id: 'avatar_raposa',
    name: 'Raposa Leitora',
    category: 'avatar',
    emoji: '🦊',
    price: 10,
    description: 'Exploradora rápida do Reino das Palavras.',
  },
  {
    id: 'avatar_astronauta',
    name: 'Astronauta ABC',
    category: 'avatar',
    emoji: '🧑‍🚀',
    price: 15,
    description: 'Viaja pelo universo inteiro das histórias.',
  },
  {
    id: 'avatar_dragao',
    name: 'Dragãozinho Poeta',
    category: 'avatar',
    emoji: '🐉',
    price: 20,
    description: 'Guardião lendário do Castelo dos Leitores!',
  },
  {
    id: 'adesivo_arcoiris',
    name: 'Adesivo Arco-Íris',
    category: 'adesivo',
    emoji: '🌈',
    price: 5,
    description: 'Enfeite colorido para o Caderno de Leitura.',
  },
  {
    id: 'adesivo_foguete',
    name: 'Adesivo Foguete',
    category: 'adesivo',
    emoji: '🚀',
    price: 8,
    description: 'Mostra que sua leitura está decolando!',
  },
  {
    id: 'adesivo_coroa',
    name: 'Coroa do Leitor',
    category: 'adesivo',
    emoji: '👑',
    price: 12,
    description: 'Selo especial de dedicação nas missões.',
  },
  {
    id: 'adesivo_borboleta',
    name: 'Borboleta Mágica',
    category: 'adesivo',
    emoji: '🦋',
    price: 7,
    description: 'Traz leveza para a Vila das Histórias.',
  },
  {
    id: 'tema_estelar',
    name: 'Medalha Estrela Guia',
    category: 'tema',
    emoji: '🌟',
    price: 14,
    description: 'Brilho especial no perfil do explorador.',
  },
];

export const TEACHER_VOICE_PROMPTS = [
  { key: 'welcome', label: 'Boas-vindas do AlfaMundo', sampleText: 'Olá, explorador! Que alegria ver você no AlfaMundo hoje!' },
  { key: 'praise_correct', label: 'Elogio ao acertar', sampleText: 'Muito bem! Você acertou e ganhou uma estrela!' },
  { key: 'word_sapo', label: 'Palavra: SAPO (Ilha das Sílabas)', sampleText: 'Com qual sílaba começa a palavra Sapo? Sa-po!' },
  { key: 'word_bola', label: 'Palavra: BOLA', sampleText: 'Bola! Bo-la! Com qual pedacinho começa?' },
  { key: 'word_casa', label: 'Palavra: CASA', sampleText: 'Casa! Ca-sa! Ouça bem a primeira sílaba.' },
  { key: 'word_pato', label: 'Palavra: PATO', sampleText: 'Pato! Pa-to! Vamos descobrir juntos!' },
  { key: 'word_pipoca', label: 'Palavra: PIPOCA', sampleText: 'Pipoca! Pi-po-ca! Monte cada sílaba na ordem.' },
];

export const ROADMAP_2027 = [
  { etapa: 'Janeiro', desenvolvimento: 'Criação da identidade visual e do protótipo', status: 'Em andamento no MVP' },
  { etapa: 'Fevereiro', desenvolvimento: 'Jogos de letras, sons e vogais', status: 'Incluído no MVP' },
  { etapa: 'Março', desenvolvimento: 'Aplicação piloto e avaliação diagnóstica', status: 'Pronto para piloto' },
  { etapa: 'Abril e maio', desenvolvimento: 'Jogos de sílabas e palavras', status: 'Incluído no MVP' },
  { etapa: 'Junho e julho', desenvolvimento: 'Leitura de frases e pequenos textos', status: 'Incluído no MVP' },
  { etapa: 'Agosto a outubro', desenvolvimento: 'Ampliação dos jogos e atividades', status: 'Próxima fase' },
  { etapa: 'Novembro', desenvolvimento: 'Avaliação dos resultados', status: 'Painel de métricas pronto' },
  { etapa: 'Dezembro', desenvolvimento: 'Apresentação do projeto às escolas', status: 'Relatórios e BNCC prontos' },
];

export interface InterventionSuggestion {
  territory: TerritoryId;
  bnccCode: string;
  level: 'destaque' | 'atencao' | 'reforco';
  title: string;
  recommendation: string;
}

export function generatePedagogicalInterventions(
  student: StudentProfile,
  logs: AttemptLog[]
): InterventionSuggestion[] {
  const studentLogs = logs.filter((l) => l.studentId === student.id);
  const suggestions: InterventionSuggestion[] = [];

  for (const t of TERRITORIES) {
    const tLogs = studentLogs.filter((l) => l.territory === t.id);
    if (tLogs.length === 0) {
      if (t.order <= 2) {
        suggestions.push({
          territory: t.id,
          bnccCode: t.bnccCode,
          level: 'atencao',
          title: `Iniciar avaliação diagnóstica em ${t.title}`,
          recommendation: `Convidar ${student.name} para a primeira missão em ${t.title} sem pressa e com áudio ativado para mapear consciência fonológica (${t.bnccCode}).`,
        });
      }
      continue;
    }

    const totalQ = tLogs.reduce((acc, item) => acc + item.totalQuestions, 0);
    const totalS = tLogs.reduce((acc, item) => acc + item.score, 0);
    const accuracy = totalQ > 0 ? Math.round((totalS / totalQ) * 100) : 0;
    const recentMissed = Array.from(new Set(tLogs.flatMap((l) => l.missedTopics))).slice(0, 3);

    if (accuracy < 65) {
      suggestions.push({
        territory: t.id,
        bnccCode: t.bnccCode,
        level: 'reforco',
        title: `Reforço pedagógico em ${t.title} (${accuracy}%)`,
        recommendation: `Trabalhar oralmente com palmas e fichas impressas${recentMissed.length ? ` focando em: ${recentMissed.join(', ')}` : ''}. Ative a fala pausada no Modo Inclusivo.`,
      });
    } else if (accuracy < 85) {
      suggestions.push({
        territory: t.id,
        bnccCode: t.bnccCode,
        level: 'atencao',
        title: `Consolidação em ${t.title} (${accuracy}%)`,
        recommendation: `Bom avanço! Repetir a trilha com palavras novas do Caderno de Leitura Diário para consolidar ${t.bnccCode}.`,
      });
    } else {
      suggestions.push({
        territory: t.id,
        bnccCode: t.bnccCode,
        level: 'destaque',
        title: `Domínio consistente em ${t.title} (${accuracy}%)`,
        recommendation: `${student.name} demonstra ótima segurança neste território. Pode avançar para o próximo desafio da trilha!`,
      });
    }
  }

  return suggestions;
}

export function createDemoStudent(): StudentProfile {
  const now = new Date().toISOString();
  return {
    id: 'demo-explorador',
    ownerId: 'demo',
    name: 'Explorador(a)',
    turma: '1º Ano — Piloto',
    phase: 'silabico',
    stars: 8,
    totalStarsEarned: 8,
    avatarId: 'avatar_coruja',
    ownedItems: ['avatar_coruja'],
    badges: [],
    worldStars: {
      floresta: 3,
      ilha: 0,
      reino: 0,
      trem: 0,
      vila: 0,
      castelo: 0,
    },
    difficultyLevel: 1,
    inclusiveSettings: {
      uppercaseOnly: false,
      slowSpeech: false,
      highContrast: false,
      autoRead: true,
    },
    createdAt: now,
    updatedAt: now,
  };
}
