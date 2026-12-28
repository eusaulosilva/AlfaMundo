export const INITIAL_SYLLABLE_WORKSHEET: ReadonlyArray<{
  id: string;
  emoji: string;
  word: string;
  correctSyllable: string;
  options: [string, string, string];
}> = [
  { id: 'syl_sapo', emoji: '🐸', word: 'SAPO', correctSyllable: 'SA', options: ['SA', 'PA', 'MA'] },
  { id: 'syl_pato', emoji: '🦆', word: 'PATO', correctSyllable: 'PA', options: ['BA', 'PA', 'MA'] },
  { id: 'syl_bola', emoji: '⚽', word: 'BOLA', correctSyllable: 'BO', options: ['PO', 'BO', 'LO'] },
  { id: 'syl_foca', emoji: '🦭', word: 'FOCA', correctSyllable: 'FO', options: ['FO', 'VO', 'FA'] },
  { id: 'syl_banana', emoji: '🍌', word: 'BANANA', correctSyllable: 'BA', options: ['MA', 'BA', 'NA'] },
  { id: 'syl_mala', emoji: '🧳', word: 'MALA', correctSyllable: 'MA', options: ['MA', 'LA', 'PA'] },
  { id: 'syl_gato', emoji: '🐱', word: 'GATO', correctSyllable: 'GA', options: ['CA', 'TA', 'GA'] },
  { id: 'syl_casa', emoji: '🏠', word: 'CASA', correctSyllable: 'CA', options: ['CA', 'SA', 'VA'] },
];

export const RHYME_PAIRS_WORKSHEET: ReadonlyArray<{
  id: string;
  leftEmoji: string;
  leftWord: string;
  correctRightWord: string;
  rightEmoji: string;
  rightWord: string;
}> = [
  { id: 'rima_1', leftEmoji: '🦆', leftWord: 'PATO', correctRightWord: 'GATO', rightEmoji: '🌀', rightWord: 'MOLA' },
  { id: 'rima_2', leftEmoji: '⚽', leftWord: 'BOLA', correctRightWord: 'MOLA', rightEmoji: '🍞', rightWord: 'PÃO' },
  { id: 'rima_3', leftEmoji: '🧳', leftWord: 'MALA', correctRightWord: 'SALA', rightEmoji: '🐱', rightWord: 'GATO' },
  { id: 'rima_4', leftEmoji: '🪽', leftWord: 'ASA', correctRightWord: 'CASA', rightEmoji: '🦁', rightWord: 'LEÃO' },
  { id: 'rima_5', leftEmoji: '✋', leftWord: 'MÃO', correctRightWord: 'PÃO', rightEmoji: '🛋️', rightWord: 'SALA' },
  { id: 'rima_6', leftEmoji: '🎈', leftWord: 'BALÃO', correctRightWord: 'LEÃO', rightEmoji: '🏠', rightWord: 'CASA' },
];

export const MINIMAL_PAIRS_WORKSHEET: ReadonlyArray<{
  id: string;
  emoji: string;
  a: string;
  b: string;
  correct: string;
  cue: string;
}> = [
  { id: 'par_fv_1', emoji: '🐄', a: 'FACA', b: 'VACA', correct: 'VACA', cue: 'F (VENTO) × V (VIBRA)' },
  { id: 'par_fv_2', emoji: '📸', a: 'FOTO', b: 'VOTO', correct: 'FOTO', cue: 'F (VENTO) × V (VIBRA)' },
  { id: 'par_pb_1', emoji: '🦆', a: 'PATO', b: 'BATO', correct: 'PATO', cue: 'P (SUAVE) × B (FORTE)' },
  { id: 'par_pb_2', emoji: '🍰', a: 'POLO', b: 'BOLO', correct: 'BOLO', cue: 'P (SUAVE) × B (FORTE)' },
  { id: 'par_td_1', emoji: '☀️', a: 'TIA', b: 'DIA', correct: 'DIA', cue: 'T (SUAVE) × D (VIBRA)' },
  { id: 'par_td_2', emoji: '🏍️', a: 'MOTO', b: 'MODO', correct: 'MOTO', cue: 'T (SUAVE) × D (VIBRA)' },
];

export const WORD_BUILD_WORKSHEET: ReadonlyArray<{
  id: string;
  emoji: string;
  word: string;
  syllables: string[];
  scrambled: string[];
}> = [
  { id: 'wb_sapo', emoji: '🐸', word: 'SAPO', syllables: ['SA', 'PO'], scrambled: ['PO', 'SA'] },
  { id: 'wb_pipoca', emoji: '🍿', word: 'PIPOCA', syllables: ['PI', 'PO', 'CA'], scrambled: ['CA', 'PI', 'PO'] },
  { id: 'wb_boneca', emoji: '🪆', word: 'BONECA', syllables: ['BO', 'NE', 'CA'], scrambled: ['NE', 'CA', 'BO'] },
  { id: 'wb_panela', emoji: '🥘', word: 'PANELA', syllables: ['PA', 'NE', 'LA'], scrambled: ['LA', 'PA', 'NE'] },
  { id: 'wb_chave', emoji: '🔑', word: 'CHAVE', syllables: ['CHA', 'VE'], scrambled: ['VE', 'CHA'] },
  { id: 'wb_prato', emoji: '🍽️', word: 'PRATO', syllables: ['PRA', 'TO'], scrambled: ['TO', 'PRA'] },
];

