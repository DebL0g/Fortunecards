export type Mood = 'good' | 'bad' | 'neutral' | 'funny';

export interface OracleCard {
  id: string;
  numeral: string;
  name: string;
  symbol: string;
  word: string;
  mood: Mood;
  element: string;
  whisper: string;
}

export interface Fortune {
  text: string;
  author: string;
}

export interface ReadingEntry {
  id: string;
  timestamp: number;
  intention?: string;
  isDaily?: boolean;
  card: OracleCard;
  fortune: Fortune;
}

export interface SpreadSlot {
  position: 'Past' | 'Present' | 'Future';
  subtitle: string;
  card: OracleCard;
  fortune: Fortune;
  revealed: boolean;
}

export type ActiveTab = 'draw' | 'spread' | 'gallery' | 'journal';
export type ThemeMode = 'sunlit' | 'moonlit';
