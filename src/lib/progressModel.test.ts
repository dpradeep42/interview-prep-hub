import { describe, expect, it } from 'vitest';
import { emptyProgress, loadProgress, mergeProgress, planSync, sameProgress } from './progressModel';
import { applyRating, bumpStreak, queueRank } from './srs';
import { reviewQueue } from './review';
import { searchQuestions } from './search';
import type { Question } from '../types';

const sample: Question = {
  id: 'dotnet-001',
  topicId: 'dotnet',
  title: 'Captive dependency',
  prompt: 'What happens when a singleton depends on a scoped service?',
  difficulty: 'intermediate',
  type: 'conceptual',
  tags: ['dependency-injection', 'lifetimes'],
  spokenAnswer: 'The scoped service is captured for the life of the singleton.',
  explanation: 'A singleton is created once, so the scoped instance never gets a new scope.',
  followUps: ['How do you fix it? — Create a scope per operation.'],
};

describe('progress merge', () => {
  it('keeps the newer rating and the older note when the newer item has no note', () => {
    const local = emptyProgress();
    local.items['dotnet-001'] = {
      rating: 'didnt',
      ease: 2.2,
      intervalDays: 0,
      nextReview: 10,
      attempts: 1,
      note: 'Remember captive dependency',
      bookmarked: true,
      updatedAt: 10,
    };
    const remote = emptyProgress();
    remote.items['dotnet-001'] = {
      rating: 'knew',
      ease: 2.6,
      intervalDays: 3,
      nextReview: 50,
      attempts: 2,
      bookmarked: false,
      updatedAt: 20,
    };
    remote.updatedAt = 20;
    const merged = mergeProgress(local, remote);
    expect(merged.items['dotnet-001'].rating).toBe('knew');
    expect(merged.items['dotnet-001'].note).toBe('Remember captive dependency');
    expect(merged.items['dotnet-001'].bookmarked).toBe(false);
    expect(merged.items['dotnet-001'].attempts).toBe(2);
  });

  it('unions bookmarks only when the newer record does not set one', () => {
    const local = emptyProgress();
    local.items.q = {
      ease: 2.5,
      intervalDays: 0,
      nextReview: 1,
      attempts: 0,
      bookmarked: true,
      updatedAt: 5,
    };
    const remote = emptyProgress();
    remote.items.q = {
      rating: 'partly',
      ease: 2.4,
      intervalDays: 1,
      nextReview: 9,
      attempts: 1,
      updatedAt: 4,
    };
    const merged = mergeProgress(local, remote);
    expect(merged.items.q.bookmarked).toBe(true);
    expect(merged.items.q.rating).toBe('partly');
  });

  it('plans a guest merge into an empty account and a no-op when already synced', () => {
    const guest = applyRating(emptyProgress(), 'dotnet-001', 'didnt', 100);
    const cached = emptyProgress();
    const remote = emptyProgress();
    const plan = planSync(guest, cached, remote);
    expect(plan.shouldClearGuest).toBe(true);
    expect(plan.shouldWriteRemote).toBe(true);
    expect(plan.merged.items['dotnet-001'].rating).toBe('didnt');

    const again = planSync(emptyProgress(), plan.merged, plan.merged);
    expect(again.shouldClearGuest).toBe(false);
    expect(again.shouldWriteRemote).toBe(false);
    expect(sameProgress(again.merged, plan.merged)).toBe(true);
  });

  it('rejects corrupt local storage', () => {
    expect(loadProgress('not-json').updatedAt).toBe(0);
    expect(loadProgress(null).items).toEqual({});
  });
});

describe('spaced repetition', () => {
  it('keeps weak cards in the review queue and schedules knew cards later', () => {
    let state = emptyProgress();
    state = applyRating(state, 'dotnet-001', 'didnt', Date.parse('2026-01-01T00:00:00'));
    expect(queueRank(state.items['dotnet-001'], Date.parse('2026-01-01T00:30:00'))).toBe(0);
    state = applyRating(state, 'dotnet-001', 'knew', Date.parse('2026-01-02T00:00:00'));
    const knew = state.items['dotnet-001'];
    expect(knew.intervalDays).toBeGreaterThanOrEqual(3);
    expect(queueRank(knew, Date.parse('2026-01-02T01:00:00'))).toBeNull();
    expect(queueRank(knew, knew.nextReview + 1)).toBe(2);
    const queue = reviewQueue([sample], state.items, knew.nextReview + 1);
    expect(queue.map((question) => question.id)).toEqual(['dotnet-001']);
  });

  it('increments a streak only on a new local day', () => {
    const first = bumpStreak({ current: 0, longest: 0, lastActiveDate: null }, Date.parse('2026-03-01T10:00:00'));
    expect(first.current).toBe(1);
    const sameDay = bumpStreak(first, Date.parse('2026-03-01T18:00:00'));
    expect(sameDay.current).toBe(1);
    const nextDay = bumpStreak(sameDay, Date.parse('2026-03-02T09:00:00'));
    expect(nextDay.current).toBe(2);
    expect(nextDay.longest).toBe(2);
    const skipped = bumpStreak(nextDay, Date.parse('2026-03-05T09:00:00'));
    expect(skipped.current).toBe(1);
    expect(skipped.longest).toBe(2);
  });
});

describe('search', () => {
  it('requires every term and ranks title matches first', () => {
    const other: Question = {
      ...sample,
      id: 'react-001',
      topicId: 'react',
      title: 'Stale closure',
      prompt: 'Why does a singleton callback see an old count?',
      tags: ['hooks'],
      spokenAnswer: 'The effect closed over the first render.',
      explanation: 'Dependencies decide when the closure is rebuilt.',
    };
    const hits = searchQuestions([sample, other], 'scoped singleton');
    expect(hits.map((question) => question.id)).toEqual(['dotnet-001']);
  });
});
