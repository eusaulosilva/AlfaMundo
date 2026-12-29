import rawCatalog from './catalogo_bncc_saeb_alfamundo.json';
import type { BimesterNumber, GradeYear, LearningIndicatorId } from '../types/alfamundo';

export interface CatalogFonte {
  id: string;
  instituicao: string;
  titulo: string;
  url: string;
  referencia: string;
}

export interface CatalogLearningIndicator {
  id: LearningIndicatorId;
  rotulo: string;
}

export interface CatalogBnccItem {
  codigo: string;
  anoReferencia: string;
  eixo: string;
  resumoPedagogico: string;
  fonteId: string;
  statusConferencia: string;
  origem: string;
}

export interface CatalogSaebItem {
  codigo: string;
  codigoOficial?: string | null;
  eixo: string;
  eixoCognitivo?: string;
  numeroNaCelulaOficial?: number;
  resumoPedagogico: string;
  tipoCodigo: string;
  fonteId: string;
  referenciaMatriz?: string;
  statusConferencia: string;
}

export interface CatalogCncaItem {
  codigo: string;
  anoAvaliado: number;
  eixo: string;
  resumoPedagogico: string;
  bnccReferenciadaNoGuia: string[];
  fonteId: string;
  statusConferencia: string;
}

export interface CatalogPhase {
  numero: number;
  codigoBase: string;
  exemploCodigoMissao: string;
  nome: string;
  bimestreSugerido: BimesterNumber;
  foco: string;
  habilidadesBNCC: string[];
  habilidadesCNCA: string[];
  descritoresSAEB: string[];
}

export interface CatalogGradeTrail {
  ano: GradeYear;
  titulo: string;
  preservarModuloExistente: boolean;
  focoFluencia: string;
  fases: CatalogPhase[];
}

export interface LumiPersona {
  gradeYear: GradeYear;
  shortLabel: string;
  fullTitle: string;
  ageRange: string;
  toneStyle: 'ludico_concreto' | 'transicao_consolidacao' | 'exploratorio' | 'investigativo' | 'autonomo_critico';
  greeting: (studentFirstName?: string) => string;
  subtitle: string;
  encouragement: string;
  badgeLabel: string;
  emoji: string;
  gradientClass: string;
  accentBorderClass: string;
  accentBgClass: string;
  accentTextClass: string;
}

export const ALFAMUNDO_INSTITUTIONAL_TITLE = rawCatalog.metadados.projeto;
export const ALFAMUNDO_PEDAGOGICAL_AUTHOR = rawCatalog.metadados.autoriaPedagogica;
export const ALFAMUNDO_STAGE_LABEL = rawCatalog.metadados.etapaEscolar;
export const ALFAMUNDO_CATALOG_VERSION = rawCatalog.metadados.versaoCatalogo;
export const ALFAMUNDO_MISSION_CODE_PATTERN = rawCatalog.metadados.padraoCodigoMissao;

export const LEARNING_INDICATORS: CatalogLearningIndicator[] =
  rawCatalog.metadados.indicadoresAprendizagem as CatalogLearningIndicator[];

export const CATALOG_FONTES: CatalogFonte[] = rawCatalog.fontes as CatalogFonte[];

export const CATALOGO_BNCC: CatalogBnccItem[] = rawCatalog.catalogoBNCC as CatalogBnccItem[];
export const CATALOGO_BNCC_MAP: Record<string, CatalogBnccItem> = Object.fromEntries(
  CATALOGO_BNCC.map((item) => [item.codigo, item])
);

export const CATALOGO_SAEB_ANO2: CatalogSaebItem[] =
  rawCatalog.catalogoSAEB.ano2 as CatalogSaebItem[];
export const CATALOGO_SAEB_ANO5: CatalogSaebItem[] =
  rawCatalog.catalogoSAEB.ano5 as CatalogSaebItem[];
export const CATALOGO_SAEB_ANO5_BNCC2022: CatalogSaebItem[] =
  rawCatalog.catalogoSAEB.ano5_matriz_alinhada_bncc_2022 as CatalogSaebItem[];

export const CATALOGO_SAEB_MAP: Record<string, CatalogSaebItem> = Object.fromEntries(
  [...CATALOGO_SAEB_ANO2, ...CATALOGO_SAEB_ANO5, ...CATALOGO_SAEB_ANO5_BNCC2022].map((item) => [
    item.codigo,
    item,
  ])
);

