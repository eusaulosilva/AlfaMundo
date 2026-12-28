import type {
  AttemptLog,
  BimesterNumber,
  LiteracyPhase,
  MarketItem,
  PhonemeCard,
  ReadingNotebookDay,
  StudentProfile,
  TerritoryId,
  TerritoryMeta,
} from '../types/alfamundo';

export interface BimesterCoursePlan {
  bimester: BimesterNumber;
  label: string;
  cncaCycle: string;
  title: string;
  phonicSequence: string;
  bnccCodes: string[];
  saebDescriptors: string[];
  goal: string;
}

export const COURSE_PLAN_1ANO: BimesterCoursePlan[] = [
  {
    bimester: 1,
    label: '1º Bimestre',
    cncaCycle: 'Ciclo I (CNCA)',
    title: 'Consciência Fonológica, Vogais e Letras',
    phonicSequence: 'Vogais (A, E, I, O, U) + Encontros Vocálicos (AI, OI, AU, EU, UI)',
    bnccCodes: ['EF01LP01', 'EF01LP02', 'EF01LP04', 'EF01LP05', 'EF01LP10'],
    saebDescriptors: ['H01', 'H02', 'H03', 'H05'],
    goal: 'Distinguir letras de símbolos, reconhecer direção da escrita, identificar rimas e ler encontros vocálicos.',
  },
  {
    bimester: 2,
    label: '2º Bimestre',
    cncaCycle: 'Ciclo II (CNCA)',
    title: 'Consoantes Contínuas e Sílabas Canônicas',
    phonicSequence: 'Consoantes prolongáveis: V, F, S, Z, M, N, L, R (CV)',
    bnccCodes: ['EF01LP06', 'EF01LP07', 'EF01LP08', 'EF01LP11'],
    saebDescriptors: ['H06', 'H07'],
    goal: 'Relacionar fonemas contínuos aos grafemas e ler palavras de sílabas canônicas (inicial, medial e final).',
  },
  {
    bimester: 3,
    label: '3º Bimestre',
    cncaCycle: 'Ciclo II → III (CNCA)',
    title: 'Pares Mínimos, Troca de Letras e Frases',
    phonicSequence: 'Oclusivas e pares surdos/sonoros: P/B, T/D, C/G, J, X',
    bnccCodes: ['EF01LP09', 'EF01LP12', 'EF01LP16', 'EF01LP17'],
    saebDescriptors: ['H04', 'H09', 'H11'],
    goal: 'Discriminar pares mínimos, manipular fonemas, segmentar espaços em frases e ler gêneros cotidianos.',
  },
  {
    bimester: 4,
    label: '4º Bimestre',
    cncaCycle: 'Ciclo III → Ponte SAEB',
    title: 'Sílabas Complexas, Dígrafos e Fluência Leitora',
    phonicSequence: 'Sílabas CVC, CCV e dígrafos: CH, LH, NH, RR, SS, QU/GU',
    bnccCodes: ['EF01LP03', 'EF12LP01', 'EF12LP04', 'EF15LP18'],
    saebDescriptors: ['H08', 'H10', 'H11'],
    goal: 'Ler sílabas não canônicas, localizar informações explícitas, articular texto/imagem e consolidar fluência.',
  },
];

