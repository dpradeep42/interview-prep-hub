import type { ItemProgress, MockRecord, ProgressState, RecentRating, Streak } from '../types';

export function emptyProgress(): ProgressState {
  return {
    items: {},
    streak: { current: 0, longest: 0, lastActiveDate: null },
    mockHistory: [],
    recent: [],
    updatedAt: 0,
  };
}

export function hasUserData(state: ProgressState): boolean {
  return (
    Object.keys(state.items).length > 0 ||
    state.mockHistory.length > 0 ||
    state.recent.length > 0 ||
    state.streak.current > 0
  );
}

export function serializeProgress(state: ProgressState): string {
  return JSON.stringify({ v: 1, state });
}

export function loadProgress(raw: string | null): ProgressState {
  if (!raw) return emptyProgress();
  try {
    const parsed = JSON.parse(raw) as { state?: unknown } | unknown;
    const state = parsed && typeof parsed === 'object' && 'state' in parsed ? parsed.state : parsed;
    return normalizeProgress(state);
  } catch {
    return emptyProgress();
  }
}

export function normalizeProgress(input: unknown): ProgressState {
  const empty = emptyProgress();
  if (!input || typeof input !== 'object') return empty;
  const source = input as Partial<ProgressState>;
  const items: Record<string, ItemProgress> = {};
  if (source.items && typeof source.items === 'object') {
    for (const [id, value] of Object.entries(source.items)) {
      const item = normalizeItem(value);
      if (item) items[id] = item;
    }
  }
  return {
    items,
    streak: normalizeStreak(source.streak),
    mockHistory: Array.isArray(source.mockHistory) ? source.mockHistory.slice(0, 30) : [],
    recent: Array.isArray(source.recent) ? source.recent.slice(0, 25) : [],
    lastQuestionId: typeof source.lastQuestionId === 'string' ? source.lastQuestionId : undefined,
    updatedAt: typeof source.updatedAt === 'number' ? source.updatedAt : 0,
  };
}

function normalizeItem(value: unknown): ItemProgress | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Partial<ItemProgress>;
  return {
    rating: item.rating,
    ease: typeof item.ease === 'number' ? item.ease : 2.5,
    intervalDays: typeof item.intervalDays === 'number' ? item.intervalDays : 0,
    nextReview: typeof item.nextReview === 'number' ? item.nextReview : 0,
    lastReviewed: typeof item.lastReviewed === 'number' ? item.lastReviewed : undefined,
    attempts: typeof item.attempts === 'number' ? item.attempts : 0,
    note: typeof item.note === 'string' ? item.note.slice(0, 8000) : undefined,
    bookmarked: Boolean(item.bookmarked),
    updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : 0,
  };
}

function normalizeStreak(value: unknown): Streak {
  if (!value || typeof value !== 'object') return { current: 0, longest: 0, lastActiveDate: null };
  const streak = value as Partial<Streak>;
  return {
    current: typeof streak.current === 'number' ? streak.current : 0,
    longest: typeof streak.longest === 'number' ? streak.longest : 0,
    lastActiveDate: typeof streak.lastActiveDate === 'string' ? streak.lastActiveDate : null,
  };
}

function canonItem(item: ItemProgress) {
  return {
    rating: item.rating ?? null,
    ease: item.ease,
    intervalDays: item.intervalDays,
    nextReview: item.nextReview,
    lastReviewed: item.lastReviewed ?? null,
    attempts: item.attempts,
    note: item.note ?? null,
    bookmarked: Boolean(item.bookmarked),
    updatedAt: item.updatedAt,
  };
}

export function sameProgress(a: ProgressState, b: ProgressState): boolean {
  return canon(a) === canon(b);
}

function canon(state: ProgressState): string {
  return JSON.stringify({
    items: Object.keys(state.items)
      .sort()
      .map((id) => [id, canonItem(state.items[id])]),
    streak: state.streak,
    mockHistory: state.mockHistory.map((mock) => mock.id),
    recent: state.recent.map((entry) => [entry.questionId, entry.at, entry.rating]),
    lastQuestionId: state.lastQuestionId ?? null,
  });
}

