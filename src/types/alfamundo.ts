export type TerritoryId = 'floresta' | 'ilha' | 'reino' | 'trem' | 'vila' | 'castelo';

export type LiteracyPhase =
  | 'pre_silabico'
  | 'silabico'
  | 'silabico_alfabetico'
  | 'alfabetico';

export interface InclusiveSettings {
  uppercaseOnly: boolean;
  slowSpeech: boolean;
  highContrast: boolean;
  autoRead: boolean;
}

export interface WorldStars {
  floresta: number;
  ilha: number;
  reino: number;
  trem: number;
  vila: number;
  castelo: number;
}

export interface StudentProfile {
  id: string;
  ownerId: string;
  name: string;
  turma: string;
  phase: LiteracyPhase;
  stars: number;
  totalStarsEarned: number;
  avatarId: string;
  ownedItems: string[];
  badges: string[];
  worldStars: WorldStars;
  difficultyLevel: 1 | 2 | 3;
  inclusiveSettings: InclusiveSettings;
  createdAt: string;
  updatedAt: string;
}

export interface AttemptLog {
  id: string;
  ownerId: string;
  studentId: string;
  studentName: string;
  territory: TerritoryId;
  bnccCode: string;
  score: number;
  totalQuestions: number;
  starsEarned: number;
  difficulty: 1 | 2 | 3;
  missedTopics: string[];
  createdAt: string;
}

export interface ReadingEntry {
  id: string;
  ownerId: string;
  studentId: string;
  dateKey: string;
  completedWords: string[];
  completedCount: number;
  starsAwarded: number;
  updatedAt: string;
}

export interface VoiceClip {
  id: string;
  ownerId: string;
  promptKey: string;
  label: string;
  mimeType: string;
  audioDataUrl: string;
  recordedBy: string;
  updatedAt: string;
}

export interface TerritoryMeta {
  id: TerritoryId;
  order: number;
  title: string;
  subtitle: string;
  emoji: string;
  bnccCode: string;
  bnccDescription: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  badgeName: string;
  badgeEmoji: string;
  missionTitle: string;
}

export interface MarketItem {
  id: string;
  name: string;
  category: 'avatar' | 'adesivo' | 'tema';
  emoji: string;
  price: number;
  description: string;
}

export interface ReadingWord {
  word: string;
  syllables: string[];
  emoji: string;
  tip: string;
  promptKey: string;
}

export interface ReadingNotebookDay {
  id: string;
  title: string;
  subtitle: string;
  words: ReadingWord[];
}

export type AppView =
  | 'mapa'
  | 'missao'
  | 'caderno'
  | 'mercadinho'
  | 'professor'
  | 'impressas';