export const TERRITORIES: TerritoryMeta[] = [
  {
    id: 'floresta',
    order: 1,
    title: 'Floresta das Letras',
    subtitle: 'Fonemas, vogais, letras × símbolos e letra maiúscula/minúscula.',
    emoji: '🔤',
    bimesters: [1, 2],
    cncaCycle: 'Ciclo I • 1º–2º Bim',
    bnccCode: 'EF01LP04 / EF01LP07',
    saebDescriptors: 'SAEB/CNCA H01 • H02 • H03',
    phonicFocus: 'Vogais, encontros vocálicos e fonemas puros',
    bnccDescription:
      'Distinguir letras de outros sinais gráficos, reconhecer diferentes formatos de letras e associar fonemas a grafemas.',
    accentBg: 'bg-emerald-500',
    accentBorder: 'border-emerald-300',
    accentText: 'text-emerald-700',
    badgeName: 'Guardião dos Fonemas',
    badgeEmoji: '🌿',
    missionTitle: 'Missão: Detetive das Letras e Sons',
  },
  {
    id: 'ilha',
    order: 2,
    title: 'Ilha das Sílabas',
    subtitle: 'Rimas, aliterações e sílabas inicial, medial e final.',
    emoji: '🧩',
    bimesters: [1, 2],
    cncaCycle: 'Ciclo I–II • 1º–2º Bim',
    bnccCode: 'EF01LP06 / EF01LP08',
    saebDescriptors: 'SAEB/CNCA H05 • H06',
    phonicFocus: 'Consoantes contínuas (V, F, S, Z, M, N, L) e rimas',
    bnccDescription:
      'Identificar rimas, segmentar palavras em sílabas e reconhecer semelhanças sonoras no início, meio e fim.',
    accentBg: 'bg-sky-500',
    accentBorder: 'border-sky-300',
    accentText: 'text-sky-700',
    badgeName: 'Navegador das Sílabas',
    badgeEmoji: '🏝️',
    missionTitle: 'Missão: Descobrindo Sílabas e Rimas',
  },
  {
    id: 'reino',
    order: 3,
    title: 'Reino das Palavras',
    subtitle: 'Pares mínimos (F/V, P/B, T/D), troca de fonemas e sílabas complexas.',
    emoji: '🏰',
    bimesters: [2, 3, 4],
    cncaCycle: 'Ciclo II–III • 2º–4º Bim',
    bnccCode: 'EF01LP05 / EF01LP09',
    saebDescriptors: 'SAEB/CNCA H07 • H08',
    phonicFocus: 'Pares surdos/sonoros, troca de 1 letra e CVC/CCV/dígrafos',
    bnccDescription:
      'Comparar palavras pela troca de fonemas iniciais e ler/montar palavras com sílabas canônicas e não canônicas.',
    accentBg: 'bg-violet-500',
    accentBorder: 'border-violet-300',
    accentText: 'text-violet-700',
    badgeName: 'Construtor de Palavras',
    badgeEmoji: '👑',
    missionTitle: 'Missão: Oficina Fônica de Palavras',
  },
  {
    id: 'trem',
    order: 4,
    title: 'Trem das Frases',
    subtitle: 'Tesourinha dos espaços entre palavras e organização de frases.',
    emoji: '🚂',
    bimesters: [3, 4],
    cncaCycle: 'Ciclo II–III • 3º–4º Bim',
    bnccCode: 'EF01LP12 / EF01LP02',
    saebDescriptors: 'SAEB/CNCA H04 • H09',
    phonicFocus: 'Segmentação de palavras (espaçamento) e leitura de frases',
    bnccDescription:
      'Reconhecer a separação das palavras na escrita por espaços em branco e estruturar frases simples com sentido.',
    accentBg: 'bg-amber-500',
    accentBorder: 'border-amber-300',
    accentText: 'text-amber-700',
    badgeName: 'Maquinista das Frases',
    badgeEmoji: '🎫',
    missionTitle: 'Missão: Tesourinha e Vagões',
  },
  {
    id: 'vila',
    order: 5,
    title: 'Vila das Histórias',
    subtitle: 'Bilhetes, convites, parlendas, tirinhas e pequenas histórias.',
    emoji: '📚',
    bimesters: [3, 4],
    cncaCycle: 'Ciclo III • 3º–4º Bim',
    bnccCode: 'EF01LP16 / EF12LP04',
    saebDescriptors: 'SAEB/CNCA H10 • H11',
    phonicFocus: 'Finalidade de gêneros cotidianos, texto + imagem e compreensão',
    bnccDescription:
      'Localizar informações explícitas, reconhecer a finalidade de gêneros reais e articular linguagem verbal e não verbal.',
    accentBg: 'bg-rose-500',
    accentBorder: 'border-rose-300',
    accentText: 'text-rose-700',
    badgeName: 'Leitor de Gêneros',
    badgeEmoji: '📖',
    missionTitle: 'Missão: Gêneros e Histórias',
  },
  {
    id: 'castelo',
    order: 6,
    title: 'Castelo dos Leitores',
    subtitle: 'Desafio adaptativo SAEB/CNCA + Palavras de Monstrinho (fluência).',
    emoji: '🏆',
    bimesters: [1, 2, 3, 4],
    cncaCycle: 'Ciclos I–III • Revisão',
    bnccCode: 'EF01LP01 / EF12LP01',
    saebDescriptors: 'SAEB/CNCA H01–H11 + Rota Fonológica',
    phonicFocus: 'Decodificação autônoma e pseudopalavras (avaliação de fluência)',
    bnccDescription:
      'Consolidar a rota fonológica com palavras novas, pseudopalavras lúdicas e desafios mistos adaptados ao aluno.',
    accentBg: 'bg-orange-500',
    accentBorder: 'border-orange-300',
    accentText: 'text-orange-700',
    badgeName: 'Mestre Leitor do 1º Ano',
    badgeEmoji: '🏆',
    missionTitle: 'Missão: Grande Desafio do 1º Ano',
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

// Quadro Fônico organizado na sequência pedagógica do Método Fônico (1º Ano)
export const PHONEME_CARDS: PhonemeCard[] = [
  // Bloco 1: Vogais e Encontros Vocálicos (1º Bimestre)
  {
    id: 'ph-a',
    grapheme: 'A a',
    phonemeNotation: '/a/',
    block: 1,
    blockLabel: '1º Bim • Vogais e Encontros',
    soundCue: 'Boca bem aberta: Aaa!',
    spokenSound: 'Som aberto da vogal a, como em abelha.',
    articulationTip: 'Abra bem a boca como se fosse ao dentista: Aaa!',
    emoji: '🐝',
    exampleWord: 'ABELHA',
    exampleSyllables: 'A • BE • LHA',
    promptKey: 'phoneme_a',
  },
  {
    id: 'ph-e',
    grapheme: 'E e',
    phonemeNotation: '/e/ /ɛ/',
    block: 1,
    blockLabel: '1º Bim • Vogais e Encontros',
    soundCue: 'Sorriso suave: Êêê / Ééé!',
    spokenSound: 'Som da vogal e, com um sorriso suave, como em elefante.',
    articulationTip: 'Sorria mostrando um pouquinho os dentes: Êêê!',
    emoji: '🐘',
    exampleWord: 'ELEFANTE',
    exampleSyllables: 'E • LE • FAN • TE',
    promptKey: 'phoneme_e',
  },
  {
    id: 'ph-i',
    grapheme: 'I i',
    phonemeNotation: '/i/',
    block: 1,
    blockLabel: '1º Bim • Vogais e Encontros',
    soundCue: 'Sorriso esticado: Iii!',
    spokenSound: 'Som da vogal i, com um sorriso bem aberto, como em ilha.',
    articulationTip: 'Estique um sorrisão bem largo: Iii!',
    emoji: '🏝️',
    exampleWord: 'ILHA',
    exampleSyllables: 'I • LHA',
    promptKey: 'phoneme_i',
  },
  {
    id: 'ph-o',
    grapheme: 'O o',
    phonemeNotation: '/o/ /ɔ/',
    block: 1,
    blockLabel: '1º Bim • Vogais e Encontros',
    soundCue: 'Boquinha redonda: Ôôô / Óóó!',
    spokenSound: 'Som da vogal o, com a boquinha redonda, como em ovo.',
    articulationTip: 'Faça uma bolinha com os lábios: Ôôô!',
    emoji: '🥚',
    exampleWord: 'OVO',
    exampleSyllables: 'O • VO',
    promptKey: 'phoneme_o',
  },
  {
    id: 'ph-u',
    grapheme: 'U u',
    phonemeNotation: '/u/',
    block: 1,
    blockLabel: '1º Bim • Vogais e Encontros',
    soundCue: 'Biquinho fechado: Uuu!',
    spokenSound: 'Som da vogal u, fazendo um biquinho, como em uva.',
    articulationTip: 'Faça um biquinho bem pequeno para frente: Uuu!',
    emoji: '🍇',
    exampleWord: 'UVA',
    exampleSyllables: 'U • VA',
    promptKey: 'phoneme_u',
  },
  {
    id: 'ph-oi',
    grapheme: 'OI • AU • EU',
    phonemeNotation: 'Encontros',
    block: 1,
    blockLabel: '1º Bim • Vogais e Encontros',
    soundCue: 'Juntando duas vogais já vira palavra!',
    spokenSound: 'Oi, au, eu, ai. Quando juntamos duas vogais, já conseguimos ler palavras.',
    articulationTip: 'Deslize o som da primeira vogal direto para a segunda sem parar!',
    emoji: '👋',
    exampleWord: 'OI / AU',
    exampleSyllables: 'O + I = OI',
    promptKey: 'phoneme_encontros',
  },

  // Bloco 2: Consoantes Contínuas / Prolongáveis (2º Bimestre)
  {
    id: 'ph-f',
    grapheme: 'F f',
    phonemeNotation: '/f/',
    block: 2,
    blockLabel: '2º Bim • Consoantes Contínuas',
    soundCue: '🌬️ Ventinho suave: ffff...',
    spokenSound: 'Som suave do ventinho na letra f. Com a vogal o forma fó, como em foca.',
    articulationTip: 'Encoste os dentes de cima no lábio de baixo e assopre sem vibrar a garganta: ffff!',
    emoji: '🦭',
    exampleWord: 'FOCA',
    exampleSyllables: 'FO • CA',
    promptKey: 'phoneme_f',
  },
  {
    id: 'ph-v',
    grapheme: 'V v',
    phonemeNotation: '/v/',
    block: 2,
    blockLabel: '2º Bim • Consoantes Contínuas',
    soundCue: '🐝 Ventilador vibrando: vvvv...',
    spokenSound: 'Som vibrante da letra v. Sinta a garganta tremer. Com a vogal a forma vá, como em vaca.',
    articulationTip: 'Mesma boquinha do F, mas agora com a garganta tremendo (coloque a mão no pescoço): vvvv!',
    emoji: '🐄',
    exampleWord: 'VACA',
    exampleSyllables: 'VA • CA',
    promptKey: 'phoneme_v',
  },
  {
    id: 'ph-s',
    grapheme: 'S s',
    phonemeNotation: '/s/',
    block: 2,
    blockLabel: '2º Bim • Consoantes Contínuas',
    soundCue: '🐍 Cobrinha assoprando: ssss...',
    spokenSound: 'Som suave da cobrinha na letra s. Com a vogal a forma sá, como em sapo.',
    articulationTip: 'Sorria com os dentes juntinhos e deixe o ar escapar: ssss!',
    emoji: '🐸',
    exampleWord: 'SAPO',
    exampleSyllables: 'SA • PO',
    promptKey: 'phoneme_s',
  },
  {
    id: 'ph-z',
    grapheme: 'Z z',
    phonemeNotation: '/z/',
    block: 2,
    blockLabel: '2º Bim • Consoantes Contínuas',
    soundCue: '🐝 Zumbido da abelha: zzzz...',
    spokenSound: 'Som do zumbido da abelhinha na letra z. Com a vogal e forma zê, como em zebra.',
    articulationTip: 'Dentes juntinhos como no S, mas fazendo cosquinha na garganta: zzzz!',
    emoji: '🦓',
    exampleWord: 'ZEBRA',
    exampleSyllables: 'ZE • BRA',
    promptKey: 'phoneme_z',
  },
  {
    id: 'ph-m',
    grapheme: 'M m',
    phonemeNotation: '/m/',
    block: 2,
    blockLabel: '2º Bim • Consoantes Contínuas',
    soundCue: '😋 Comida gostosa: mmmm...',
    spokenSound: 'Som gostoso da letra m, com os lábios fechados. Com a vogal a forma má, como em mala.',
    articulationTip: 'Feche os dois lábios e deixe o som sair pelo nariz: mmmm!',
    emoji: '🧳',
    exampleWord: 'MALA',
    exampleSyllables: 'MA • LA',
    promptKey: 'phoneme_m',
  },
  {
    id: 'ph-l',
    grapheme: 'L l',
    phonemeNotation: '/l/',
    block: 2,
    blockLabel: '2º Bim • Consoantes Contínuas',
    soundCue: '🎵 Língua no céu da boca: llll...',
    spokenSound: 'Som da letra l, com a pontinha da língua atrás dos dentes. Com u forma lú, como em lua.',
    articulationTip: 'Encoste a pontinha da língua lá em cima, atrás dos dentes da frente: llll!',
    emoji: '🌙',
    exampleWord: 'LUA',
    exampleSyllables: 'LU • A',
    promptKey: 'phoneme_l',
  },

  // Bloco 3: Oclusivas e Pares Surdos/Sonoros (3º Bimestre)
  {
    id: 'ph-p',
    grapheme: 'P p',
    phonemeNotation: '/p/',
    block: 3,
    blockLabel: '3º Bim • Oclusivas e Pares',
    soundCue: '🍿 Pipoca estourando (sem voz): p-p!',
    spokenSound: 'Som curtinho da letra p, como uma pipoca estourando. Com a forma pá, como em pato.',
    articulationTip: 'Junte os lábios e solte um soprinho rápido sem vibrar a garganta!',
    emoji: '🦆',
    exampleWord: 'PATO',
    exampleSyllables: 'PA • TO',
    promptKey: 'phoneme_p',
  },
  {
    id: 'ph-b',
    grapheme: 'B b',
    phonemeNotation: '/b/',
    block: 3,
    blockLabel: '3º Bim • Oclusivas e Pares',
    soundCue: '⚽ Batida forte (com voz): b-b!',
    spokenSound: 'Som forte da letra b, que vibra na garganta. Com o forma bó, como em bola.',
    articulationTip: 'Junte os lábios como no P, mas faça força com a voz na garganta!',
    emoji: '⚽',
    exampleWord: 'BOLA',
    exampleSyllables: 'BO • LA',
    promptKey: 'phoneme_b',
  },
  {
    id: 'ph-t',
    grapheme: 'T t',
    phonemeNotation: '/t/',
    block: 3,
    blockLabel: '3º Bim • Oclusivas e Pares',
    soundCue: '⏱️ Relógio tic-tac: t-t!',
    spokenSound: 'Som de tic-tac da letra t. Com a forma tá, como em tatu.',
    articulationTip: 'Bata a pontinha da língua atrás dos dentes de cima sem vibrar a garganta!',
    emoji: '🦔',
    exampleWord: 'TATU',
    exampleSyllables: 'TA • TU',
    promptKey: 'phoneme_t',
  },
  {
    id: 'ph-d',
    grapheme: 'D d',
    phonemeNotation: '/d/',
    block: 3,
    blockLabel: '3º Bim • Oclusivas e Pares',
    soundCue: '🎲 Som vibrante nos dentes: d-d!',
    spokenSound: 'Som vibrante da letra d. Com a forma dá, como em dado.',
    articulationTip: 'Encoste a língua atrás dos dentes de cima e faça a garganta vibrar!',
    emoji: '🎲',
    exampleWord: 'DADO',
    exampleSyllables: 'DA • DO',
    promptKey: 'phoneme_d',
  },

  // Bloco 4: Dígrafos e Sílabas Não Canônicas (4º Bimestre)
  {
    id: 'ph-ch',
    grapheme: 'CH',
    phonemeNotation: '/ʃ/',
    block: 4,
    blockLabel: '4º Bim • Dígrafos e Complexas',
    soundCue: '🤫 Silêncio: xxxxx / chhhh!',
    spokenSound: 'Duas letras com um só som, o som suave do silêncio, como em chave e chuva.',
    articulationTip: 'Faça biquinho e solte o som do silêncio: xxxxx!',
    emoji: '🔑',
    exampleWord: 'CHAVE',
    exampleSyllables: 'CHA • VE',
    promptKey: 'phoneme_ch',
  },
  {
    id: 'ph-lh',
    grapheme: 'LH',
    phonemeNotation: '/ʎ/',
    block: 4,
    blockLabel: '4º Bim • Dígrafos e Complexas',
    soundCue: '🌽 Som molhadinho: lhê / lhô!',
    spokenSound: 'Duas letras juntas formando o som lhê e lhô, como em milho e folha.',
    articulationTip: 'Encoste o meio da língua no céu da boca e deixe o ar passar pelos lados!',
    emoji: '🌽',
    exampleWord: 'MILHO',
    exampleSyllables: 'MI • LHO',
    promptKey: 'phoneme_lh',
  },
  {
    id: 'ph-nh',
    grapheme: 'NH',
    phonemeNotation: '/ɲ/',
    block: 4,
    blockLabel: '4º Bim • Dígrafos e Complexas',
    soundCue: '🐣 Som pelo nariz: nhê / nhô!',
    spokenSound: 'Som nasal suave do nhê e nhô, como em ninho e galinha.',
    articulationTip: 'O som sobe pelo nariz enquanto a língua toca o céu da boca!',
    emoji: '🪺',
    exampleWord: 'NINHO',
    exampleSyllables: 'NI • NHO',
    promptKey: 'phoneme_nh',
  },
  {
    id: 'ph-pr',
    grapheme: 'PR • BR • FL',
    phonemeNotation: 'CCV',
    block: 4,
    blockLabel: '4º Bim • Dígrafos e Complexas',
    soundCue: '🍽️ Duas consoantes juntinhas: prrr!',
    spokenSound: 'Duas consoantes coladinhas antes da vogal, como em prato e flor.',
    articulationTip: 'Fale a primeira consoante bem coladinha no R ou no L: p-ra-to!',
    emoji: '🌸',
    exampleWord: 'FLOR / PRATO',
    exampleSyllables: 'PRA • TO',
    promptKey: 'phoneme_ccv',
  },
];

export interface ChoiceQuestion {
  kind: 'choice';
  id: string;
  territory: TerritoryId;
  bimester: BimesterNumber;
  bnccCode: string;
  saebCode: string;
  categoryLabel: string;
  difficulty: 1 | 2 | 3;
  prompt: string;
  spokenPrompt: string;
  promptKey?: string;
  visualBanner?: string;
  phonicCue?: string;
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
  bimester: BimesterNumber;
  bnccCode: string;
  saebCode: string;
  categoryLabel: string;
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

export interface SentenceSplitQuestion {
  kind: 'sentence_split';
  id: string;
  territory: TerritoryId;
  bimester: BimesterNumber;
  bnccCode: string;
  saebCode: string;
  categoryLabel: string;
  difficulty: 1 | 2 | 3;
  prompt: string;
  spokenPrompt: string;
  emoji: string;
  words: string[];
  hint: string;
  topicTag: string;
}

export interface SentenceTrainQuestion {
  kind: 'sentence_train';
  id: string;
  territory: TerritoryId;
  bimester: BimesterNumber;
  bnccCode: string;
  saebCode: string;
  categoryLabel: string;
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
  bimester: BimesterNumber;
  bnccCode: string;
  saebCode: string;
  genre: 'História' | 'Bilhete' | 'Convite' | 'Parlenda' | 'Tirinha';
  difficulty: 1 | 2 | 3;
  title: string;
  emoji: string;
  visualScene?: string;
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
  | SentenceSplitQuestion
  | SentenceTrainQuestion
  | StoryQuestion;

// 1. FLORESTA DAS LETRAS (H01, H02, H03 + Método Fônico)
export const LETTER_QUESTIONS: ChoiceQuestion[] = [
  {
    kind: 'choice',
    id: 'fl-detetive-1',
    territory: 'floresta',
    bimester: 1,
    bnccCode: 'EF01LP04',
    saebCode: 'H01',
    categoryLabel: 'Detetive das Letras',
    difficulty: 1,
    prompt: 'Qual destes cartões mostra APENAS uma LETRA do alfabeto?',
    spokenPrompt: 'Detetive das letras! Qual destes cartões mostra apenas uma letra do alfabeto?',
    visualBanner: '🔍 LETRA × NÚMERO × SÍMBOLO',
    emoji: '🔎',
    word: 'LETRA M',
    hint: 'Números servem para contar e símbolos não são letras. Procure a letra M!',
    options: ['7', 'M', '@'],
    correctAnswer: 'M',
    topicTag: 'H01 Distinguir letras de símbolos',
  },
  {
    kind: 'choice',
    id: 'fl-vogal-a',
    territory: 'floresta',
    bimester: 1,
    bnccCode: 'EF01LP07',
    saebCode: 'H02',
    categoryLabel: 'Som da Vogal',
    difficulty: 1,
    prompt: 'Qual vogal faz o primeiro som de ABELHA?',
    spokenPrompt: 'Escute o primeiro som da palavra abelha. Qual vogal faz esse som?',
    promptKey: 'phoneme_a',
    phonicCue: 'Boca bem aberta: Aaa!',
    emoji: '🐝',
    word: 'ABELHA',
    hint: 'Abra bem a boca para falar: A-be-lha!',
    options: ['A', 'E', 'O'],
    correctAnswer: 'A',
    topicTag: 'H02 Vogal /a/',
  },
  {
    kind: 'choice',
    id: 'fl-encontro-1',
    territory: 'floresta',
    bimester: 1,
    bnccCode: 'EF01LP05',
    saebCode: 'H07',
    categoryLabel: 'Encontro Vocálico',
    difficulty: 1,
    prompt: 'Qual palavrinha o cachorro faz quando late?',
    spokenPrompt: 'Junte duas vogais para ler o som do cachorrinho: au!',
    visualBanner: 'A + U = ?',
    phonicCue: 'Deslize o A direto no U: Aaa-uuu!',
    emoji: '🐶',
    word: 'AU',
    hint: 'Começa com A e termina com U: AU!',
    options: ['OI', 'AU', 'EU'],
    correctAnswer: 'AU',
    topicTag: 'Encontros vocálicos',
  },
  {
    kind: 'choice',
    id: 'fl-maiuscula-minuscula',
    territory: 'floresta',
    bimester: 1,
    bnccCode: 'EF01LP11',
    saebCode: 'H02',
    categoryLabel: 'Letras Iguais',
    difficulty: 1,
    prompt: 'Qual letra minúscula corresponde à letra B?',
    spokenPrompt: 'Olhe a letra b maiúscula. Qual dessas é a mesma letra em formato minúsculo?',
    visualBanner: 'B  ➜  ?',
    emoji: '⚽',
    word: 'B / b',
    hint: 'A letra b minúscula tem a barriguinha voltada para a frente!',
    options: ['b', 'e', 'm'],
    correctAnswer: 'b',
    topicTag: 'H02 Maiúscula e minúscula',
  },
  {
    kind: 'choice',
    id: 'fl-fonema-s',
    territory: 'floresta',
    bimester: 2,
    bnccCode: 'EF01LP07',
    saebCode: 'H02',
    categoryLabel: 'Som do Fonema',
    difficulty: 2,
    prompt: 'Qual letra faz o som da cobrinha (ssss...) no início de SAPO?',
    spokenPrompt: 'Escute o som suave da cobrinha no começo da palavra sapo. Qual letra faz esse som?',
    promptKey: 'phoneme_s',
    phonicCue: '🐍 Som contínuo: ssss...',
    emoji: '🐸',
    word: 'SAPO',
    hint: 'É a letra que parece uma cobrinha: S!',
    options: ['S', 'M', 'L'],
    correctAnswer: 'S',
    topicTag: 'Fonema contínuo /s/',
  },
  {
    kind: 'choice',
    id: 'fl-fonema-f',
    territory: 'floresta',
    bimester: 2,
    bnccCode: 'EF01LP07',
    saebCode: 'H02',
    categoryLabel: 'Som do Fonema',
    difficulty: 2,
    prompt: 'Qual letra faz o som do ventinho (ffff...) em FOCA?',
    spokenPrompt: 'Escute o som suave do ventinho no início da palavra foca. Qual letra faz esse som?',
    promptKey: 'phoneme_f',
    phonicCue: '🌬️ Ventinho suave: ffff...',
    emoji: '🦭',
    word: 'FOCA',
    hint: 'Sem vibrar a garganta: ffff de FOCA!',
    options: ['V', 'F', 'M'],
    correctAnswer: 'F',
    topicTag: 'Fonema contínuo /f/',
  },
  {
    kind: 'choice',
    id: 'fl-direcao',
    territory: 'floresta',
    bimester: 1,
    bnccCode: 'EF01LP01',
    saebCode: 'H03',
    categoryLabel: 'Direção da Leitura',
    difficulty: 2,
    prompt: 'Quando lemos uma linha no caderno, em qual direção seguimos?',
    spokenPrompt: 'Para ler uma frase no caderno, começamos de qual lado e vamos para qual lado?',
    visualBanner: '📖  A  B  C  D  ➜',
    emoji: '📖',
    word: 'ESQUERDA ➜ DIREITA',
    hint: 'Olhe a setinha azul: sempre da esquerda para a direita!',
    options: ['Esquerda ➜ Direita', 'Direita ➜ Esquerda', 'De baixo para cima'],
    correctAnswer: 'Esquerda ➜ Direita',
    topicTag: 'H03 Direção da escrita',
  },
];

// 2. ILHA DAS SÍLABAS (H05 Rimas + H06 Sílaba inicial, medial e final)
export const SYLLABLE_QUESTIONS: ChoiceQuestion[] = [
  {
    kind: 'choice',
    id: 'il-sapo',
    territory: 'ilha',
    bimester: 2,
    bnccCode: 'EF01LP06',
    saebCode: 'H06',
    categoryLabel: 'Sílaba Inicial',
    difficulty: 1,
    prompt: 'Com qual sílaba começa?',
    spokenPrompt: 'Com qual sílaba começa a palavra sapo? Sá, pô.',
    promptKey: 'word_sapo',
    phonicCue: '🐍 ssss + a = SA',
    emoji: '🐸',
    word: 'SAPO',
    hint: 'Bata palmas: SA - PO! A primeira sílaba é SA.',
    options: ['SA', 'PA', 'MA'],
    correctAnswer: 'SA',
    topicTag: 'H06 Sílaba inicial SA',
  },
  {
    kind: 'choice',
    id: 'il-rima-pato',
    territory: 'ilha',
    bimester: 1,
    bnccCode: 'EF01LP08',
    saebCode: 'H05',
    categoryLabel: 'Roda das Rimas',
    difficulty: 1,
    prompt: 'Qual palavra RIMA com PATO (termina com o mesmo som)?',
    spokenPrompt: 'Roda das rimas! Qual palavra rima com pato? Gato, bola ou casa?',
    visualBanner: '🦆 PATO  rima com  ...',
    emoji: '🦆',
    word: 'GATO',
    hint: 'Escute o finalzinho: PA-TO... GA-TO! Terminam com ATO!',
    options: ['GATO', 'BOLA', 'CASA'],
    correctAnswer: 'GATO',
    topicTag: 'H05 Rimas (-ATO)',
  },
  {
    kind: 'choice',
    id: 'il-rima-bola',
    territory: 'ilha',
    bimester: 1,
    bnccCode: 'EF01LP08',
    saebCode: 'H05',
    categoryLabel: 'Roda das Rimas',
    difficulty: 1,
    prompt: 'Qual palavra RIMA com BOLA?',
    spokenPrompt: 'Qual palavra termina com o mesmo som de bola? Mola, sapo ou foca?',
    visualBanner: '⚽ BOLA  rima com  ...',
    emoji: '⚽',
    word: 'MOLA',
    hint: 'BO-LA e MO-LA terminam iguais com OLA!',
    options: ['MOLA', 'SAPO', 'FOCA'],
    correctAnswer: 'MOLA',
    topicTag: 'H05 Rimas (-OLA)',
  },
  {
    kind: 'choice',
    id: 'il-foca',
    territory: 'ilha',
    bimester: 2,
    bnccCode: 'EF01LP08',
    saebCode: 'H06',
    categoryLabel: 'Sílaba Inicial (Contínua)',
    difficulty: 2,
    prompt: 'Com qual sílaba começa?',
    spokenPrompt: 'Com qual sílaba começa a palavra foca? Fó, cá.',
    promptKey: 'word_foca',
    phonicCue: '🌬️ ffff + o = FO',
    emoji: '🦭',
    word: 'FOCA',
    hint: 'O primeiro pedacinho é FO de FO - CA!',
    options: ['FO', 'VO', 'FA'],
    correctAnswer: 'FO',
    topicTag: 'H06 Sílaba inicial FO',
  },
  {
    kind: 'choice',
    id: 'il-medial-banana',
    territory: 'ilha',
    bimester: 2,
    bnccCode: 'EF01LP08',
    saebCode: 'H06',
    categoryLabel: 'Sílaba do Meio',
    difficulty: 2,
    prompt: 'Qual sílaba está no MEIO da palavra BANANA?',
    spokenPrompt: 'Escute bem o pedacinho do meio da palavra banana. Qual sílaba completa?',
    visualBanner: 'BA  •  ___  •  NA',
    emoji: '🍌',
    word: 'BANANA',
    hint: 'Conte nos dedinhos: BA (1) - NA (2) - NA (3)!',
    options: ['MA', 'NA', 'LA'],
    correctAnswer: 'NA',
    topicTag: 'H06 Sílaba medial NA',
  },
  {
    kind: 'choice',
    id: 'il-final-mala',
    territory: 'ilha',
    bimester: 2,
    bnccCode: 'EF01LP08',
    saebCode: 'H06',
    categoryLabel: 'Sílaba Final',
    difficulty: 2,
    prompt: 'Com qual sílaba TERMINA a palavra MALA?',
    spokenPrompt: 'Agora preste atenção no final da palavra mala. Qual é a última sílaba?',
    visualBanner: 'MA  •  ___',
    emoji: '🧳',
    word: 'MALA',
    hint: 'Primeiro vem MA, e termina com LA!',
    options: ['MA', 'LA', 'PA'],
    correctAnswer: 'LA',
    topicTag: 'H06 Sílaba final LA',
  },
];

// 3. REINO DAS PALAVRAS (H07 Canônicas, H08 Não Canônicas, Pares Mínimos, Troca Mágica)
export const WORD_EXERCISES: (ChoiceQuestion | WordBuildQuestion)[] = [
  {
    kind: 'choice',
    id: 're-par-fv',
    territory: 'reino',
    bimester: 2,
    bnccCode: 'EF01LP09',
    saebCode: 'H07',
    categoryLabel: 'Par Mínimo (F × V)',
    difficulty: 1,
    prompt: 'Escute o som inicial: é VACA ou FACA?',
    spokenPrompt: 'Atenção ao som que vibra na garganta: vaca. Toque na palavra vaca.',
    phonicCue: '🐝 Vvvv vibra na garganta! Ffff é só ventinho.',
    emoji: '🐄',
    word: 'VACA',
    hint: 'Coloque a mão na garganta: Vvvv-a-ca começa com V!',
    options: ['FACA', 'VACA', 'MALA'],
    correctAnswer: 'VACA',
    topicTag: 'Par mínimo F/V',
  },
  {
    kind: 'choice',
    id: 're-par-pb',
    territory: 'reino',
    bimester: 3,
    bnccCode: 'EF01LP09',
    saebCode: 'H07',
    categoryLabel: 'Par Mínimo (P × B)',
    difficulty: 2,
    prompt: 'Qual palavra combina com a figura? Atenção ao P e ao B!',
    spokenPrompt: 'Pato começa com o som suave da letra p. Encontre a palavra pato.',
    phonicCue: '🍿 P é soprinho rápido • ⚽ B vibra forte',
    emoji: '🦆',
    word: 'PATO',
    hint: 'PA-TO começa com a letra P!',
    options: ['BATO', 'PATO', 'GATO'],
    correctAnswer: 'PATO',
    topicTag: 'Par mínimo P/B',
  },
  {
    kind: 'choice',
    id: 're-troca-letra',
    territory: 'reino',
    bimester: 3,
    bnccCode: 'EF01LP09',
    saebCode: 'H07',
    categoryLabel: 'Troca Mágica de Fonema',
    difficulty: 2,
    prompt: 'Se trocarmos o B de BOLA por M, qual palavra nova aparece?',
    spokenPrompt: 'Troca mágica! Tire o b de bola e coloque a letra m no lugar. Qual palavra se forma?',
    visualBanner: 'BOLA  ➜  M + OLA = ?',
    emoji: '🌀',
    word: 'MOLA',
    hint: 'Junte mmmm + OLA = MOLA!',
    options: ['MOLA', 'SALA', 'BOLO'],
    correctAnswer: 'MOLA',
    topicTag: 'EF01LP09 Troca de fonema inicial',
  },
  {
    kind: 'word_build',
    id: 're-build-sapo',
    territory: 'reino',
    bimester: 2,
    bnccCode: 'EF01LP08',
    saebCode: 'H07',
    categoryLabel: 'Montar Palavra (CV)',
    difficulty: 1,
    prompt: 'Monte a palavra tocando nas sílabas na ordem certa:',
    spokenPrompt: 'Monte a palavra sapo usando as sílabas.',
    promptKey: 'word_sapo',
    emoji: '🐸',
    word: 'SAPO',
    syllables: ['SA', 'PO'],
    distractors: ['MA', 'LA'],
    hint: 'Primeiro SA, depois PO!',
    topicTag: 'H07 Canônica SAPO',
  },
  {
    kind: 'word_build',
    id: 're-build-pipoca',
    territory: 'reino',
    bimester: 3,
    bnccCode: 'EF01LP08',
    saebCode: 'H07',
    categoryLabel: 'Montar Trissílaba',
    difficulty: 2,
    prompt: 'Monte a palavra tocando nas sílabas na ordem certa:',
    spokenPrompt: 'Monte a palavra pipoca usando as sílabas.',
    promptKey: 'word_pipoca',
    emoji: '🍿',
    word: 'PIPOCA',
    syllables: ['PI', 'PO', 'CA'],
    distractors: ['BA'],
    hint: 'Três pedacinhos: PI - PO - CA!',
    topicTag: 'H07 Trissílaba PIPOCA',
  },
  {
    kind: 'word_build',
    id: 're-build-chave',
    territory: 'reino',
    bimester: 4,
    bnccCode: 'EF01LP08',
    saebCode: 'H08',
    categoryLabel: 'Sílabas Complexas (Dígrafo CH)',
    difficulty: 3,
    prompt: 'Monte a palavra com dígrafo CH:',
    spokenPrompt: 'Monte a palavra chave, começando com chá e terminando com vé.',
    promptKey: 'phoneme_ch',
    emoji: '🔑',
    word: 'CHAVE',
    syllables: ['CHA', 'VE'],
    distractors: ['CA', 'FE'],
    hint: 'Começa com CHA (C + H + A) e termina com VE!',
    topicTag: 'H08 Dígrafo CH',
  },
  {
    kind: 'word_build',
    id: 're-build-prato',
    territory: 'reino',
    bimester: 4,
    bnccCode: 'EF01LP08',
    saebCode: 'H08',
    categoryLabel: 'Sílabas Complexas (CCV)',
    difficulty: 3,
    prompt: 'Monte a palavra com encontro consonantal PR:',
    spokenPrompt: 'Monte a palavra prato, começando com prá e terminando com tô.',
    promptKey: 'phoneme_ccv',
    emoji: '🍽️',
    word: 'PRATO',
    syllables: ['PRA', 'TO'],
    distractors: ['PA', 'DO'],
    hint: 'Começa com PRA (P + R + A) e termina com TO!',
    topicTag: 'H08 Encontro consonantal PR',
  },
];

// Keep backwards export for PrintableStudio
export const WORD_BUILD_QUESTIONS: WordBuildQuestion[] = WORD_EXERCISES.filter(
  (q): q is WordBuildQuestion => q.kind === 'word_build'
);

// 4. TREM DAS FRASES (H04 Tesourinha dos Espaços + H09 Organização de Frases)
export const SENTENCE_EXERCISES: (SentenceSplitQuestion | SentenceTrainQuestion)[] = [
  {
    kind: 'sentence_split',
    id: 'tr-split-1',
    territory: 'trem',
    bimester: 3,
    bnccCode: 'EF01LP12',
    saebCode: 'H04',
    categoryLabel: 'Tesourinha das Frases',
    difficulty: 1,
    prompt: 'As palavras grudaram! Toque nos espaços certos para separar a frase:',
    spokenPrompt: 'Tesourinha das frases! Separe as palavras da frase: O sapo pula.',
    emoji: '🐸',
    words: ['O', 'SAPO', 'PULA'],
    hint: 'São 3 palavras: O | SAPO | PULA. Faça 2 cortes com a tesourinha!',
    topicTag: 'H04 Espaçamento (3 palavras)',
  },
  {
    kind: 'sentence_split',
    id: 'tr-split-2',
    territory: 'trem',
    bimester: 3,
    bnccCode: 'EF01LP12',
    saebCode: 'H04',
    categoryLabel: 'Tesourinha das Frases',
    difficulty: 2,
    prompt: 'Separe as palavras grudadas tocando entre as letras:',
    spokenPrompt: 'Use a tesourinha para separar: A bola rola.',
    emoji: '⚽',
    words: ['A', 'BOLA', 'ROLA'],
    hint: 'Corte depois de A e depois de BOLA: A | BOLA | ROLA!',
    topicTag: 'H04 Espaçamento (A BOLA ROLA)',
  },
  {
    kind: 'sentence_train',
    id: 'tr-1',
    territory: 'trem',
    bimester: 3,
    bnccCode: 'EF01LP12',
    saebCode: 'H09',
    categoryLabel: 'Vagões da Frase',
    difficulty: 1,
    prompt: 'Coloque os vagões na ordem para formar a frase:',
    spokenPrompt: 'Organize a frase: O gato bebe leite.',
    emoji: '🐱',
    words: ['O', 'GATO', 'BEBE', 'LEITE'],
    hint: 'Quem bebe? O GATO. O que ele bebe? LEITE!',
    topicTag: 'H09 Leitura e ordem de frase',
  },
  {
    kind: 'sentence_train',
    id: 'tr-2',
    territory: 'trem',
    bimester: 4,
    bnccCode: 'EF01LP12',
    saebCode: 'H09',
    categoryLabel: 'Vagões da Frase',
    difficulty: 2,
    prompt: 'Coloque os vagões na ordem para formar a frase:',
    spokenPrompt: 'Organize a frase: Ana lê o livro.',
    emoji: '📖',
    words: ['ANA', 'LÊ', 'O', 'LIVRO'],
    hint: 'Começa com o nome da menina: ANA...',
    topicTag: 'H09 Leitura de frase',
  },
  {
    kind: 'sentence_split',
    id: 'tr-split-3',
    territory: 'trem',
    bimester: 4,
    bnccCode: 'EF01LP12',
    saebCode: 'H04',
    categoryLabel: 'Tesourinha das Frases',
    difficulty: 3,
    prompt: 'Separe todas as 4 palavras desta frase:',
    spokenPrompt: 'Separe com a tesourinha a frase: O pato nada bem.',
    emoji: '🦆',
    words: ['O', 'PATO', 'NADA', 'BEM'],
    hint: 'Faça 3 cortes: O | PATO | NADA | BEM!',
    topicTag: 'H04 Espaçamento (4 palavras)',
  },
];

export const SENTENCE_QUESTIONS: SentenceTrainQuestion[] = SENTENCE_EXERCISES.filter(
  (q): q is SentenceTrainQuestion => q.kind === 'sentence_train'
);

// 5. VILA DAS HISTÓRIAS (H10 Explícita + H11 Finalidade de Gêneros & Verbal/Não Verbal)
export const STORY_QUESTIONS: StoryQuestion[] = [
  {
    kind: 'story',
    id: 'vi-bilhete',
    territory: 'vila',
    bimester: 3,
    bnccCode: 'EF01LP16',
    saebCode: 'H11',
    genre: 'Bilhete',
    difficulty: 1,
    title: 'Bilhete da Professora',
    emoji: '📝',
    sentences: [
      'Querida turma do 1º ano,',
      'Amanhã tragam o caderno de leitura para a nossa roda de histórias!',
      'Um abraço, Professora Kátia.',
    ],
    question: 'Para que serve este bilhete?',
    options: [
      'Avisar para trazer o caderno de leitura',
      'Ensinar a fazer um bolo de milho',
      'Contar uma piada sobre sapos',
    ],
    correctAnswer: 'Avisar para trazer o caderno de leitura',
    hint: 'Bilhetes servem para dar um recado curto! Releia a segunda linha.',
    topicTag: 'H11 Finalidade de bilhete',
  },
  {
    kind: 'story',
    id: 'vi-convite',
    territory: 'vila',
    bimester: 3,
    bnccCode: 'EF12LP04',
    saebCode: 'H10',
    genre: 'Convite',
    difficulty: 1,
    title: 'Convite de Aniversário',
    emoji: '🎂',
    sentences: [
      'Venha comemorar meus 7 anos!',
      'Local: Parque das Flores.',
      'Dia: Sábado, às 15 horas. Com carinho, Lucas.',
    ],
    question: 'Onde vai acontecer a festa de aniversário do Lucas?',
    options: ['No Parque das Flores', 'Na sala de aula', 'Na praia do sol'],
    correctAnswer: 'No Parque das Flores',
    hint: 'Procure a linha que começa com a palavra "Local:"!',
    topicTag: 'H10 Localizar informação explícita',
  },
  {
    kind: 'story',
    id: 'vi-parlenda',
    territory: 'vila',
    bimester: 3,
    bnccCode: 'EF01LP16',
    saebCode: 'H10',
    genre: 'Parlenda',
    difficulty: 2,
    title: 'Parlenda do Macaco',
    emoji: '🐒',
    sentences: [
      'Meio-dia, macaco assobia,',
      'Panela no fogo, barriga vazia!',
      'Meio-dia, macaco Sofia fazendo careta pra dona Maria!',
    ],
    question: 'Na parlenda, o que o macaco faz ao meio-dia?',
    options: ['Assobia', 'Dorme na rede', 'Pula no lago'],
    correctAnswer: 'Assobia',
    hint: 'Releia bem a primeira linha da parlenda!',
    topicTag: 'H10 Compreensão de parlenda',
  },
  {
    kind: 'story',
    id: 'vi-tirinha',
    territory: 'vila',
    bimester: 4,
    bnccCode: 'EF15LP18',
    saebCode: 'H11',
    genre: 'Tirinha',
    difficulty: 2,
    title: 'Tirinha: O Sapo e a Chuva',
    emoji: '🌧️',
    visualScene: '🐸 ☀️ "Oba, vou brincar!"  ➜  🐸 🌧️ ☔ "Ainda bem que trouxe guarda-chuva!"',
    sentences: [
      'Quadro 1: O sapo Pepe saiu feliz porque estava fazendo sol.',
      'Quadro 2: De repente começou a chover, mas Pepe abriu seu guarda-chuva sorrindo!',
    ],
    question: 'Por que o sapo Pepe continuou sorrindo mesmo com a chuva?',
    options: [
      'Porque ele trouxe um guarda-chuva',
      'Porque ele foi dormir em casa',
      'Porque ele perdeu a bola',
    ],
    correctAnswer: 'Porque ele trouxe um guarda-chuva',
    hint: 'Observe as figuras da tirinha e a fala do segundo quadro!',
    topicTag: 'H11 Texto verbal e não verbal',
  },
];

// 6. PALAVRAS DE MONSTRINHO (Pseudopalavras — Rota Fonológica / Fluência CNCA-PARC / SAEB)
export const PSEUDOWORD_QUESTIONS: ChoiceQuestion[] = [
  {
    kind: 'choice',
    id: 'ca-pseudo-1',
    territory: 'castelo',
    bimester: 2,
    bnccCode: 'EF12LP01',
    saebCode: 'H07',
    categoryLabel: 'Palavra de Monstrinho (CNCA/PARC)',
    difficulty: 1,
    prompt: 'Ouça o nome inventado do monstrinho e encontre como se escreve!',
    spokenPrompt: 'Atenção aos sons! O nome deste monstrinho é: BA-PA! Bapa!',
    visualBanner: '👾 NOME INVENTADO: ouça os sons!',
    phonicCue: 'Junte os pedacinhos: BA + PA!',
    emoji: '👾',
    word: 'BAPA',
    hint: 'Começa com BA e termina com PA: BAPA!',
    options: ['BAPA', 'PALA', 'MABO'],
    correctAnswer: 'BAPA',
    topicTag: 'Rota fonológica (pseudopalavra CV)',
  },
  {
    kind: 'choice',
    id: 'ca-pseudo-2',
    territory: 'castelo',
    bimester: 3,
    bnccCode: 'EF12LP01',
    saebCode: 'H07',
    categoryLabel: 'Palavra de Monstrinho (CNCA/PARC)',
    difficulty: 2,
    prompt: 'Qual é o nome inventado deste monstrinho?',
    spokenPrompt: 'Escute bem os fonemas: Vvvv-i... llll-o! Vilo!',
    visualBanner: '👾 DECODIFICAÇÃO FÔNICA',
    phonicCue: 'Vvvv + I = VI • Llll + O = LO',
    emoji: '🛸',
    word: 'VILO',
    hint: 'Começa com VI (vibrando o V) e termina com LO!',
    options: ['FILO', 'VILO', 'MULO'],
    correctAnswer: 'VILO',
    topicTag: 'Rota fonológica (V × F)',
  },
  {
    kind: 'choice',
    id: 'ca-pseudo-3',
    territory: 'castelo',
    bimester: 3,
    bnccCode: 'EF12LP01',
    saebCode: 'H07',
    categoryLabel: 'Palavra de Monstrinho (CNCA/PARC)',
    difficulty: 2,
    prompt: 'Qual é o nome inventado deste monstrinho simpático?',
    spokenPrompt: 'Escute bem as sílabas: DA-FE! Dafe!',
    visualBanner: '👾 ROTA FONOLÓGICA (SAEB/CNCA)',
    phonicCue: 'DA (D vibra) + FE (F ventinho)',
    emoji: '🤖',
    word: 'DAFE',
    hint: 'Começa com DA e termina com FE: DAFE!',
    options: ['TAFE', 'DAFE', 'DAVE'],
    correctAnswer: 'DAFE',
    topicTag: 'Rota fonológica (D/T e F/V)',
  },
  {
    kind: 'choice',
    id: 'ca-pseudo-4',
    territory: 'castelo',
    bimester: 3,
    bnccCode: 'EF12LP01',
    saebCode: 'H07',
    categoryLabel: 'Palavra de Monstrinho (CNCA/PARC)',
    difficulty: 2,
    prompt: 'Qual é o nome inventado deste monstrinho?',
    spokenPrompt: 'Escute o zumbido inicial: Zzzz-i... pô! Zipo!',
    visualBanner: '👾 DECODIFICAÇÃO (Z × S)',
    phonicCue: 'Zzzz + I = ZI • P + O = PO',
    emoji: '👽',
    word: 'ZIPO',
    hint: 'Começa com ZI (da abelhinha Z) e termina com PO!',
    options: ['SIPO', 'ZIPO', 'ZIBO'],
    correctAnswer: 'ZIPO',
    topicTag: 'Rota fonológica (Z × S)',
  },
  {
    kind: 'choice',
    id: 'ca-pseudo-5',
    territory: 'castelo',
    bimester: 3,
    bnccCode: 'EF12LP01',
    saebCode: 'H07',
    categoryLabel: 'Palavra de Monstrinho (CNCA/PARC)',
    difficulty: 2,
    prompt: 'Descubra o nome inventado deste monstrinho fofo!',
    spokenPrompt: 'Ouça cada pedacinho: TU-FU! Tufu!',
    visualBanner: '👾 LEITURA DE PSEUDOPALAVRA',
    phonicCue: 'TU + FU = TUFU!',
    emoji: '🐙',
    word: 'TUFU',
    hint: 'Começa com TU e termina com FU: TUFU!',
    options: ['DUFU', 'TUVU', 'TUFU'],
    correctAnswer: 'TUFU',
    topicTag: 'Rota fonológica (vogal U)',
  },
  {
    kind: 'choice',
    id: 'ca-pseudo-6',
    territory: 'castelo',
    bimester: 4,
    bnccCode: 'EF12LP01',
    saebCode: 'H08',
    categoryLabel: 'Palavra de Monstrinho Complexa (H08)',
    difficulty: 3,
    prompt: 'Desafio SAEB! Ouça o nome com encontro consonantal PR:',
    spokenPrompt: 'Atenção ao encontro P R: PRI-LO! Prilo!',
    visualBanner: '👾 SÍLABA COMPLEXA (CCV)',
    phonicCue: 'P + R + I = PRI • L + O = LO',
    emoji: '🐉',
    word: 'PRILO',
    hint: 'Começa com PRI (duas consoantes juntinhas) e termina com LO!',
    options: ['PILO', 'PRILO', 'BRILO'],
    correctAnswer: 'PRILO',
    topicTag: 'H08 Pseudopalavra CCV (PR)',
  },
];

export function buildMissionQuestions(
  territory: TerritoryId,
  difficultyLevel: 1 | 2 | 3,
  recentLogs: AttemptLog[],
  bimesterFilter?: BimesterNumber | null
): MissionQuestion[] {
  const missedSet = new Set(recentLogs.flatMap((l) => l.missedTopics));

  const prioritize = <
    T extends { difficulty: 1 | 2 | 3; topicTag: string; bimester: BimesterNumber }
  >(
    pool: T[],
    count: number
  ): T[] => {
    const scored = [...pool].sort((a, b) => {
      const aBim = bimesterFilter ? (a.bimester === bimesterFilter ? -3 : 0) : 0;
      const bBim = bimesterFilter ? (b.bimester === bimesterFilter ? -3 : 0) : 0;
      const aMissed = missedSet.has(a.topicTag) ? -2 : 0;
      const bMissed = missedSet.has(b.topicTag) ? -2 : 0;
      const aDist = Math.abs(a.difficulty - difficultyLevel);
      const bDist = Math.abs(b.difficulty - difficultyLevel);
      return aBim + aMissed + aDist - (bBim + bMissed + bDist);
    });
    return scored.slice(0, Math.min(count, scored.length));
  };

  if (territory === 'floresta') {
    return prioritize(LETTER_QUESTIONS, 5);
  }
  if (territory === 'ilha') {
    // Keep the iconic SAPO demo first when starting
    const rest = prioritize(SYLLABLE_QUESTIONS.slice(1), 4);
    return [SYLLABLE_QUESTIONS[0], ...rest];
  }
  if (territory === 'reino') {
    return prioritize(WORD_EXERCISES, 5);
  }
  if (territory === 'trem') {
    return prioritize(SENTENCE_EXERCISES, 4);
  }
  if (territory === 'vila') {
    return prioritize(STORY_QUESTIONS, 3);
  }

  // Castelo dos Leitores: adaptive SAEB/CNCA challenge + Pseudoword fluency item
  return [
    ...prioritize(PSEUDOWORD_QUESTIONS, 1),
    ...prioritize(LETTER_QUESTIONS, 1),
    ...prioritize(SYLLABLE_QUESTIONS, 1),
    ...prioritize(WORD_EXERCISES, 1),
    ...prioritize(SENTENCE_EXERCISES, 1),
  ];
}

// Caderno de Leitura Digital em Sequência Fônica Cumulativa (1º ao 4º Bimestre)
export const READING_NOTEBOOK_DAYS: ReadingNotebookDay[] = [
  {
    id: 'bim1-vogais',
    bimester: 1,
    cncaCycle: 'Ciclo I',
    title: '1º Bim — Vogais e Encontros',
    subtitle: '10 primeiras leituras com vogais e sílabas bem simples',
    phonicFocus: 'Vogais (A, E, I, O, U) + Encontros Vocálicos',
    words: [
      { word: 'OI', syllables: ['OI'], emoji: '👋', tip: 'Encontro vocálico: O + I', promptKey: 'word_oi' },
      { word: 'AI', syllables: ['AI'], emoji: '🩹', tip: 'Encontro vocálico: A + I', promptKey: 'word_ai' },
      { word: 'AU', syllables: ['AU'], emoji: '🐶', tip: 'Som do cachorrinho: A + U', promptKey: 'word_au' },
      { word: 'EU', syllables: ['EU'], emoji: '🙋', tip: 'Encontro vocálico: E + U', promptKey: 'word_eu' },
      { word: 'UI', syllables: ['UI'], emoji: '😮', tip: 'Encontro vocálico: U + I', promptKey: 'word_ui' },
      { word: 'LUA', syllables: ['LU', 'A'], emoji: '🌙', tip: 'Llll-u + A', promptKey: 'word_lua' },
      { word: 'UVA', syllables: ['U', 'VA'], emoji: '🍇', tip: 'Começa com a vogal U', promptKey: 'word_uva' },
      { word: 'OVO', syllables: ['O', 'VO'], emoji: '🥚', tip: 'Começa e termina com O', promptKey: 'word_ovo' },
      { word: 'ASA', syllables: ['A', 'SA'], emoji: '🪽', tip: 'Começa com A aberto', promptKey: 'word_asa' },
      { word: 'EMA', syllables: ['E', 'MA'], emoji: '🦤', tip: 'Começa com E: E + MA', promptKey: 'word_ema' },
    ],
  },
  {
    id: 'bim2-continuas',
    bimester: 2,
    cncaCycle: 'Ciclo II',
    title: '2º Bim — Sons Contínuos (V, F, S, M, L)',
    subtitle: '10 palavras com consoantes que podemos "esticar" no método fônico',
    phonicFocus: 'Consoantes prolongáveis: F, V, S, Z, M, N, L',
    words: [
      { word: 'SAPO', syllables: ['SA', 'PO'], emoji: '🐸', tip: 'Ssss + A = SA', promptKey: 'word_sapo' },
      { word: 'FOCA', syllables: ['FO', 'CA'], emoji: '🦭', tip: 'Ffff + O = FO', promptKey: 'word_foca' },
      { word: 'VACA', syllables: ['VA', 'CA'], emoji: '🐄', tip: 'Vvvv + A = VA (vibra!)', promptKey: 'word_vaca' },
      { word: 'VELA', syllables: ['VE', 'LA'], emoji: '🕯️', tip: 'Vvvv + E = VE', promptKey: 'word_vela' },
      { word: 'MALA', syllables: ['MA', 'LA'], emoji: '🧳', tip: 'Mmmm + A = MA', promptKey: 'word_mala' },
      { word: 'LAGO', syllables: ['LA', 'GO'], emoji: '🏞️', tip: 'Llll + A = LA', promptKey: 'word_lago' },
      { word: 'SOLA', syllables: ['SO', 'LA'], emoji: '👟', tip: 'Ssss + O = SO', promptKey: 'word_sola' },
      { word: 'NAVE', syllables: ['NA', 'VE'], emoji: '🚀', tip: 'Nnnn + A = NA', promptKey: 'word_nave' },
      { word: 'MOLA', syllables: ['MO', 'LA'], emoji: '🌀', tip: 'Rima com SOLA e BOLA!', promptKey: 'word_mola' },
      { word: 'FADA', syllables: ['FA', 'DA'], emoji: '🧚', tip: 'Ffff + A = FA', promptKey: 'word_fada' },
    ],
  },
  {
    id: 'bim3-pares',
    bimester: 3,
    cncaCycle: 'Ciclo II → III',
    title: '3º Bim — Pares P/B, T/D, C/G',
    subtitle: '10 palavras para treinar discriminação auditiva e trissílabas',
    phonicFocus: 'Consoantes oclusivas e pares surdos/sonoros',
    words: [
      { word: 'PATO', syllables: ['PA', 'TO'], emoji: '🦆', tip: 'Estalo suave do P', promptKey: 'word_pato' },
      { word: 'BOLA', syllables: ['BO', 'LA'], emoji: '⚽', tip: 'Som forte do B', promptKey: 'word_bola' },
      { word: 'GATO', syllables: ['GA', 'TO'], emoji: '🐱', tip: 'Rima com PATO!', promptKey: 'word_gato' },
      { word: 'DADO', syllables: ['DA', 'DO'], emoji: '🎲', tip: 'Som vibrante do D', promptKey: 'word_dado' },
      { word: 'CASA', syllables: ['CA', 'SA'], emoji: '🏠', tip: 'C com som de /k/', promptKey: 'word_casa' },
      { word: 'TATU', syllables: ['TA', 'TU'], emoji: '🦔', tip: 'Tic-tac do T', promptKey: 'word_tatu' },
      { word: 'PIPA', syllables: ['PI', 'PA'], emoji: '🪁', tip: 'Repete a letra P', promptKey: 'word_pipa' },
      { word: 'BONECA', syllables: ['BO', 'NE', 'CA'], emoji: '🪆', tip: 'Três sílabas canônicas', promptKey: 'word_boneca' },
      { word: 'PIPOCA', syllables: ['PI', 'PO', 'CA'], emoji: '🍿', tip: 'Três palmas: PI-PO-CA', promptKey: 'word_pipoca' },
      { word: 'CAVALO', syllables: ['CA', 'VA', 'LO'], emoji: '🐴', tip: 'Três sílabas: CA-VA-LO', promptKey: 'word_cavalo' },
    ],
  },
  {
    id: 'bim4-complexas',
    bimester: 4,
    cncaCycle: 'Ciclo III → SAEB',
    title: '4º Bim — Sílabas Complexas e Dígrafos',
    subtitle: '10 palavras com CVC, encontros consonantais e CH/LH/NH/RR/SS',
    phonicFocus: 'H08 — Sílabas não canônicas e dígrafos',
    words: [
      { word: 'SOL', syllables: ['SOL'], emoji: '☀️', tip: 'Sílaba CVC terminada em L', promptKey: 'word_sol' },
      { word: 'MAR', syllables: ['MAR'], emoji: '🌊', tip: 'Sílaba CVC terminada em R', promptKey: 'word_mar' },
      { word: 'FLOR', syllables: ['FLOR'], emoji: '🌸', tip: 'Encontro consonantal FL', promptKey: 'word_flor' },
      { word: 'PRATO', syllables: ['PRA', 'TO'], emoji: '🍽️', tip: 'Encontro PR: PRA + TO', promptKey: 'word_prato' },
      { word: 'CHAVE', syllables: ['CHA', 'VE'], emoji: '🔑', tip: 'Dígrafo CH (som de x)', promptKey: 'word_chave' },
      { word: 'MILHO', syllables: ['MI', 'LHO'], emoji: '🌽', tip: 'Dígrafo LH: MI + LHO', promptKey: 'word_milho' },
      { word: 'NINHO', syllables: ['NI', 'NHO'], emoji: '🪺', tip: 'Dígrafo NH: NI + NHO', promptKey: 'word_ninho' },
      { word: 'CARRO', syllables: ['CAR', 'RO'], emoji: '🚗', tip: 'Dígrafo RR (som forte)', promptKey: 'word_carro' },
      { word: 'PÁSSARO', syllables: ['PÁS', 'SA', 'RO'], emoji: '🐦', tip: 'Dígrafo SS + acento', promptKey: 'word_passaro' },
      { word: 'ÁRVORE', syllables: ['ÁR', 'VO', 'RE'], emoji: '🌳', tip: 'Começa com ÁR (VC)', promptKey: 'word_arvore' },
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
  { key: 'phoneme_a', label: 'Fonema Puro /a/ (Vogal A)', sampleText: 'Ááá! Som da vogal A, boca bem aberta, como em Abelha!' },
  { key: 'phoneme_f', label: 'Fonema Puro /f/ (Ventinho F)', sampleText: 'Ffff... Som do ventinho suave, como em Foca!' },
  { key: 'phoneme_v', label: 'Fonema Puro /v/ (Vibração V)', sampleText: 'Vvvv... Sinta a garganta vibrar, como em Vaca!' },
  { key: 'phoneme_s', label: 'Fonema Puro /s/ (Cobrinha S)', sampleText: 'Ssss... Som da cobrinha, como em Sapo!' },
  { key: 'phoneme_m', label: 'Fonema Puro /m/ (Comida gostosa M)', sampleText: 'Mmmm... Lábios fechados, como em Mala!' },
  { key: 'phoneme_p', label: 'Fonema Puro /p/ (Pipoca P)', sampleText: 'P-p! Som curtinho da pipoca estourando, como em Pato!' },
  { key: 'phoneme_ch', label: 'Dígrafo CH (Silêncio)', sampleText: 'Chhhh... Duas letras, um só som, como em Chave!' },
  { key: 'word_sapo', label: 'Palavra: SAPO (Ilha das Sílabas)', sampleText: 'Com qual sílaba começa a palavra Sapo? Ssss-a, po!' },
  { key: 'word_bola', label: 'Palavra: BOLA', sampleText: 'Bola! Bo-la! Com qual pedacinho começa?' },
  { key: 'word_pipoca', label: 'Palavra: PIPOCA', sampleText: 'Pipoca! Pi-po-ca! Monte cada sílaba na ordem.' },
];

export const ROADMAP_2027 = [
  { etapa: 'Janeiro', desenvolvimento: 'Criação da identidade visual e do protótipo', status: 'Concluído no MVP' },
  { etapa: 'Fevereiro', desenvolvimento: 'Jogos de letras, sons, vogais e quadro fônico', status: 'Incluído (Etapa 1)' },
  { etapa: 'Março', desenvolvimento: 'Aplicação piloto e avaliação diagnóstica', status: 'Pronto para piloto' },
  { etapa: 'Abril e maio', desenvolvimento: 'Jogos de sílabas, rimas, pares mínimos e palavras', status: 'Incluído (Etapa 1)' },
  { etapa: 'Junho e julho', desenvolvimento: 'Tesourinha das frases e gêneros textuais (BNCC/SAEB)', status: 'Incluído (Etapa 1)' },
  { etapa: 'Agosto a outubro', desenvolvimento: 'Ampliação dos jogos e acompanhamento CNCA', status: 'Etapas 2 e 3' },
  { etapa: 'Novembro', desenvolvimento: 'Avaliação dos resultados e fluência leitora', status: 'Etapa 2' },
  { etapa: 'Dezembro', desenvolvimento: 'Apresentação do projeto às escolas e SME', status: 'Relatórios A4 (Etapa 3)' },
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
          bnccCode: `${t.bnccCode} (${t.saebDescriptors})`,
          level: 'atencao',
          title: `Iniciar sondagem em ${t.title}`,
          recommendation: `Convidar ${student.name} para explorar o Quadro Fônico e a primeira missão em ${t.title} com áudio ativado para mapear ${t.saebDescriptors}.`,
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
        bnccCode: `${t.bnccCode} (${t.saebDescriptors})`,
        level: 'reforco',
        title: `Reforço fônico em ${t.title} (${accuracy}%)`,
        recommendation: `Trabalhar oralmente com pistas articulatórias do Quadro Fônico e fichas impressas${recentMissed.length ? ` focando em: ${recentMissed.join(', ')}` : ''}. Ative a fala pausada no Modo Inclusivo.`,
      });
    } else if (accuracy < 85) {
      suggestions.push({
        territory: t.id,
        bnccCode: `${t.bnccCode} (${t.saebDescriptors})`,
        level: 'atencao',
        title: `Consolidação em ${t.title} (${accuracy}%)`,
        recommendation: `Bom avanço! Repetir a trilha com palavras do Caderno de Leitura fônico para consolidar ${t.saebDescriptors}.`,
      });
    } else {
      suggestions.push({
        territory: t.id,
        bnccCode: `${t.bnccCode} (${t.saebDescriptors})`,
        level: 'destaque',
        title: `Domínio consistente em ${t.title} (${accuracy}%)`,
        recommendation: `${student.name} demonstra ótima segurança em ${t.saebDescriptors}. Pode avançar para o próximo bimestre da trilha!`,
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
    parentUid: '',
    createdByRole: 'parent',
    familyEmail: '',
    name: 'Explorador(a)',
    turma: '1º Ano — Piloto',
    turno: 'Manhã',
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
