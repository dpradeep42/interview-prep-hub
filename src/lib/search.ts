import { topicById } from '../data/catalog';
import type { Difficulty, ItemProgress, ListQuery, Question, SortKey } from '../types';

const difficultyRank: Record<Difficulty, number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2,
  expert: 3,
};

const shakyRank: Record<string, number> = {
  didnt: 0,
  partly: 1,
  unseen: 2,
  knew: 3,
};

export function searchQuestions(questions: Question[], query: string): Question[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const scored = questions
    .map((question) => {
      const title = question.title.toLowerCase();
      const prompt = question.prompt.toLowerCase();
      const tags = question.tags.join(' ').toLowerCase();
      const topic = topicById.get(question.topicId)?.title.toLowerCase() ?? question.topicId;
      const spoken = question.spokenAnswer.toLowerCase();
      const explanation = question.explanation.toLowerCase();
      const code = (question.code ?? '').toLowerCase();
      let score = 0;
      let matched = 0;
      for (const term of terms) {
        let hit = false;
        if (title.includes(term)) {
          score += 8;
          hit = true;
        }
        if (prompt.includes(term)) {
          score += 6;
          hit = true;
        }
        if (tags.includes(term)) {
          score += 5;
          hit = true;
        }
        if (topic.includes(term)) {
          score += 3;
          hit = true;
        }
        if (spoken.includes(term)) {
          score += 2;
          hit = true;
        }
        if (code.includes(term)) {
          score += 2;
          hit = true;
        }
        if (explanation.includes(term)) {
          score += 1;
          hit = true;
        }
        if (hit) matched += 1;
      }
      return { question, score, matched };
    })
    .filter((row) => row.matched === terms.length);
  scored.sort(
    (a, b) => b.score - a.score || a.question.title.localeCompare(b.question.title),
  );
  return scored.map((row) => row.question);
}

export function applyListQuery(
  questions: Question[],
  items: Record<string, ItemProgress>,
  query: ListQuery,
): Question[] {
  const text = query.text.trim().toLowerCase();
  const filtered = questions.filter((question) => {
    if (query.difficulties.length && !query.difficulties.includes(question.difficulty)) return false;
    if (query.types.length && !query.types.includes(question.type)) return false;
    if (query.tags.length && !query.tags.every((tag) => question.tags.includes(tag))) return false;
    const item = items[question.id];
    if (query.status === 'unseen' && item?.rating) return false;
    if (query.status === 'knew' && item?.rating !== 'knew') return false;
    if (query.status === 'partly' && item?.rating !== 'partly') return false;
    if (query.status === 'didnt' && item?.rating !== 'didnt') return false;
    if (query.status === 'bookmarked' && !item?.bookmarked) return false;
    if (!text) return true;
    const hay = `${question.title} ${question.prompt} ${question.tags.join(' ')} ${question.spokenAnswer}`.toLowerCase();
    return text.split(/\s+/).every((term) => hay.includes(term));
  });
  return sortQuestions(filtered, query.sort, items);
}

export function sortQuestions(
  questions: Question[],
  sort: SortKey,
  items: Record<string, ItemProgress>,
): Question[] {
  if (sort === 'catalog') return questions.slice();
  const copy = questions.slice();
  copy.sort((a, b) => {
    if (sort === 'title') return a.title.localeCompare(b.title);
    if (sort === 'difficulty') {
      return difficultyRank[a.difficulty] - difficultyRank[b.difficulty] || a.title.localeCompare(b.title);
    }
    const ar = shakyRank[items[a.id]?.rating ?? 'unseen'];
    const br = shakyRank[items[b.id]?.rating ?? 'unseen'];
    return ar - br || a.title.localeCompare(b.title);
  });
  return copy;
}

export function popularTags(questions: Question[], limit = 18): string[] {
  const counts = new Map<string, number>();
  for (const question of questions) {
    for (const tag of question.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([tag]) => tag);
}

export function shuffle<T>(list: T[]): T[] {
  const copy = list.slice();
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

export function pickRandom(questions: Question[], items: Record<string, ItemProgress>): Question | undefined {
  if (!questions.length) return undefined;
  const unseen = questions.filter((question) => !items[question.id]?.rating);
  const weak = questions.filter((question) => {
    const rating = items[question.id]?.rating;
    return rating === 'didnt' || rating === 'partly';
  });
  const pool = unseen.length ? unseen : weak.length ? weak : questions;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function pickMockSet(pool: Question[], count: number): Question[] {
  const scenarios = shuffle(pool.filter((question) => question.type === 'scenario'));
  const rest = shuffle(pool.filter((question) => question.type !== 'scenario'));
  const scenarioCount = Math.min(scenarios.length, Math.max(1, Math.round(count * 0.4)));
  const chosen = [...scenarios.slice(0, scenarioCount), ...rest.slice(0, Math.max(0, count - scenarioCount))];
  return shuffle(chosen).slice(0, count);
}
