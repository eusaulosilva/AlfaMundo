import type { BimesterNumber, DiagnosticHypothesis, LiteracyPhase } from '../types/alfamundo';

export interface DictationWordSpec {
  slot: 'polissilaba' | 'trissilaba' | 'dissilaba' | 'monossilaba';
  slotLabel: string;
  word: string;
  syllables: string[];
  emoji: string;
  spokenPrompt: string;
  promptKey: string;
}

export interface DiagnosticDictationDeck {
  id: string;
  bimester: BimesterNumber;
  semanticField: string;
  themeEmoji: string;
  description: string;
  words: DictationWordSpec[];
  sentence: {
    text: string;
    emoji: string;
    spokenPrompt: string;
    promptKey: string;
  };
}

export const DIAGNOSTIC_BNCC_CODES = [
  'EF01LP02',
  'EF01LP05',
  'EF01LP06',
  'EF01LP07',
  'EF01LP08',
] as const;

export const DIAGNOSTIC_LEVEL_ORDER: DiagnosticHypothesis[] = [
  'pre_silabico',
  'silabico_sem_valor',
  'silabico_com_valor',
  'silabico_alfabetico',
  'alfabetico',
];

export const DIAGNOSTIC_LEVEL_META: Record<
  DiagnosticHypothesis,
  {
    step: number;
    label: string;
    shortLabel: string;
    emoji: string;
    colorBg: string;
    colorText: string;
    colorBorder: string;
    pedagogicalTip: string;
  }
> = {
  pre_silabico: {
    step: 1,
    label: 'Pré-silábico',
    shortLabel: 'Pré-silábico',
    emoji: '🌱',
    colorBg: 'bg-rose-50',
    colorText: 'text-rose-900',
    colorBorder: 'border-rose-300',
    pedagogicalTip:
      'Trabalhar nome próprio, distinção letra/desenho (EF01LP04), rimas e consciência de palavras.',
  },
  silabico_sem_valor: {
    step: 2,
    label: 'Silábico sem valor sonoro',
    shortLabel: 'Silábico s/ som',
    emoji: '🌿',
    colorBg: 'bg-amber-50',
    colorText: 'text-amber-950',
    colorBorder: 'border-amber-300',
    pedagogicalTip:
      'Reforçar contagem de sílabas com palmas e relação letra-som inicial das vogais e consoantes (EF01LP06/EF01LP07).',
  },
  silabico_com_valor: {
    step: 3,
    label: 'Silábico com valor sonoro',
    shortLabel: 'Silábico c/ som',
    emoji: '🌼',
    colorBg: 'bg-sky-50',
    colorText: 'text-sky-900',
    colorBorder: 'border-sky-300',
    pedagogicalTip:
      'Usar alfabeto móvel para confrontar hipóteses, formar sílabas CV e comparar sílabas iniciais/finais (EF01LP08).',
  },
  silabico_alfabetico: {
    step: 4,
    label: 'Silábico-alfabético',
    shortLabel: 'Siláb.-alfab.',
    emoji: '🚀',
    colorBg: 'bg-violet-50',
    colorText: 'text-violet-900',
    colorBorder: 'border-violet-300',
    pedagogicalTip:
      'Praticar montagem de palavras completas (Reino das Palavras) e leitura diária para estabilizar cada fonema-grafema.',
  },
  alfabetico: {
    step: 5,
    label: 'Alfabético',
    shortLabel: 'Alfabético',
    emoji: '🏆',
    colorBg: 'bg-emerald-50',
    colorText: 'text-emerald-900',
    colorBorder: 'border-emerald-300',
    pedagogicalTip:
      'Avançar para sílabas complexas, segmentação de frases (EF01LP12), fluência 60 PPM e leitura de pequenos textos.',
  },
};

