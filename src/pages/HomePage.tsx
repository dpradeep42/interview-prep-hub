import { Link, useNavigate } from 'react-router-dom';
import { topics } from '../data/catalog';
import { useQuestions } from '../context/QuestionContext';
import { useProgress } from '../context/ProgressContext';
import { saveDeck } from '../lib/deck';
import { confidenceScore, reviewQueue } from '../lib/review';
import { pickRandom, shuffle } from '../lib/search';

export function HomePage() {
  const { questions, loading } = useQuestions();
  const { state, ready } = useProgress();
  const navigate = useNavigate();
  const due = reviewQueue(questions, state.items);
  const real = questions.filter((question) => question.realInterview).length;
  const rated = questions.filter((question) => state.items[question.id]?.rating).length;
  const score = confidenceScore(questions, state.items);

  function practice(pool = questions) {
    const picked = pickRandom(pool, state.items);
    if (!picked) return;
    const ids = shuffle(pool).map((question) => question.id);
    const ordered = [picked.id, ...ids.filter((id) => id !== picked.id)];
    saveDeck({ ids: ordered.slice(0, 25), label: 'Shuffle' });
    navigate(`/q/${picked.id}`);
  }

  return (
    <div className="space-y-10">
      <section className="grid items-end gap-8 lg:grid-cols-[1.25fr_0.75fr]">
        <div>
          <p className="kicker">Senior .NET full-stack interviews</p>
          <h1 className="mt-3 max-w-3xl font-serif text-5xl leading-[1.05] sm:text-6xl">Interview Prep Hub</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">
            Practice C#, ASP.NET Core, React, Angular, data, cloud, and AI engineering the way a tech lead is asked:
            say the answer out loud, then open the model and the debugging path.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={() => (due.length ? navigate(`/q/${due[0].id}`) : practice())}>
              {due.length ? `Review ${due.length} weak questions` : 'Start a shuffle'}
            </button>
            <Link className="btn btn-ghost" to="/mock">
              Mock interview
            </Link>
            <Link className="btn btn-ghost" to="/interviews">
              Real interview set
            </Link>
          </div>
        </div>
        <aside className="card p-5">
          <p className="text-sm font-semibold text-muted">{ready ? 'Your desk' : 'Loading progress'}</p>
          <dl className="mt-4 grid grid-cols-2 gap-4">
            <Stat label="Streak" value={ready ? `${state.streak.current}d` : '—'} />
            <Stat label="Longest" value={ready ? `${state.streak.longest}d` : '—'} />
            <Stat label="Rated" value={loading ? '—' : `${rated}/${questions.length}`} />
            <Stat label="Confidence" value={score === null ? '—' : `${Math.round(score * 100)}%`} />
          </dl>
          <p className="mt-4 text-sm text-muted">
            {real ? `${real} questions were asked in real interviews.` : 'Question bank is loading.'} Weak cards stay in
            the review queue until you mark them as knew.
          </p>
        </aside>
      </section>

      <section className="card overflow-hidden">
        <div className="grid gap-0 md:grid-cols-[0.9fr_1.1fr]">
          <div className="bg-[#1c1917] p-6 text-[#f6f1e8]">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#fdba74]">From a real interview</p>
            <p className="mt-4 font-serif text-2xl leading-snug">
              An API goes from 200ms to 10–12 seconds under peak load. CPU stays near 30%. How do you investigate it?
            </p>
          </div>
          <div className="p-6">
            <p className="text-sm leading-7 text-muted">
              The model answer walks through clarify, hypotheses, the exact tools (dotnet-counters, traces, Query Store,
              App Insights), the likely fix, and how you keep it from returning. Variants sit next to the original.
            </p>
            <Link className="btn btn-ghost mt-4" to="/interviews">
              Open the collection
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        {(['Core', 'Architecture', 'Platforms', 'Practice'] as const).map((group) => (
          <div key={group}>
            <h2 className="font-serif text-2xl">{group}</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {topics
                .filter((topic) => topic.group === group)
                .map((topic) => {
                  const inTopic = questions.filter((question) => question.topicId === topic.id);
                  const done = inTopic.filter((question) => state.items[question.id]?.rating).length;
                  const pct = inTopic.length ? Math.round((done / inTopic.length) * 100) : 0;
                  return (
                    <Link key={topic.id} to={topic.id === 'interviews' ? '/interviews' : `/topics/${topic.id}`} className="card block p-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: topic.hue }}>
                          {topic.short}
                        </span>
                        <span className="text-xs text-muted">{loading ? '…' : `${done}/${inTopic.length}`}</span>
                      </div>
                      <h3 className="mt-2 font-serif text-2xl leading-tight">{topic.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-muted">{topic.blurb}</p>
                      <div className="meter mt-4">
                        <span style={{ width: `${pct}%`, background: topic.hue }} />
                      </div>
                    </Link>
                  );
                })}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 font-serif text-3xl">{value}</dd>
    </div>
  );
}
