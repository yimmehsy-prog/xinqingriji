
export interface MoodEntry {
  id: string;
  date: string; // ISO String for storage
  content: string;
  moodScore: number; // 1 to 5
  emoji: string;
  aiComment?: string;
  images?: string[]; // Array of base64 strings
  createdAt: number;
}

export enum ViewMode {
  CALENDAR = 'CALENDAR',
  LIST = 'LIST',
  STATS = 'STATS'
}

export interface MoodAnalysisResult {
  score: number;
  emoji: string;
  comment: string;
}