export const CATALOGO_CNCA_ANO1: CatalogCncaItem[] =
  rawCatalog.catalogoCNCA.ano1 as CatalogCncaItem[];
export const CATALOGO_CNCA_ANO2: CatalogCncaItem[] =
  rawCatalog.catalogoCNCA.ano2 as CatalogCncaItem[];

export const GRADE_TRAILS: CatalogGradeTrail[] = rawCatalog.trilhas as CatalogGradeTrail[];

export const ALL_GRADE_YEARS: GradeYear[] = [1, 2, 3, 4, 5];

export function isValidGradeYear(value: unknown): value is GradeYear {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

export function normalizeGradeYear(value: unknown, fallback: GradeYear = 1): GradeYear {
  const num = typeof value === 'number' ? value : Number(value);
  return isValidGradeYear(num) ? num : fallback;
}

export function getGradeTrail(gradeYear: GradeYear): CatalogGradeTrail {
  return GRADE_TRAILS.find((t) => t.ano === gradeYear) || GRADE_TRAILS[0];
}

export function getBnccSummary(code: string): CatalogBnccItem | undefined {
  return CATALOGO_BNCC_MAP[code];
}

export function getSaebSummary(code: string): CatalogSaebItem | undefined {
  return CATALOGO_SAEB_MAP[code];
}

/**
 * Gera um código único de missão no padrão oficial AM-[ANO]-F[FASE]-M[NUMERO].
 * Exemplo: buildMissionCode(3, 2, 1) -> "AM-3-F2-M01"
 */
export function buildMissionCode(
  gradeYear: GradeYear,
  phaseNumber: number,
  missionNumber: number
): string {
  const safePhase = Math.max(1, Math.min(99, Math.floor(phaseNumber)));
  const safeMission = Math.max(1, Math.min(99, Math.floor(missionNumber)));
  return `AM-${gradeYear}-F${safePhase}-M${String(safeMission).padStart(2, '0')}`;
}

export interface ParsedMissionCode {
  raw: string;
  gradeYear: GradeYear;
  phaseNumber: number;
  missionNumber: number;
}

const MISSION_CODE_REGEX = /^AM-([1-5])-F([1-9][0-9]?)-M([0-9]{2})$/;

export function parseMissionCode(rawCode: string): ParsedMissionCode | null {
  const normalized = rawCode.trim().toUpperCase();
  const match = MISSION_CODE_REGEX.exec(normalized);
  if (!match) return null;
  const gradeYear = Number(match[1]) as GradeYear;
  const phaseNumber = Number(match[2]);
  const missionNumber = Number(match[3]);
  if (!isValidGradeYear(gradeYear) || phaseNumber < 1 || missionNumber < 1) {
    return null;
  }
  return { raw: normalized, gradeYear, phaseNumber, missionNumber };
}

export function isValidMissionCode(rawCode: string): boolean {
  return parseMissionCode(rawCode) !== null;
}

export function getLearningIndicatorLabel(id: LearningIndicatorId): string {
  return LEARNING_INDICATORS.find((i) => i.id === id)?.rotulo || 'Ainda não demonstrada';
}

export const LUMI_PERSONAS: Record<GradeYear, LumiPersona> = {
  1: {
    gradeYear: 1,
    shortLabel: '1º ano',
    fullTitle: '1º ano – Descobrindo a leitura',
    ageRange: '6 a 7 anos',
    toneStyle: 'ludico_concreto',
    greeting: (name) =>
      name
        ? `Oi, ${name}! Eu sou a Lumi! Vamos brincar com letras, sons e palavrinhas hoje?`
        : 'Oi! Eu sou a Lumi! Vamos descobrir o mundo mágico das letras e dos sons?',
    subtitle: 'Letras, sons, sílabas, rimas e primeiras leituras com apoio visual e sonoro.',
    encouragement: 'Cada som descoberto faz nossas asas brilharem mais forte!',
    badgeLabel: 'Descobridor de Letras',
    emoji: '🌱',
    gradientClass: 'from-emerald-500 via-teal-500 to-sky-500',
    accentBorderClass: 'border-emerald-300',
    accentBgClass: 'bg-emerald-50',
    accentTextClass: 'text-emerald-800',
  },
  2: {
    gradeYear: 2,
    shortLabel: '2º ano',
    fullTitle: '2º ano – Consolidando a alfabetização',
    ageRange: '7 a 8 anos',
    toneStyle: 'transicao_consolidacao',
    greeting: (name) =>
      name
        ? `Que bom te ver, ${name}! A Lumi preparou novos desafios de sílabas, frases e histórias para você!`
        : 'Olá! A Lumi preparou aventuras para consolidar sua leitura, escrita e compreensão!',
    subtitle: 'Sílabas complexas, ortografia, frases, bilhetes, poemas e compreensão de textos curtos.',
    encouragement: 'Você já está lendo com cada vez mais segurança e autonomia!',
    badgeLabel: 'Pequeno Leitor',
    emoji: '🦋',
    gradientClass: 'from-sky-500 via-indigo-500 to-violet-500',
    accentBorderClass: 'border-sky-300',
    accentBgClass: 'bg-sky-50',
    accentTextClass: 'text-sky-800',
  },
  3: {
    gradeYear: 3,
    shortLabel: '3º ano',
    fullTitle: '3º ano – Aventura da fluência',
    ageRange: '8 a 9 anos',
    toneStyle: 'exploratorio',
    greeting: (name) =>
      name
        ? `E aí, ${name}! Pronta(o) para explorar textos, ganhar ritmo na leitura e criar suas próprias histórias com a Lumi?`
        : 'Bem-vindo(a) à Aventura da Fluência! Vamos explorar gêneros textuais, ritmo e escrita!',
    subtitle: 'Fluência expressiva, ortografia contextual, pontuação em diálogos, gêneros e produção textual.',
    encouragement: 'Ler com ritmo e expressão transforma qualquer texto em aventura!',
    badgeLabel: 'Explorador da Fluência',
    emoji: '🧭',
    gradientClass: 'from-amber-500 via-orange-500 to-rose-500',
    accentBorderClass: 'border-amber-300',
    accentBgClass: 'bg-amber-50',
    accentTextClass: 'text-amber-900',
  },
  4: {
    gradeYear: 4,
    shortLabel: '4º ano',
    fullTitle: '4º ano – Exploradores do conhecimento',
    ageRange: '9 a 10 anos',
    toneStyle: 'investigativo',
    greeting: (name) =>
      name
        ? `Olá, ${name}! Hora de investigar pistas nos textos, diferenciar fatos de opiniões e produzir com coesão!`
        : 'Vamos investigar textos informativos, científicos e literários com a Lumi!',
    subtitle: 'Inferências, dicionário, concordância, fatos vs. opiniões, divulgação científica e autoria.',
    encouragement: 'Todo grande leitor investiga pistas além do que está escrito!',
    badgeLabel: 'Investigador de Textos',
    emoji: '🔭',
    gradientClass: 'from-indigo-600 via-purple-600 to-fuchsia-600',
    accentBorderClass: 'border-indigo-300',
    accentBgClass: 'bg-indigo-50',
    accentTextClass: 'text-indigo-900',
  },
  5: {
    gradeYear: 5,
    shortLabel: '5º ano',
    fullTitle: '5º ano – Mestres da leitura',
    ageRange: '10 a 11 anos',
    toneStyle: 'autonomo_critico',
    greeting: (name) =>
      name
        ? `Olá, ${name}! A Lumi desafia você a comparar fontes, analisar argumentos e dominar a leitura crítica!`
        : 'Bem-vindo(a) aos Mestres da Leitura! Leitura crítica, interpretação profunda e desafios SAEB.',
    subtitle: 'Leitura crítica, coesão e conjunções, humor/ironia, gráficos, múltiplas fontes e simulados SAEB.',
    encouragement: 'Ler com senso crítico é a chave para compreender e transformar o mundo!',
    badgeLabel: 'Mestre da Leitura',
    emoji: '🏆',
    gradientClass: 'from-slate-800 via-indigo-700 to-emerald-600',
    accentBorderClass: 'border-purple-300',
    accentBgClass: 'bg-purple-50',
    accentTextClass: 'text-purple-900',
  },
};

export function getLumiPersona(gradeYear: GradeYear): LumiPersona {
  return LUMI_PERSONAS[gradeYear] || LUMI_PERSONAS[1];
}
