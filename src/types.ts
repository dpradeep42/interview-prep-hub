export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export type QuestionType = 'conceptual' | 'coding' | 'scenario';
export type Rating = 'knew' | 'partly' | 'didnt';

export interface Question {
  id: string;
  topicId: string;
  title: string;
  prompt: string;
  difficulty: Difficulty;
  type: QuestionType;
  tags: string[];
  spokenAnswer: string;
  explanation: string;
  code?: string;
  codeLanguage?: string;
  followUps: string[];
  realInterview?: boolean;
  askedOn?: string;
  order?: number;
}

export interface Topic {
  id: string;
  title: string;
  short: string;
  blurb: string;
  hue: string;
  group: 'Core' | 'Architecture' | 'Platforms' | 'Practice';
}

export interface ItemProgress {
  rating?: Rating;
  ease: number;
  intervalDays: number;
  nextReview: number;
  lastReviewed?: number;
  attempts: number;
  note?: string;
  bookmarked?: boolean;
  updatedAt: number;
}

export interface Streak {
  current: number;
  longest: number;
  lastActiveDate: string | null;
}

export interface RecentRating {
  questionId: string;
  rating: Rating;
  at: number;
}

export interface MockRecord {
  id: string;
  startedAt: number;
  finishedAt: number;
  topicIds: string[];
  difficulties: Difficulty[];
  questionIds: string[];
  ratings: Record<string, Rating>;
  durationSec: number;
  score: number;
  perQuestionSec: number;
}

export interface ProgressState {
  items: Record<string, ItemProgress>;
  streak: Streak;
  mockHistory: MockRecord[];
  recent: RecentRating[];
  lastQuestionId?: string;
  updatedAt: number;
}

export type StatusFilter = 'all' | 'unseen' | 'knew' | 'partly' | 'didnt' | 'bookmarked';
export type SortKey = 'catalog' | 'difficulty' | 'title' | 'shaky';

export interface ListQuery {
  difficulties: Difficulty[];
  types: QuestionType[];
  tags: string[];
  status: StatusFilter;
  sort: SortKey;
  text: string;
}
