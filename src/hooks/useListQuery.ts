import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { parseListQuery, toSearchParams } from '../lib/query';
import type { ListQuery } from '../types';

export function useListQuery(): [ListQuery, (query: ListQuery) => void] {
  const [params, setParams] = useSearchParams();
  const query = useMemo(() => parseListQuery(params), [params]);
  function update(next: ListQuery) {
    setParams(toSearchParams(next), { replace: true });
  }
  return [query, update];
}
