import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DifficultyBadge, TypeBadge } from '../components/Badges';
import { CodeBlock, RichText } from '../components/RichText';
import { useQuestions } from '../context/QuestionContext';
import { useProgress } from '../context/ProgressContext';
import { formatClock } from '../lib/dates';
import type { Difficulty, MockRecord, Rating } from '../types';

interface MockSession {
  id: string;
  questionIds: string[];
  index: number;
  startedAt: number;
  perQuestionSec: number;
  questionStartedAt: number;
  ratings: Record<string, Rating>;
  revealed: Record<string, boolean>;
  topicIds: string[];
  difficulties: Difficulty[];
}

function readSession(): MockSession | null {
  try {
    const raw = sessionStorage.getItem('iph.mock.session.v1');
    if (!raw) return null;
    return JSON.parse(raw) as MockSession;
  } catch {
    return null;
  }
}

export function MockSessionPage() {
  const { byId } = useQuestions();
  const { rate, recordMock, ready } = useProgress();
  const navigate = useNavigate();
  const [session, setSession] = useState<MockSession | null>(() => readSession());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, []);

  function save(next: MockSession) {
    sessionStorage.setItem('iph.mock.session.v1', JSON.stringify(next));
    setSession(next);
  }

  if (!session) {
    return (
      <div>
        <h1 className="font-serif text-4xl">No mock in progress</h1>
        <Link className="btn btn-primary mt-4" to="/mock">Set one up</Link>
      </div>
    );
  }

  const active = session;
  const questionId = active.questionIds[active.index] ?? '';
  const question = questionId ? byId.get(questionId) : undefined;
  const remaining = active.questionStartedAt + active.perQuestionSec * 1000 - now;
  const revealed = Boolean(active.revealed[questionId]);

  function reveal() {
    save({ ...active, revealed: { ...active.revealed, [questionId]: true } });
  }

  function finish(ratings: Record<string, Rating>) {
    const finishedAt = Date.now();
    const ratedIds = Object.keys(ratings);
    const points = ratedIds.reduce((sum, id) => sum + (ratings[id] === 'knew' ? 1 : ratings[id] === 'partly' ? 0.5 : 0), 0);
    const record: MockRecord = {
      id: active.id,
      startedAt: active.startedAt,
      finishedAt,
      topicIds: active.topicIds,
      difficulties: active.difficulties,
      questionIds: active.questionIds,
      ratings,
      durationSec: Math.round((finishedAt - active.startedAt) / 1000),
      score: ratedIds.length ? points / ratedIds.length : 0,
      perQuestionSec: active.perQuestionSec,
    };
    if (ratedIds.length) recordMock(record);
    sessionStorage.setItem('iph.mock.summary.v1', JSON.stringify(record));
    sessionStorage.removeItem('iph.mock.session.v1');
    navigate('/mock/summary');
  }

  function grade(rating: Rating) {
    if (!ready || !questionId) return;
    rate(questionId, rating);
    const ratings = { ...active.ratings, [questionId]: rating };
    if (active.index + 1 >= active.questionIds.length) {
      finish(ratings);
      return;
    }
    save({
      ...active,
      ratings,
      index: active.index + 1,
      questionStartedAt: Date.now(),
    });
  }

  if (!question) {
    return <p className="text-muted">That question is still loading. Refresh if this stays here.</p>;
  }

  return (
    <article className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-muted">
          Question {active.index + 1} of {active.questionIds.length}
        </p>
        <p className={`font-mono text-2xl ${remaining < 0 ? 'text-red-700 dark:text-red-300' : ''}`}>
          {remaining >= 0 ? formatClock(remaining / 1000) : 'Time is up'}
        </p>
      </div>
      <div className="meter">
        <span style={{ width: `${(active.index / active.questionIds.length) * 100}%` }} />
      </div>
      <div className="flex flex-wrap gap-2">
        <DifficultyBadge difficulty={question.difficulty} />
        <TypeBadge type={question.type} />
      </div>
      <h1 className="font-serif text-4xl leading-tight">{question.title}</h1>
      <p className="text-lg leading-8">{question.prompt}</p>
      {!revealed ? (
        <button type="button" className="btn btn-primary" onClick={reveal}>
          Reveal answer
        </button>
      ) : (
        <div className="space-y-4">
          <section className="card p-5">
            <p className="kicker">Say this</p>
            <div className="mt-3">
              <RichText text={question.spokenAnswer} />
            </div>
          </section>
          <RichText text={question.explanation} />
          {question.code ? <CodeBlock code={question.code} language={question.codeLanguage} /> : null}
        </div>
      )}
      <div className="grid grid-cols-3 gap-2">
        <button type="button" className="btn btn-knew" onClick={() => grade('knew')}>Knew it</button>
        <button type="button" className="btn btn-partly" onClick={() => grade('partly')}>Partly</button>
        <button type="button" className="btn btn-miss" onClick={() => grade('didnt')}>Didn't know</button>
      </div>
      <button type="button" className="btn btn-ghost" onClick={() => finish(active.ratings)}>
        End and summarize
      </button>
    </article>
  );
}
