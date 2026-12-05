import { Link } from 'react-router-dom';
import { topicById } from '../data/catalog';
import { useProgress } from '../context/ProgressContext';
import type { Question } from '../types';
import { DifficultyBadge, RatingDot, RealBadge, StarButton, TypeBadge } from './Badges';

export function QuestionList({ questions, showTopic = false }: { questions: Question[]; showTopic?: boolean }) {
  const { state, toggleBookmark } = useProgress();
  if (!questions.length) {
    return (
      <div className="card px-5 py-10 text-center">
        <p className="font-serif text-2xl">Nothing matches these filters.</p>
        <p className="mt-2 text-muted">Clear a filter or try another topic.</p>
      </div>
    );
  }
  return (
    <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel">
      {questions.map((question, index) => {
        const item = state.items[question.id];
        const topic = topicById.get(question.topicId);
        return (
          <li key={question.id}>
            <Link to={`/q/${question.id}`} className="flex items-start gap-3 px-4 py-3 hover:bg-black/[0.03] dark:hover:bg-white/[0.03]">
              <span className="mt-1 w-8 shrink-0 font-mono text-xs text-muted">{index + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <DifficultyBadge difficulty={question.difficulty} />
                  <TypeBadge type={question.type} />
                  {question.realInterview ? <RealBadge /> : null}
                  <RatingDot rating={item?.rating} />
                  {showTopic && topic ? <span className="text-xs font-semibold text-muted">{topic.short}</span> : null}
                </span>
                <span className="mt-1 block font-medium leading-snug">{question.title}</span>
                <span className="mt-1 block truncate text-sm text-muted">{question.prompt}</span>
              </span>
              <StarButton active={Boolean(item?.bookmarked)} onClick={() => toggleBookmark(question.id)} />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
