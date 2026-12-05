import { useNavigate } from 'react-router-dom';
import { QuestionList } from '../components/QuestionList';
import { useQuestions } from '../context/QuestionContext';
import { useProgress } from '../context/ProgressContext';
import { saveDeck } from '../lib/deck';
import { reviewQueue } from '../lib/review';

export function ReviewPage() {
  const { questions } = useQuestions();
  const { state } = useProgress();
  const navigate = useNavigate();
  const queue = reviewQueue(questions, state.items);
  const weak = queue.filter((question) => {
    const rating = state.items[question.id]?.rating;
    return rating === 'didnt' || rating === 'partly';
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Spaced review</p>
          <h1 className="mt-2 font-serif text-4xl">Review queue</h1>
          <p className="mt-2 max-w-2xl text-muted">
            Partly and missed questions stay here until you mark them as knew. Questions you knew come back when their
            interval is up.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!queue.length}
          onClick={() => {
            saveDeck({ ids: queue.map((question) => question.id), label: 'Review' });
            navigate(`/q/${queue[0].id}`);
          }}
        >
          Practice queue
        </button>
      </div>
      <p className="text-sm text-muted">
        {weak.length} still shaky · {queue.length - weak.length} due for a refresh
      </p>
      <QuestionList questions={queue} showTopic />
    </div>
  );
}