export const DIAGNOSTIC_DICTATION_DECKS: DiagnosticDictationDeck[] = [
  {
    id: 'sondagem_animais',
    bimester: 1,
    semanticField: 'Animais',
    themeEmoji: '🐘',
    description: '4 animais (da palavra maior até a menor) + 1 frase simples.',
    words: [
      {
        slot: 'polissilaba',
        slotLabel: 'Polissílaba (4 sílabas)',
        word: 'ELEFANTE',
        syllables: ['E', 'LE', 'FAN', 'TE'],
        emoji: '🐘',
        spokenPrompt: 'Escreva do seu jeitinho a palavra: elefante.',
        promptKey: 'diag_elefante',
      },
      {
        slot: 'trissilaba',
        slotLabel: 'Trissílaba (3 sílabas)',
        word: 'MACACO',
        syllables: ['MA', 'CA', 'CO'],
        emoji: '🐒',
        spokenPrompt: 'Agora escreva a palavra: macaco.',
        promptKey: 'diag_macaco',
      },
      {
        slot: 'dissilaba',
        slotLabel: 'Dissílaba (2 sílabas)',
        word: 'SAPO',
        syllables: ['SA', 'PO'],
        emoji: '🐸',
        spokenPrompt: 'Agora escreva a palavra: sapo.',
        promptKey: 'diag_sapo',
      },
      {
        slot: 'monossilaba',
        slotLabel: 'Monossílaba (1 sílaba)',
        word: 'RÃ',
        syllables: ['RÃ'],
        emoji: '🐸',
        spokenPrompt: 'Agora escreva a palavrinha bem curtinha: rã.',
        promptKey: 'diag_ra',
      },
    ],
    sentence: {
      text: 'O SAPO PULA NO LAGO',
      emoji: '🌊',
      spokenPrompt: 'Por último, escreva do seu jeitinho a frase: o sapo pula no lago.',
      promptKey: 'diag_frase_animais',
    },
  },
  {
    id: 'sondagem_brinquedos',
    bimester: 2,
    semanticField: 'Brinquedos',
    themeEmoji: '🧸',
    description: '4 brinquedos do campo semântico infantil + 1 frase.',
    words: [
      {
        slot: 'polissilaba',
        slotLabel: 'Polissílaba (4 sílabas)',
        word: 'BICICLETA',
        syllables: ['BI', 'CI', 'CLE', 'TA'],
        emoji: '🚲',
        spokenPrompt: 'Escreva do seu jeitinho a palavra: bicicleta.',
        promptKey: 'diag_bicicleta',
      },
      {
        slot: 'trissilaba',
        slotLabel: 'Trissílaba (3 sílabas)',
        word: 'BONECA',
        syllables: ['BO', 'NE', 'CA'],
        emoji: '🪆',
        spokenPrompt: 'Agora escreva a palavra: boneca.',
        promptKey: 'diag_boneca',
      },
      {
        slot: 'dissilaba',
        slotLabel: 'Dissílaba (2 sílabas)',
        word: 'BOLA',
        syllables: ['BO', 'LA'],
        emoji: '⚽',
        spokenPrompt: 'Agora escreva a palavra: bola.',
        promptKey: 'diag_bola',
      },
      {
        slot: 'monossilaba',
        slotLabel: 'Monossílaba (1 sílaba)',
        word: 'PÁ',
        syllables: ['PÁ'],
        emoji: '🏖️',
        spokenPrompt: 'Agora escreva a palavrinha bem curtinha: pá.',
        promptKey: 'diag_pa',
      },
    ],
    sentence: {
      text: 'A BOLA ROLA NA SALA',
      emoji: '⚽',
      spokenPrompt: 'Por último, escreva a frase: a bola rola na sala.',
      promptKey: 'diag_frase_brinquedos',
    },
  },
  {
    id: 'sondagem_alimentos',
    bimester: 3,
    semanticField: 'Alimentos',
    themeEmoji: '🍉',
    description: '4 alimentos familiares do 1º ano + 1 frase simples.',
    words: [
      {
        slot: 'polissilaba',
        slotLabel: 'Polissílaba (4 sílabas)',
        word: 'MELANCIA',
        syllables: ['ME', 'LAN', 'CI', 'A'],
        emoji: '🍉',
        spokenPrompt: 'Escreva do seu jeitinho a palavra: melancia.',
        promptKey: 'diag_melancia',
      },
      {
        slot: 'trissilaba',
        slotLabel: 'Trissílaba (3 sílabas)',
        word: 'PIPOCA',
        syllables: ['PI', 'PO', 'CA'],
        emoji: '🍿',
        spokenPrompt: 'Agora escreva a palavra: pipoca.',
        promptKey: 'diag_pipoca',
      },
      {
        slot: 'dissilaba',
        slotLabel: 'Dissílaba (2 sílabas)',
        word: 'BOLO',
        syllables: ['BO', 'LO'],
        emoji: '🎂',
        spokenPrompt: 'Agora escreva a palavra: bolo.',
        promptKey: 'diag_bolo',
      },
      {
        slot: 'monossilaba',
        slotLabel: 'Monossílaba (1 sílaba)',
        word: 'PÃO',
        syllables: ['PÃO'],
        emoji: '🥖',
        spokenPrompt: 'Agora escreva a palavrinha curtinha: pão.',
        promptKey: 'diag_pao',
      },
    ],
    sentence: {
      text: 'ANA COME PIPOCA DOCE',
      emoji: '🍿',
      spokenPrompt: 'Por último, escreva a frase: Ana come pipoca doce.',
      promptKey: 'diag_frase_alimentos',
    },
  },
  {
    id: 'sondagem_natureza',
    bimester: 4,
    semanticField: 'Natureza',
    themeEmoji: '🦋',
    description: '4 palavras da natureza (4, 3, 2 e 1 sílaba) + 1 frase.',
    words: [
      {
        slot: 'polissilaba',
        slotLabel: 'Polissílaba (4 sílabas)',
        word: 'BORBOLETA',
        syllables: ['BOR', 'BO', 'LE', 'TA'],
        emoji: '🦋',
        spokenPrompt: 'Escreva do seu jeitinho a palavra: borboleta.',
        promptKey: 'diag_borboleta',
      },
      {
        slot: 'trissilaba',
        slotLabel: 'Trissílaba (3 sílabas)',
        word: 'ÁRVORE',
        syllables: ['ÁR', 'VO', 'RE'],
        emoji: '🌳',
        spokenPrompt: 'Agora escreva a palavra: árvore.',
        promptKey: 'diag_arvore',
      },
      {
        slot: 'dissilaba',
        slotLabel: 'Dissílaba (2 sílabas)',
        word: 'LAGO',
        syllables: ['LA', 'GO'],
        emoji: '🏞️',
        spokenPrompt: 'Agora escreva a palavra: lago.',
        promptKey: 'diag_lago',
      },
      {
        slot: 'monossilaba',
        slotLabel: 'Monossílaba (1 sílaba)',
        word: 'SOL',
        syllables: ['SOL'],
        emoji: '☀️',
        spokenPrompt: 'Agora escreva a palavrinha curtinha: sol.',
        promptKey: 'diag_sol',
      },
    ],
    sentence: {
      text: 'O SOL BRILHA NO LAGO',
      emoji: '☀️',
      spokenPrompt: 'Por último, escreva a frase: o sol brilha no lago.',
      promptKey: 'diag_frase_natureza',
    },
  },
];

