import type { Question } from '../types';

const modules = import.meta.glob('./topics/*.json', { eager: true }) as Record<string, { default: Question[] }>;

export const allQuestions: Question[] = Object.entries(modules)
  .sort(([left], [right]) => left.localeCompare(right))
  .flatMap(([, mod]) => mod.default)
  .slice()
  .sort((a, b) => a.topicId.localeCompare(b.topicId) || (a.order ?? 9999) - (b.order ?? 9999) || a.id.localeCompare(b.id));
