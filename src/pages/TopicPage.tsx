import { Link, useNavigate, useParams } from 'react-router-dom';
import { Filters } from '../components/Filters';
import { QuestionList } from '../components/QuestionList';
import { topicById } from '../data/catalog';
import { useQuestions } from '../context/QuestionContext';
import { useProgress } from '../context/ProgressContext';
import { saveDeck } from '../lib/deck';
import { applyListQuery, shuffle } from '../lib/search';
import { useListQuery } from '../hooks/useListQuery';

export function TopicPage() {
  const { topicId = '' } = useParams();
  const topic = topicById.get(topicId);
  const { questions, loading } = useQuestions();
  const { state } = useProgress();
  const [query, setQuery] = useListQuery();
  const navigate = useNavigate();
  const universe = questions.filter((question) => question.topicId === topicId);
  const visible = applyListQuery(universe, state.items, query);

  if (!topic) {
    return (
      <div>
        <h1 className="font-serif text-4xl">Topic not found</h1>
        <Link className="btn btn-ghost mt-4" to="/topics">All topics</Link>
      </div>
    );
  }

  function shuffleVisible() {
    const ids = shuffle(visible).map((question) => question.id);
    if (!ids.length) return;
    saveDeck({ ids, label: topic?.short ?? 'Topic' });
    navigate(`/q/${ids[0]}`);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker" style={{ color: topic.hue }}>{topic.group}</p>
          <h1 className="mt-2 font-serif text-4xl">{topic.title}</h1>
          <p className="mt-2 max-w-2xl text-muted">{topic.blurb}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={shuffleVisible} disabled={!visible.length}>
          Shuffle {visible.length || ''}
        </button>
      </div>
      <Filters universe={universe} query={query} onChange={setQuery} total={visible.length} />
      {loading ? <p className="text-muted">Loading questions…</p> : <QuestionList questions={visible.slice(0, 200)} />}
      {visible.length > 200 ? <p className="text-sm text-muted">Showing the first 200. Narrow the filters to see the rest.</p> : null}
    </div>
  );
}
