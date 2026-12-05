import { difficultyLabel, typeLabel } from '../data/catalog';
import type { Difficulty, QuestionType, Rating } from '../types';

const difficultyClass: Record<Difficulty, string> = {
  beginner: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
  intermediate: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200',
  advanced: 'bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-100',
  expert: 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200',
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${difficultyClass[difficulty]}`}>
      {difficultyLabel[difficulty]}
    </span>
  );
}

export function TypeBadge({ type }: { type: QuestionType }) {
  return (
    <span className="rounded-full bg-black/5 px-2 py-0.5 text-xs font-semibold text-muted dark:bg-white/10">
      {typeLabel[type]}
    </span>
  );
}

export function RealBadge() {
  return (
    <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-950 dark:bg-orange-950 dark:text-orange-100">
      Real interview
    </span>
  );
}

export function RatingDot({ rating }: { rating?: Rating }) {
  if (!rating) return null;
  const color = rating === 'knew' ? 'var(--good)' : rating === 'partly' ? 'var(--warn)' : 'var(--bad)';
  const label = rating === 'knew' ? 'Knew it' : rating === 'partly' ? 'Partly' : "Didn't know";
  return <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: color }} title={label} />;
}

export function StarButton({ active, onClick, label = 'Bookmark' }: { active: boolean; onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      className="rounded-full p-1 text-lg leading-none"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onClick();
      }}
    >
      <span style={{ color: active ? 'var(--copper)' : 'var(--muted)' }}>{active ? '★' : '☆'}</span>
    </button>
  );
}
