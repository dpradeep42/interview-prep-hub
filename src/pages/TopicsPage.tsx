import { Link } from 'react-router-dom';
import { topics } from '../data/catalog';
import { useQuestions } from '../context/QuestionContext';
import { useProgress } from '../context/ProgressContext';

export function TopicsPage() {
  const { questions } = useQuestions();
  const { state } = useProgress();
  return (
    <div>
      <p className="kicker">Browse</p>
      <h1 className="mt-2 font-serif text-4xl">Topics</h1>
      <p className="mt-2 max-w-2xl text-muted">Pick a topic, then filter by difficulty, type, or tag. Shuffle starts a deck from what you have not mastered.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {topics.map((topic) => {
          const inTopic = questions.filter((question) => question.topicId === topic.id);
          const done = inTopic.filter((question) => state.items[question.id]?.rating).length;
          return (
            <Link key={topic.id} to={topic.id === 'interviews' ? '/interviews' : `/topics/${topic.id}`} className="card flex items-start justify-between gap-4 p-4">
              <span>
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: topic.hue }}>
                  {topic.group}
                </span>
                <span className="mt-1 block font-serif text-2xl">{topic.title}</span>
                <span className="mt-1 block text-sm text-muted">{topic.blurb}</span>
              </span>
              <span className="shrink-0 text-sm font-semibold">{done}/{inTopic.length || '—'}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
