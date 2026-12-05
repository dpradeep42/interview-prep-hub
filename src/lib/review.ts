import { queueRank } from './srs';
import type { ItemProgress, Question } from '../types';

export function reviewQueue(questions: Question[], items: Record<string, ItemProgress>, now = Date.now()): Question[] {
  return questions
    .map((question) => ({ question, rank: queueRank(items[question.id], now) }))
    .filter((row): row is { question: Question; rank: number } => row.rank !== null)
    .sort((a, b) => {
      if (a.rank !== b.rank) return a.rank - b.rank;
      const an = items[a.question.id]?.nextReview ?? 0;
      const bn = items[b.question.id]?.nextReview ?? 0;
      return an - bn || a.question.title.localeCompare(b.question.title);
    })
    .map((row) => row.question);
}

export function confidenceScore(questions: Question[], items: Record<string, ItemProgress>): number | null {
  const rated = questions.filter((question) => items[question.id]?.rating);
  if (!rated.length) return null;
  const total = rated.reduce((sum, question) => {
    const rating = items[question.id]?.rating;
    if (rating === 'knew') return sum + 1;
    if (rating === 'partly') return sum + 0.5;
    return sum;
  }, 0);
  return total / rated.length;
}
