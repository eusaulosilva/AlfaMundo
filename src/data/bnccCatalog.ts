import type { BnccSkill } from '../types/alfamundo';

/**
 * Catálogo oficial de habilidades da BNCC — Língua Portuguesa — 1º Ano do Ensino Fundamental.
 * Foco pedagógico: consciência fonológica, Sistema de Escrita Alfabética (SEA),
 * decodificação e fluência leitora inicial.
 */
export const BNCC_SKILLS_1ANO_SEED: BnccSkill[] = [
  {
    code: 'EF01LP01',
    axis: 'Leitura/escuta (compartilhada e autônoma)',
    knowledgeObject: 'Protocolos de leitura',
    description:
      'Reconhecer que textos são lidos e escritos da esquerda para a direita e de cima para baixo da página.',
    bimesters: [1, 2],
    order: 1,
  },
  {
    code: 'EF01LP02',
    axis: 'Escrita (compartilhada e autônoma)',
    knowledgeObject: 'Correspondência fonema-grafema',
    description:
      'Escrever, espontaneamente ou por ditado, palavras e frases de forma alfabética — usando letras/grafemas que representem fonemas.',
    bimesters: [2, 3, 4],
    order: 2,
  },
  {
    code: 'EF01LP03',
    axis: 'Escrita (compartilhada e autônoma)',
    knowledgeObject: 'Construção do sistema alfabético / Convenções da escrita',
    description:
      'Observar escritas convencionais, comparando-as às suas produções escritas, percebendo semelhanças e diferenças.',
    bimesters: [1, 2, 3],
    order: 3,
  },
  {
    code: 'EF01LP04',
    axis: 'Análise linguística/semiótica (Alfabetização)',
    knowledgeObject: 'Conhecimento do alfabeto do português do Brasil',
    description:
      'Distinguir as letras do alfabeto de outros sinais gráficos (números, desenhos e símbolos).',
    bimesters: [1],
    order: 4,
  },
  {
    code: 'EF01LP05',
    axis: 'Análise linguística/semiótica (Alfabetização)',
    knowledgeObject: 'Construção do sistema alfabético',
    description:
      'Reconhecer o sistema de escrita alfabética como representação dos sons da fala.',
    bimesters: [1, 2],
    order: 5,
  },
  {
    code: 'EF01LP06',
    axis: 'Análise linguística/semiótica (Alfabetização)',
    knowledgeObject: 'Construção do sistema alfabético e da ortografia',
    description: 'Segmentar oralmente palavras em sílabas.',
    bimesters: [1, 2],
    order: 6,
  },
  {
    code: 'EF01LP07',
    axis: 'Análise linguística/semiótica (Alfabetização)',
    knowledgeObject: 'Construção do sistema alfabético e da ortografia',
    description: 'Identificar fonemas e sua representação por letras.',
    bimesters: [1, 2, 3],
    order: 7,
  },
  {
    code: 'EF01LP08',
    axis: 'Análise linguística/semiótica (Alfabetização)',
    knowledgeObject: 'Construção do sistema alfabético e da ortografia',
    description:
      'Relacionar elementos sonoros (sílabas, fonemas, partes de palavras) com sua representação escrita.',
    bimesters: [2, 3, 4],
    order: 8,
  },
  {
    code: 'EF01LP09',
    axis: 'Análise linguística/semiótica (Alfabetização)',
    knowledgeObject: 'Construção do sistema alfabético e da ortografia',
    description:
      'Comparar palavras, identificando semelhanças e diferenças entre sons de sílabas iniciais, mediais e finais.',
    bimesters: [2, 3],
    order: 9,
  },
  {
    code: 'EF01LP10',
    axis: 'Análise linguística/semiótica (Alfabetização)',
    knowledgeObject: 'Conhecimento do alfabeto do português do Brasil',
    description: 'Nomear as letras do alfabeto e recitá-lo na ordem das letras.',
    bimesters: [1],
    order: 10,
  },
  {
    code: 'EF01LP11',
    axis: 'Análise linguística/semiótica (Alfabetização)',
    knowledgeObject: 'Conhecimento das diversas grafias do alfabeto',
    description:
      'Conhecer, diferenciar e relacionar letras em formato imprensa e cursiva, maiúsculas e minúsculas.',
    bimesters: [1, 2, 3, 4],
    order: 11,
  },
  {
    code: 'EF01LP12',
    axis: 'Análise linguística/semiótica (Alfabetização)',
    knowledgeObject: 'Segmentação de palavras / Classificação de palavras por número de sílabas',
    description:
      'Reconhecer a separação das palavras, na escrita, por espaços em branco.',
    bimesters: [2, 3, 4],
    order: 12,
  },
  {
    code: 'EF01LP13',
    axis: 'Análise linguística/semiótica (Alfabetização)',
    knowledgeObject: 'Construção do sistema alfabético',
    description:
      'Comparar palavras, identificando semelhanças e diferenças entre sons de sílabas iniciais, mediais e finais.',
    bimesters: [2, 3, 4],
    order: 13,
  },
  {
    code: 'EF01LP14',
    axis: 'Análise linguística/semiótica (Alfabetização)',
    knowledgeObject: 'Pontuação',
    description:
      'Identificar outros sinais no texto além das letras, como pontos finais, de interrogação e exclamação e seus efeitos na entonação.',
    bimesters: [3, 4],
    order: 14,
  },
  {
    code: 'EF01LP15',
    axis: 'Análise linguística/semiótica (Alfabetização)',
    knowledgeObject: 'Sinonímia e antonímia / Morfologia',
    description:
      'Agrupar palavras pelo critério de aproximação de significado (sinonímia) e separar palavras pelo critério de oposição de significado (antonímia).',
    bimesters: [3, 4],
    order: 15,
  },
  {
    code: 'EF01LP16',
    axis: 'Leitura/escuta (Campo da vida cotidiana e artístico-literário)',
    knowledgeObject: 'Compreensão em leitura',
    description:
      'Ler e compreender, em colaboração com os colegas e com a ajuda do professor, quadras, quadrinhas, parlendas, trava-línguas, cantigas, bilhetes e listas, considerando a situação comunicativa e o tema/assunto do texto.',
    bimesters: [1, 2, 3, 4],
    order: 16,
  },
  {
    code: 'EF12LP01',
    axis: 'Leitura/escuta (Todos os campos de atuação)',
    knowledgeObject: 'Decodificação / Fluência de leitura',
    description:
      'Ler palavras novas com precisão na decodificação; no caso de palavras de uso frequente, ler globalmente, por memorização.',
    bimesters: [2, 3, 4],
    order: 17,
  },
];

export const BNCC_SKILL_MAP: Record<string, BnccSkill> = Object.fromEntries(
  BNCC_SKILLS_1ANO_SEED.map((skill) => [skill.code, skill])
);
