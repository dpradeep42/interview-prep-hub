import { Link, useNavigate } from 'react-router-dom';
import { topicById } from '../data/catalog';
import { useQuestions } from '../context/QuestionContext';
import { saveDeck } from '../lib/deck';
import { formatClock } from '../lib/dates';
import type { MockRecord, Rating } from '../types';

function readSummary(): MockRecord | null {
  try {
    const raw = sessionStorage.getItem('iph.mock.summary.v1');
    return raw ? (JSON.parse(raw) as MockRecord) : null;
  } catch {
    return null;
  }
}

const label: Record<Rating, string> = { knew: 'Knew it', partly: 'Partly', didnt: "Didn't know" };

export function MockSummaryPage() {
  const summary = readSummary();
  const { byId } = useQuestions();
  const navigate = useNavigate();
  if (!summary) {
    return (
      <div>
        <h1 className="font-serif text-4xl">No summary yet</h1>
        <Link className="btn btn-primary mt-4" to="/mock">Start a mock</Link>
      </div>
    );
  }
  const rated = Object.keys(summary.ratings).length;
  const missed = summary.questionIds.filter((id) => summary.ratings[id] === 'didnt' || summary.ratings[id] === 'partly');
  const byTopic = new Map<string, { knew: number; total: number }>();
  for (const id of summary.questionIds) {
    const question = byId.get(id);
    if (!question) continue;
    const row = byTopic.get(question.topicId) ?? { knew: 0, total: 0 };
    row.total += 1;
    if (summary.ratings[id] === 'knew') row.knew += 1;
    byTopic.set(question.topicId, row);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="kicker">Mock summary</p>
        <h1 className="mt-2 font-serif text-4xl">{Math.round(summary.score * 100)}% confidence</h1>
        <p className="mt-2 text-muted">
          {rated} rated of {summary.questionIds.length} · {formatClock(summary.durationSec)} total · {formatClock(summary.perQuestionSec)} planned per question.
        </p>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {[...byTopic.entries()].map(([topicId, row]) => (
          <li key={topicId} className="card px-4 py-3 text-sm">
            <span className="font-semibold">{topicById.get(topicId)?.title ?? topicId}</span>
            <span className="mt-1 block text-muted">{row.knew} knew of {row.total}</span>
          </li>
        ))}
      </ul>
      <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel">
        {summary.questionIds.map((id, index) => {
          const question = byId.get(id);
          const rating = summary.ratings[id];
          return (
            <li key={id}>
              <Link className="flex items-center justify-between gap-3 px-4 py-3" to={`/q/${id}`}>
                <span>
                  <span className="mr-2 font-mono text-xs text-muted">{index + 1}</span>
                  {question?.title ?? id}
                </span>
                <span className="shrink-0 text-xs font-semibold uppercase text-muted">{rating ? label[rating] : 'Skipped'}</span>
              </Link>
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-primary"
          disabled={!missed.length}
          onClick={() => {
            saveDeck({ ids: missed, label: 'Mock misses' });
            navigate(`/q/${missed[0]}`);
          }}
        >
          Practice the shaky ones
        </button>
        <Link className="btn btn-ghost" to="/mock">New mock</Link>
        <Link className="btn btn-ghost" to="/progress">Progress</Link>
      </div>
    </div>
  );
}