function stripAccentsUpper(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}

/**
 * Phonetic normalization for common 1st-grade Brazilian Portuguese alphabetic substitutions
 * (e.g. C/K/Q, S/Z/Ç, X/CH, final O/U, E/I, U/L) so early alphabetic writing is recognized fairly.
 */
function phoneticNormalizePtBr(cleanUpper: string): string {
  return cleanUpper
    .replace(/CH/g, 'X')
    .replace(/QU/g, 'K')
    .replace(/C(?=[EI])/g, 'S')
    .replace(/C/g, 'K')
    .replace(/Z/g, 'S')
    .replace(/SS/g, 'S')
    .replace(/RR/g, 'R')
    .replace(/G(?=[EI])/g, 'J')
    .replace(/Y/g, 'I')
    .replace(/W/g, 'V')
    .replace(/H/g, '')
    .replace(/O$/g, 'U')
    .replace(/E$/g, 'I')
    .replace(/L$/g, 'U');
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i += 1) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

function syllablePhoneticCoverage(written: string, syllables: string[]): number {
  if (!written || syllables.length === 0) return 0;
  const wPhon = phoneticNormalizePtBr(written);
  let matchedSyllables = 0;
  let searchFrom = 0;

  for (const syl of syllables) {
    const sClean = phoneticNormalizePtBr(stripAccentsUpper(syl));
    if (!sClean) continue;
    let foundIdx = -1;
    for (let i = searchFrom; i < wPhon.length; i += 1) {
      if (sClean.includes(wPhon[i])) {
        foundIdx = i;
        break;
      }
    }
    if (foundIdx >= 0) {
      matchedSyllables += 1;
      searchFrom = foundIdx + 1;
    }
  }
  return matchedSyllables / syllables.length;
}

export interface PsychogenesisAnalysis {
  suggestedHypothesis: DiagnosticHypothesis;
  suggestedReason: string;
}

/**
 * Classificação inicial heurística baseada na psicogênese da língua escrita (Ferreiro & Teberosky),
 * sempre sujeita à validação e ajuste pedagógico da professora.
 */