function mergeNotes(newer: ItemProgress, older: ItemProgress): string | undefined {
  if (typeof newer.note === 'string') return newer.note;
  return older.note;
}

function mergeItem(a: ItemProgress, b: ItemProgress): ItemProgress {
  const newer = a.updatedAt >= b.updatedAt ? a : b;
  const older = newer === a ? b : a;
  return {
    rating: newer.rating ?? older.rating,
    ease: newer.ease,
    intervalDays: newer.intervalDays,
    nextReview: newer.nextReview,
    lastReviewed: newer.lastReviewed ?? older.lastReviewed,
    attempts: Math.max(a.attempts, b.attempts),
    note: mergeNotes(newer, older),
    bookmarked: typeof newer.bookmarked === 'boolean' ? newer.bookmarked : Boolean(older.bookmarked),
    updatedAt: newer.updatedAt,
  };
}

function mergeMocks(a: MockRecord[], b: MockRecord[]): MockRecord[] {
  const map = new Map<string, MockRecord>();
  for (const mock of [...a, ...b]) map.set(mock.id, mock);
  return [...map.values()].sort((left, right) => right.finishedAt - left.finishedAt).slice(0, 30);
}

function mergeRecent(a: RecentRating[], b: RecentRating[]): RecentRating[] {
  const map = new Map<string, RecentRating>();
  for (const entry of [...a, ...b]) map.set(`${entry.questionId}:${entry.at}`, entry);
  return [...map.values()].sort((left, right) => right.at - left.at).slice(0, 25);
}

function mergeStreak(a: Streak, b: Streak): Streak {
  if (!a.lastActiveDate) return { ...b, longest: Math.max(a.longest, b.longest) };
  if (!b.lastActiveDate) return { ...a, longest: Math.max(a.longest, b.longest) };
  const current =
    a.lastActiveDate === b.lastActiveDate
      ? Math.max(a.current, b.current)
      : a.lastActiveDate > b.lastActiveDate
        ? a.current
        : b.current;
  const lastActiveDate = a.lastActiveDate > b.lastActiveDate ? a.lastActiveDate : b.lastActiveDate;
  return { current, longest: Math.max(a.longest, b.longest, current), lastActiveDate };
}

export function mergeProgress(a: ProgressState, b: ProgressState): ProgressState {
  const ids = new Set([...Object.keys(a.items), ...Object.keys(b.items)]);
  const items: Record<string, ItemProgress> = {};
  for (const id of ids) {
    const left = a.items[id];
    const right = b.items[id];
    if (left && right) items[id] = mergeItem(left, right);
    else if (left) items[id] = left;
    else if (right) items[id] = right;
  }
  const newer = a.updatedAt >= b.updatedAt ? a : b;
  const older = newer === a ? b : a;
  return {
    items,
    streak: mergeStreak(a.streak, b.streak),
    mockHistory: mergeMocks(a.mockHistory, b.mockHistory),
    recent: mergeRecent(a.recent, b.recent),
    lastQuestionId: newer.lastQuestionId ?? older.lastQuestionId,
    updatedAt: Math.max(a.updatedAt, b.updatedAt),
  };
}

export function planSync(guest: ProgressState, cached: ProgressState, remote: ProgressState) {
  const guestHas = hasUserData(guest);
  const base = mergeProgress(cached, remote);
  const merged = guestHas ? mergeProgress(guest, base) : base;
  return {
    merged,
    shouldClearGuest: guestHas,
    shouldWriteRemote: !sameProgress(merged, remote),
  };
}

export function progressFromParts(summary: unknown, rows: { id: string; data: unknown }[]): ProgressState {
  const base = normalizeProgress(summary);
  const items = { ...base.items };
  for (const row of rows) {
    const item = normalizeItem(row.data);
    if (item) items[row.id] = item;
  }
  return { ...base, items };
}
