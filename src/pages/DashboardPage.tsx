import { Link } from 'react-router-dom';
import { difficultyLabel, topics } from '../data/catalog';
import { useQuestions } from '../context/QuestionContext';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { confidenceScore, reviewQueue } from '../lib/review';
import type { Difficulty, Question } from '../types';

const levels: Difficulty[] = ['beginner', 'intermediate', 'advanced', 'expert'];

export function DashboardPage() {
  const { questions } = useQuestions();
  const { state, ready, syncLabel } = useProgress();
  const { user, configured, openSignIn } = useAuth();
  const due = reviewQueue(questions, state.items);
  const score = confidenceScore(questions, state.items);
  const rated = questions.filter((question) => state.items[question.id]?.rating).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Progress</p>
          <h1 className="mt-2 font-serif text-4xl">{user ? user.displayName || 'Your progress' : 'This browser'}</h1>
          <p className="mt-2 text-muted">
            {syncLabel}. {configured ? '' : 'Sign-in is not configured in this build.'}
          </p>
        </div>
        {!user ? (
          <button type="button" className="btn btn-primary" onClick={openSignIn}>
            Sign in to sync
          </button>
        ) : null}
      </div>
      <section className="grid gap-3 sm:grid-cols-4">
        <Tile label="Streak" value={ready ? `${state.streak.current} days` : '—'} hint={`Longest ${state.streak.longest}`} />
        <Tile label="Rated" value={`${rated}`} hint={`of ${questions.length || '—'}`} />
        <Tile label="Confidence" value={score === null ? '—' : `${Math.round(score * 100)}%`} hint="Knew = 1, partly = 0.5" />
        <Tile label="Review queue" value={`${due.length}`} hint="Weak cards plus due refreshes" />
      </section>
      <section>
        <h2 className="font-serif text-2xl">By topic</h2>
        <div className="mt-3 space-y-3">
          {topics.map((topic) => {
            const inTopic = questions.filter((question) => question.topicId === topic.id);
            return <Breakdown key={topic.id} label={topic.title} href={topic.id === 'interviews' ? '/interviews' : `/topics/${topic.id}`} questions={inTopic} />;
          })}
        </div>
      </section>
      <section>
        <h2 className="font-serif text-2xl">By difficulty</h2>
        <div className="mt-3 space-y-3">
          {levels.map((level) => (
            <Breakdown
              key={level}
              label={difficultyLabel[level]}
              href={`/browse?difficulty=${level}`}
              questions={questions.filter((question) => question.difficulty === level)}
            />
          ))}
        </div>
      </section>
      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="font-serif text-2xl">Recent answers</h2>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-panel">
            {state.recent.length ? (
              state.recent.slice(0, 8).map((entry) => {
                const question = questions.find((item) => item.id === entry.questionId);
                return (
                  <li key={`${entry.questionId}-${entry.at}`}>
                    <Link className="flex items-center justify-between gap-3 px-4 py-3" to={`/q/${entry.questionId}`}>
                      <span className="truncate">{question?.title ?? entry.questionId}</span>
                      <span className="text-xs font-semibold uppercase text-muted">{entry.rating}</span>
                    </Link>
                  </li>
                );
              })
            ) : (
              <li className="px-4 py-6 text-sm text-muted">Rate a question and it will show up here.</li>
            )}
          </ul>
        </div>
        <div>
          <h2 className="font-serif text-2xl">Mock interviews</h2>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-panel">
            {state.mockHistory.length ? (
              state.mockHistory.slice(0, 6).map((mock) => (
                <li key={mock.id} className="flex items-center justify-between px-4 py-3 text-sm">
                  <span>{new Date(mock.finishedAt).toLocaleString()}</span>
                  <span className="font-semibold">{Math.round(mock.score * 100)}%</span>
                </li>
              ))
            ) : (
              <li className="px-4 py-6 text-sm text-muted">
                No mocks yet. <Link className="font-semibold" to="/mock">Start one</Link>.
              </li>
            )}
          </ul>
        </div>
      </section>
    </div>
  );
}

function Tile({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 font-serif text-3xl">{value}</p>
      <p className="text-sm text-muted">{hint}</p>
    </div>
  );
}

function Breakdown({ label, href, questions }: { label: string; href: string; questions: Question[] }) {
  const { state } = useProgress();
  const knew = questions.filter((question) => state.items[question.id]?.rating === 'knew').length;
  const partly = questions.filter((question) => state.items[question.id]?.rating === 'partly').length;
  const missed = questions.filter((question) => state.items[question.id]?.rating === 'didnt').length;
  const total = questions.length || 1;
  return (
    <Link to={href} className="card block p-4">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-semibold">{label}</span>
        <span className="text-muted">
          {knew} knew · {partly} partly · {missed} missed · {questions.length} total
        </span>
      </div>
      <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
        <span style={{ width: `${(knew / total) * 100}%`, background: 'var(--good)' }} />
        <span style={{ width: `${(partly / total) * 100}%`, background: 'var(--warn)' }} />
        <span style={{ width: `${(missed / total) * 100}%`, background: 'var(--bad)' }} />
      </div>
    </Link>
  );
}
