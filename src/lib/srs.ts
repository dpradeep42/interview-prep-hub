import { todayKey, yesterdayKey } from './dates';
import type { ItemProgress, ProgressState, Rating, RecentRating, Streak } from '../types';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

export function bumpStreak(streak: Streak, now = Date.now()): Streak {
  const today = todayKey(now);
  if (streak.lastActiveDate === today) return streak;
  const current = streak.lastActiveDate === yesterdayKey(now) ? streak.current + 1 : 1;
  return {
    current,
    longest: Math.max(streak.longest, current),
    lastActiveDate: today,
  };
}

export function nextSchedule(
  prev: ItemProgress | undefined,
  rating: Rating,
  now: number,
): Pick<ItemProgress, 'ease' | 'intervalDays' | 'nextReview'> {
  const ease0 = prev?.ease ?? 2.5;
  const interval0 = prev?.intervalDays ?? 0;
  if (rating === 'didnt') {
    return {
      ease: clampEase(ease0 - 0.3),
      intervalDays: 0,
      nextReview: now + HOUR,
    };
  }
  if (rating === 'partly') {
    return {
      ease: clampEase(ease0 - 0.15),
      intervalDays: 1,
      nextReview: now + DAY,
    };
  }
  const ease = clampEase(ease0 + 0.1);
  const intervalDays = interval0 >= 3 ? Math.max(3, Math.round(interval0 * ease)) : 3;
  return { ease, intervalDays, nextReview: now + intervalDays * DAY };
}

function clampEase(value: number): number {
  return Math.min(3, Math.max(1.3, Math.round(value * 100) / 100));
}

export function applyRating(state: ProgressState, questionId: string, rating: Rating, now = Date.now()): ProgressState {
  const prev = state.items[questionId];
  const sched = nextSchedule(prev, rating, now);
  const item: ItemProgress = {
    rating,
    ease: sched.ease,
    intervalDays: sched.intervalDays,
    nextReview: sched.nextReview,
    lastReviewed: now,
    attempts: (prev?.attempts ?? 0) + 1,
    note: prev?.note,
    bookmarked: prev?.bookmarked,
    updatedAt: now,
  };
  const recent: RecentRating[] = [
    { questionId, rating, at: now },
    ...state.recent.filter((entry) => !(entry.questionId === questionId && entry.at === now)),
  ].slice(0, 25);
  return {
    ...state,
    items: { ...state.items, [questionId]: item },
    streak: bumpStreak(state.streak, now),
    recent,
    lastQuestionId: questionId,
    updatedAt: now,
  };
}

export function queueRank(item: ItemProgress | undefined, now: number): number | null {
  if (!item?.rating) return null;
  if (item.rating === 'didnt') return 0;
  if (item.rating === 'partly') return 1;
  if (item.rating === 'knew' && item.nextReview <= now) return 2;
  return null;
}