export const GLUED_SENTENCES_WORKSHEET: ReadonlyArray<{
  id: string;
  emoji: string;
  words: string[];
  glued: string;
}> = [
  { id: 'glue_1', emoji: '🐸', words: ['O', 'SAPO', 'PULA', 'NO', 'LAGO'], glued: 'OSAPOPULANOLAGO' },
  { id: 'glue_2', emoji: '⚽', words: ['A', 'BOLA', 'ROLA', 'NA', 'SALA'], glued: 'ABOLAROLANASALA' },
  { id: 'glue_3', emoji: '🐱', words: ['O', 'GATO', 'BEBE', 'LEITE'], glued: 'OGATOBEBELEITE' },
  { id: 'glue_4', emoji: '🦆', words: ['O', 'PATO', 'NADA', 'BEM'], glued: 'OPATONADABEM' },
  { id: 'glue_5', emoji: '📖', words: ['ANA', 'LÊ', 'O', 'LIVRO'], glued: 'ANALÊOLIVRO' },
];

export const SENTENCE_TRAIN_WORKSHEET: ReadonlyArray<{
  id: string;
  emoji: string;
  words: string[];
  scrambled: string[];
}> = [
  { id: 'tr_ws_1', emoji: '🐱', words: ['O', 'GATO', 'BEBE', 'LEITE.'], scrambled: ['BEBE', 'O', 'LEITE.', 'GATO'] },
  { id: 'tr_ws_2', emoji: '📖', words: ['ANA', 'LÊ', 'O', 'LIVRO.'], scrambled: ['LIVRO.', 'ANA', 'O', 'LÊ'] },
  { id: 'tr_ws_3', emoji: '🐸', words: ['O', 'SAPO', 'PULA', 'NO', 'LAGO.'], scrambled: ['NO', 'PULA', 'O', 'LAGO.', 'SAPO'] },
  { id: 'tr_ws_4', emoji: '⚽', words: ['A', 'BOLA', 'ROLA', 'NA', 'SALA.'], scrambled: ['ROLA', 'A', 'SALA.', 'BOLA', 'NA'] },
  { id: 'tr_ws_5', emoji: '🦉', words: ['A', 'CORUJA', 'LUMI', 'AMA', 'LER!'], scrambled: ['AMA', 'LUMI', 'A', 'LER!', 'CORUJA'] },
];

export const LETTERS_H01_H03_WORKSHEET: {
  symbolGrid: ReadonlyArray<{ token: string; isLetter: boolean }>;
  casePairs: ReadonlyArray<{ upper: string; lowerRight: string; correctLower: string }>;
} = {
  symbolGrid: [
    { token: 'A', isLetter: true },
    { token: '7', isLetter: false },
    { token: '@', isLetter: false },
    { token: 'M', isLetter: true },
    { token: '#', isLetter: false },
    { token: '3', isLetter: false },
    { token: 'E', isLetter: true },
    { token: '?', isLetter: false },
    { token: 'S', isLetter: true },
    { token: '9', isLetter: false },
    { token: '★', isLetter: false },
    { token: 'B', isLetter: true },
    { token: '4', isLetter: false },
    { token: '%', isLetter: false },
    { token: 'P', isLetter: true },
  ],
  casePairs: [
    { upper: 'A', lowerRight: 'b', correctLower: 'a' },
    { upper: 'B', lowerRight: 'e', correctLower: 'b' },
    { upper: 'D', lowerRight: 'a', correctLower: 'd' },
    { upper: 'E', lowerRight: 'm', correctLower: 'e' },
    { upper: 'G', lowerRight: 'd', correctLower: 'g' },
    { upper: 'M', lowerRight: 'g', correctLower: 'm' },
  ],
};

