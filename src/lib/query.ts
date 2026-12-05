import type { Difficulty, ListQuery, QuestionType, SortKey, StatusFilter } from '../types';

const difficulties: Difficulty[] = ['beginner', 'intermediate', 'advanced', 'expert'];
const types: QuestionType[] = ['conceptual', 'coding', 'scenario'];
const statuses: StatusFilter[] = ['all', 'unseen', 'knew', 'partly', 'didnt', 'bookmarked'];
const sorts: SortKey[] = ['catalog', 'difficulty', 'title', 'shaky'];

export function emptyListQuery(): ListQuery {
  return { difficulties: [], types: [], tags: [], status: 'all', sort: 'catalog', text: '' };
}

export function parseListQuery(params: URLSearchParams): ListQuery {
  return {
    difficulties: parseEnum(params.get('difficulty'), difficulties),
    types: parseEnum(params.get('type'), types),
    tags: (params.get('tag') ?? '')
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
    status: statuses.includes(params.get('status') as StatusFilter)
      ? (params.get('status') as StatusFilter)
      : 'all',
    sort: sorts.includes(params.get('sort') as SortKey) ? (params.get('sort') as SortKey) : 'catalog',
    text: params.get('q') ?? '',
  };
}

export function toSearchParams(query: ListQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.difficulties.length) params.set('difficulty', query.difficulties.join(','));
  if (query.types.length) params.set('type', query.types.join(','));
  if (query.tags.length) params.set('tag', query.tags.join(','));
  if (query.status !== 'all') params.set('status', query.status);
  if (query.sort !== 'catalog') params.set('sort', query.sort);
  if (query.text.trim()) params.set('q', query.text.trim());
  return params;
}

function parseEnum<T extends string>(raw: string | null, allowed: readonly T[]): T[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((part) => part.trim())
    .filter((part): part is T => allowed.includes(part as T));
}