export function classifyPsychogenesis(
  deck: DiagnosticDictationDeck,
  written: {
    polissilaba: string;
    trissilaba: string;
    dissilaba: string;
    monossilaba: string;
  }
): PsychogenesisAnalysis {
  const entries = deck.words.map((spec) => {
    const raw = written[spec.slot] || '';
    const cleanWritten = stripAccentsUpper(raw);
    const cleanTarget = stripAccentsUpper(spec.word);
    const phonWritten = phoneticNormalizePtBr(cleanWritten);
    const phonTarget = phoneticNormalizePtBr(cleanTarget);
    const maxLen = Math.max(1, phonWritten.length, phonTarget.length);
    const similarity = cleanWritten
      ? Math.max(0, 1 - levenshtein(phonWritten, phonTarget) / maxLen)
      : 0;
    const sylCount = spec.syllables.length;
    const sylCoverage = syllablePhoneticCoverage(cleanWritten, spec.syllables);
    const isNearSyllableCount =
      cleanWritten.length > 0 && Math.abs(cleanWritten.length - sylCount) <= 1;
    const isBetweenSylAndFull =
      cleanWritten.length > sylCount && cleanWritten.length < cleanTarget.length;

    return {
      spec,
      cleanWritten,
      cleanTarget,
      sylCount,
      similarity,
      sylCoverage,
      isNearSyllableCount,
      isBetweenSylAndFull,
    };
  });

  const nonEmpty = entries.filter((e) => e.cleanWritten.length > 0);
  if (nonEmpty.length === 0) {
    return {
      suggestedHypothesis: 'pre_silabico',
      suggestedReason:
        'Ainda não foram registradas letras nas palavras ditadas; sugere-se iniciar pela fase Pré-silábica e validar presencialmente.',
    };
  }

  const avgSimilarity =
    entries.reduce((acc, e) => acc + e.similarity, 0) / entries.length;
  const avgSylCoverage =
    entries.reduce((acc, e) => acc + e.sylCoverage, 0) / entries.length;
  const alphabeticWords = entries.filter((e) => e.similarity >= 0.74).length;
  const nearSylCountWords = entries.filter((e) => e.isNearSyllableCount).length;
  const betweenSylAndFullWords = entries.filter(
    (e) => (e.isBetweenSylAndFull || e.similarity >= 0.6) && e.sylCoverage >= 0.65
  ).length;
  const strongPhoneticWords = entries.filter((e) => e.sylCoverage >= 0.5).length;

  // 1. Alfabético: consistent phoneme-grapheme mapping across words
  if (alphabeticWords >= 3 || avgSimilarity >= 0.76) {
    return {
      suggestedHypothesis: 'alfabetico',
      suggestedReason: `Mapeamento fonema-grafema consistente (${alphabeticWords}/4 palavras com escrita alfabética, média ${Math.round(avgSimilarity * 100)}%).`,
    };
  }

  // 2. Silábico-alfabético: combines full syllables with single-letter syllables
  if (
    alphabeticWords >= 1 ||
    (betweenSylAndFullWords >= 2 && avgSylCoverage >= 0.65) ||
    (avgSimilarity >= 0.52 && avgSylCoverage >= 0.7)
  ) {
    return {
      suggestedHypothesis: 'silabico_alfabetico',
      suggestedReason: `Escrita em transição: alterna sílabas completas e letras isoladas com valor sonoro (${Math.round(avgSylCoverage * 100)}% das sílabas representadas).`,
    };
  }

  // 3. Silábico com valor sonoro: ~1 letter per syllable using matching vowels/consonants
  if (strongPhoneticWords >= 2 && (nearSylCountWords >= 2 || avgSylCoverage >= 0.55)) {
    return {
      suggestedHypothesis: 'silabico_com_valor',
      suggestedReason: `Representa cada sílaba com letra de valor sonoro correspondente em ${strongPhoneticWords}/4 palavras (${Math.round(avgSylCoverage * 100)}% de correspondência silábica).`,
    };
  }

  // 4. Silábico sem valor sonoro: quantitative syllable control (~1 letter per syllable), low phonetic match
  const descendingLengthTrend =
    entries[0].cleanWritten.length >= entries[2].cleanWritten.length &&
    entries[1].cleanWritten.length >= entries[3].cleanWritten.length &&
    entries[0].cleanWritten.length > entries[3].cleanWritten.length;

  if (nearSylCountWords >= 3 || (nearSylCountWords >= 2 && descendingLengthTrend)) {
    return {
      suggestedHypothesis: 'silabico_sem_valor',
      suggestedReason: `Relaciona a quantidade de letras ao número de sílabas (${nearSylCountWords}/4 palavras), ainda sem estabilidade no valor sonoro.`,
    };
  }

  // 5. Pré-silábico: letter count and sound not yet tied to syllable segmentation
  return {
    suggestedHypothesis: 'pre_silabico',
    suggestedReason:
      'A escrita ainda não apresenta relação estável entre o número de letras/sons e as sílabas faladas; valide junto à leitura apontada da criança.',
  };
}

export function hypothesisToLiteracyPhase(h: DiagnosticHypothesis): LiteracyPhase {
  if (h === 'pre_silabico') return 'pre_silabico';
  if (h === 'silabico_sem_valor' || h === 'silabico_com_valor') return 'silabico';
  if (h === 'silabico_alfabetico') return 'silabico_alfabetico';
  return 'alfabetico';
}