export interface SaebSimuladoQuestion {
  number: number;
  saebCode: string;
  bnccCode: string;
  prompt: string;
  stimulus?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export const SAEB_SIMULADO_WORKSHEET: ReadonlyArray<SaebSimuladoQuestion> = [
  {
    number: 1,
    saebCode: 'H01',
    bnccCode: 'EF01LP04',
    prompt: 'MARQUE O QUADRINHO QUE MOSTRA APENAS LETRAS DO ALFABETO:',
    options: ['4 - 8 - 2', '@ - # - ?', 'M - A - P', '5 - B - !'],
    correctIndex: 2,
  },
  {
    number: 2,
    saebCode: 'H02',
    bnccCode: 'EF01LP11',
    prompt: 'QUAL LETRA MINÚSCULA É IGUAL À LETRA MAIÚSCULA EM DESTAQUE?',
    stimulus: 'B  ➜  ?',
    options: ['d', 'b', 'p', 'q'],
    correctIndex: 1,
  },
  {
    number: 3,
    saebCode: 'H04',
    bnccCode: 'EF01LP12',
    prompt: 'MARQUE A FRASE ESCRITA COM OS ESPAÇOS CERTOS ENTRE AS PALAVRAS:',
    options: ['OSAPOPULA.', 'O SAPOPULA.', 'O SAPO PULA.', 'OSAPO PULA.'],
    correctIndex: 2,
  },
  {
    number: 4,
    saebCode: 'H05',
    bnccCode: 'EF01LP08',
    prompt: 'QUAL PALAVRA RIMA COM A FIGURA ABAIXO (TERMINA COM O MESMO SOM)?',
    stimulus: '🦆 PATO',
    options: ['BOLA', 'GATO', 'CASA', 'SAPO'],
    correctIndex: 1,
  },
  {
    number: 5,
    saebCode: 'H06',
    bnccCode: 'EF01LP06',
    prompt: 'QUANTAS SÍLABAS (PEDACINHOS) TEM A PALAVRA DA FIGURA?',
    stimulus: '🍿 PIPOCA',
    options: ['1 SÍLABA', '2 SÍLABAS', '3 SÍLABAS', '4 SÍLABAS'],
    correctIndex: 2,
  },
  {
    number: 6,
    saebCode: 'H07',
    bnccCode: 'EF01LP07',
    prompt: 'MARQUE A PALAVRA QUE CORRESPONDE À FIGURA:',
    stimulus: '🐄',
    options: ['FACA', 'VACA', 'MALA', 'FOCA'],
    correctIndex: 1,
  },
  {
    number: 7,
    saebCode: 'H08',
    bnccCode: 'EF12LP01',
    prompt: 'MARQUE A PALAVRA COM DÍGRAFO CH QUE COMBINA COM A FIGURA:',
    stimulus: '🔑',
    options: ['CASA', 'CHAVE', 'SAPO', 'BOLA'],
    correctIndex: 1,
  },
  {
    number: 8,
    saebCode: 'H09',
    bnccCode: 'EF01LP12',
    prompt: 'OBSERVE A CENA E MARQUE A FRASE QUE COMBINA COM ELA:',
    stimulus: '🐱 🥛',
    options: [
      'O PATO NADA NO RIO.',
      'O GATO BEBE LEITE.',
      'A VACA COME CAPIM.',
      'A BOLA ROLA NA SALA.',
    ],
    correctIndex: 1,
  },
  {
    number: 9,
    saebCode: 'H10',
    bnccCode: 'EF12LP04',
    prompt: 'LEIA O BILHETE: "ANA, TRAGA O LIVRO NA SEXTA. PROFESSORA." — EM QUAL DIA ANA DEVE LEVAR O LIVRO?',
    options: ['SEGUNDA', 'TERÇA', 'QUINTA', 'SEXTA'],
    correctIndex: 3,
  },
  {
    number: 10,
    saebCode: 'H11',
    bnccCode: 'EF01LP16',
    prompt: 'PARA QUE SERVE O TEXTO LIDO NA QUESTÃO 9?',
    options: [
      'ENSINAR UMA RECEITA',
      'DAR UM RECADO (BILHETE)',
      'CONTAR UMA PIADA',
      'LISTAR COMPRAS',
    ],
    correctIndex: 1,
  },
];

export type SheetKind =
  | 'boletim'
  | 'simulado_saeb'
  | 'letras'
  | 'silabas'
  | 'rimas'
  | 'pares'
  | 'palavras'
  | 'tesourinha'
  | 'frases'
  | 'generos'
  | 'caderno';

export const PRINTABLE_SHEET_OPTIONS: ReadonlyArray<{ id: SheetKind; label: string }> = [
  { id: "boletim", label: "📑 Boletim BNCC/SAEB" },
  { id: "simulado_saeb", label: "🎯 Simulado SAEB (H01–H11)" },
  { id: "letras", label: "🔤 Letras & Sons (H01–H03)" },
  { id: "silabas", label: "🧩 Sílabas (H06)" },
  { id: "rimas", label: "🎵 Rimas (H05)" },
  { id: "pares", label: "🗣️ Pares Mínimos (H07)" },
  { id: "palavras", label: "🏰 Montar Palavras (H08)" },
  { id: "tesourinha", label: "✂️ Tesourinha (H04)" },
  { id: "frases", label: "🚂 Frases (H09)" },
  { id: "generos", label: "📝 Bilhete & Convite (H10/H11)" },
  { id: "caderno", label: "📓 Caderno 10 Palavras" },
];
