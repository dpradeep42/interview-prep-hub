import { useNavigate } from 'react-router-dom';
import { Filters } from '../components/Filters';
import { QuestionList } from '../components/QuestionList';
import { useQuestions } from '../context/QuestionContext';
import { useProgress } from '../context/ProgressContext';
import { useListQuery } from '../hooks/useListQuery';
import { saveDeck } from '../lib/deck';
import { applyListQuery, shuffle } from '../lib/search';

export function BrowsePage() {
  const { questions, loading } = useQuestions();
  const { state } = useProgress();
  const [query, setQuery] = useListQuery();
  const navigate = useNavigate();
  const visible = applyListQuery(questions, state.items, query);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Whole bank</p>
          <h1 className="mt-2 font-serif text-4xl">All questions</h1>
          <p className="mt-2 max-w-2xl text-muted">Filter across every topic, then shuffle a deck from what’s on screen.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!visible.length}
          onClick={() => {
            const ids = shuffle(visible).map((question) => question.id);
            saveDeck({ ids: ids.slice(0, 30), label: 'Filtered shuffle' });
            navigate(`/q/${ids[0]}`);
          }}
        >
          Shuffle
        </button>
      </div>
      <Filters universe={questions} query={query} onChange={setQuery} total={visible.length} />
      {loading ? <p className="text-muted">Loading questions…</p> : <QuestionList questions={visible.slice(0, 150)} showTopic />}
      {visible.length > 150 ? <p className="text-sm text-muted">Showing the first 150. Add a filter to narrow the list.</p> : null}
    </div>
  );
}
