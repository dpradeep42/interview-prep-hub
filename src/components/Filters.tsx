import { difficultyLabel, typeLabel } from '../data/catalog';
import { popularTags } from '../lib/search';
import type { Difficulty, ListQuery, Question, QuestionType, SortKey, StatusFilter } from '../types';

const difficultyOptions: Difficulty[] = ['beginner', 'intermediate', 'advanced', 'expert'];
const typeOptions: QuestionType[] = ['conceptual', 'coding', 'scenario'];

export function Filters({
  universe,
  query,
  onChange,
  total,
}: {
  universe: Question[];
  query: ListQuery;
  onChange: (query: ListQuery) => void;
  total: number;
}) {
  const tags = popularTags(universe);
  const selectedExtra = query.tags.filter((tag) => !tags.includes(tag));

  function toggle<T extends string>(list: T[], value: T): T[] {
    return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
  }

  return (
    <div className="card space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          <span className="font-semibold text-ink">{total}</span> shown
        </p>
        <div className="flex flex-wrap gap-2">
          <select
            className="field w-auto py-1.5 text-sm"
            aria-label="Progress filter"
            value={query.status}
            onChange={(event) => onChange({ ...query, status: event.target.value as StatusFilter })}
          >
            <option value="all">All progress</option>
            <option value="unseen">Unseen</option>
            <option value="didnt">Didn't know</option>
            <option value="partly">Partly</option>
            <option value="knew">Knew it</option>
            <option value="bookmarked">Bookmarked</option>
          </select>
          <select
            className="field w-auto py-1.5 text-sm"
            aria-label="Sort"
            value={query.sort}
            onChange={(event) => onChange({ ...query, sort: event.target.value as SortKey })}
          >
            <option value="catalog">Catalog order</option>
            <option value="difficulty">Difficulty</option>
            <option value="title">Title</option>
            <option value="shaky">Shakiest first</option>
          </select>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {difficultyOptions.map((difficulty) => (
          <button
            key={difficulty}
            type="button"
            className="chip"
            aria-pressed={query.difficulties.includes(difficulty)}
            onClick={() => onChange({ ...query, difficulties: toggle(query.difficulties, difficulty) })}
          >
            {difficultyLabel[difficulty]}
          </button>
        ))}
        {typeOptions.map((type) => (
          <button
            key={type}
            type="button"
            className="chip"
            aria-pressed={query.types.includes(type)}
            onClick={() => onChange({ ...query, types: toggle(query.types, type) })}
          >
            {typeLabel[type]}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {[...tags, ...selectedExtra].map((tag) => (
          <button
            key={tag}
            type="button"
            className="chip"
            aria-pressed={query.tags.includes(tag)}
            onClick={() => onChange({ ...query, tags: toggle(query.tags, tag) })}
          >
            {tag}
          </button>
        ))}
      </div>
      <label className="block">
        <span className="sr-only">Filter text</span>
        <input
          className="field"
          placeholder="Filter by words in the title, prompt, or tags"
          value={query.text}
          onChange={(event) => onChange({ ...query, text: event.target.value })}
        />
      </label>
    </div>
  );
}
