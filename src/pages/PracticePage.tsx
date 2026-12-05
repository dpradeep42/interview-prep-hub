import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { DifficultyBadge, RealBadge, StarButton, TypeBadge } from '../components/Badges';
import { CodeBlock, FollowUps, RichText } from '../components/RichText';
import { topicById } from '../data/catalog';
import { useQuestions } from '../context/QuestionContext';
import { useProgress } from '../context/ProgressContext';
import { loadDeck, saveDeck } from '../lib/deck';
import { formatClock } from '../lib/dates';
import type { Rating } from '../types';

export function PracticePage() {
  const { questionId = '' } = useParams();
  const { byId, questions, loading } = useQuestions();
  const question = byId.get(questionId);
  const { state, ready, rate, toggleBookmark, setNote } = useProgress();
  const navigate = useNavigate();
  const storedNote = state.items[questionId]?.note ?? '';
  const [session, setSession] = useState({ id: questionId, revealed: false, note: storedNote });
  if (session.id !== questionId) {
    setSession({ id: questionId, revealed: false, note: storedNote });
  }
  const revealed = session.revealed;
  const note = session.note;
  const [started, setStarted] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const item = state.items[questionId];

  useEffect(() => {
    setStarted(Date.now());
    setNow(Date.now());
  }, [questionId]);

  const noteLoadedFor = useRef<string | null>(null);
  useEffect(() => {
    if (!ready) return;
    if (noteLoadedFor.current === questionId) return;
    noteLoadedFor.current = questionId;
    const stored = state.items[questionId]?.note ?? '';
    setSession({ id: questionId, revealed: false, note: stored });
  }, [questionId, ready, state.items]);

  useEffect(() => {
    if (revealed) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [revealed]);

  const topicQuestions = question ? questions.filter((entry) => entry.topicId === question.topicId) : [];
  const topicIndex = topicQuestions.findIndex((entry) => entry.id === questionId);
  const deck = loadDeck();
  const deckIndex = deck ? deck.ids.indexOf(questionId) : -1;
  const nextId =
    deckIndex >= 0 ? deck?.ids[deckIndex + 1] : topicQuestions[topicIndex + 1]?.id ?? topicQuestions[0]?.id;
  const prevId = deckIndex > 0 ? deck?.ids[deckIndex - 1] : topicIndex > 0 ? topicQuestions[topicIndex - 1]?.id : undefined;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (event.key === 'r' || event.key === ' ') {
        event.preventDefault();
        setSession((current) => ({ ...current, revealed: true }));
      }
      if (event.key === '1') rateAndNext('knew');
      if (event.key === '2') rateAndNext('partly');
      if (event.key === '3') rateAndNext('didnt');
      if (event.key === 'b') toggleBookmark(questionId);
      if (event.key === 'j' && nextId) navigate(`/q/${nextId}`);
      if (event.key === 'k' && prevId) navigate(`/q/${prevId}`);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // rateAndNext is recreated each render and reads current ids.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextId, prevId, questionId, revealed]);

  function rateAndNext(rating: Rating) {
    if (!ready) return;
    rate(questionId, rating);
    if (nextId && nextId !== questionId) navigate(`/q/${nextId}`);
  }

  if (loading) return <p className="text-muted">Loading questions…</p>;
  if (!question) {
    return (
      <div>
        <h1 className="font-serif text-4xl">Question not found</h1>
        <Link className="btn btn-ghost mt-4" to="/topics">Browse topics</Link>
      </div>
    );
  }

  const topic = topicById.get(question.topicId);

  return (
    <article className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {topic ? (
          <Link className="text-sm font-semibold" style={{ color: topic.hue }} to={topic.id === 'interviews' ? '/interviews' : `/topics/${topic.id}`}>
            {topic.title}
          </Link>
        ) : null}
        <DifficultyBadge difficulty={question.difficulty} />
        <TypeBadge type={question.type} />
        {question.realInterview ? <RealBadge /> : null}
        {question.askedOn ? <span className="text-xs font-semibold text-muted">{question.askedOn}</span> : null}
        <span className="ml-auto flex items-center gap-2 text-sm text-muted">
          {deckIndex >= 0 && deck ? `${deckIndex + 1} / ${deck.ids.length} · ${deck.label}` : null}
          <StarButton active={Boolean(item?.bookmarked)} onClick={() => toggleBookmark(question.id)} />
        </span>
      </div>
      <header>
        <h1 className="font-serif text-4xl leading-tight">{question.title}</h1>
        <p className="mt-4 text-lg leading-8">{question.prompt}</p>
        <p className="mt-3 text-sm text-muted">
          {revealed ? 'Answer revealed.' : `Thinking ${formatClock((now - started) / 1000)}. Answer out loud, then reveal.`}
          <span className="hidden md:inline"> Keys: Space reveal, 1 knew, 2 partly, 3 missed, J next, B bookmark.</span>
        </p>
      </header>
      {!revealed ? (
        <button type="button" className="btn btn-primary" onClick={() => setSession((current) => ({ ...current, revealed: true }))}>
          Reveal model answer
        </button>
      ) : (
        <div className="space-y-5">
          <section className="card p-5">
            <p className="kicker">Say this</p>
            <div className="mt-3">
              <RichText text={question.spokenAnswer} />
            </div>
          </section>
          <section>
            <h2 className="font-serif text-2xl">Why this answer</h2>
            <div className="mt-3">
              <RichText text={question.explanation} />
            </div>
          </section>
          {question.code ? (
            <CodeBlock code={question.code} language={question.codeLanguage} />
          ) : null}
          <section>
            <h2 className="font-serif text-2xl">They might ask next</h2>
            <div className="mt-3">
              <FollowUps items={question.followUps} />
            </div>
          </section>
        </div>
      )}
      <div className="sticky bottom-20 z-20 grid grid-cols-3 gap-2 rounded-2xl border border-line bg-panel/95 p-2 backdrop-blur md:bottom-4">
        <button type="button" className="btn btn-knew" disabled={!ready} onClick={() => rateAndNext('knew')}>
          Knew it
        </button>
        <button type="button" className="btn btn-partly" disabled={!ready} onClick={() => rateAndNext('partly')}>
          Partly
        </button>
        <button type="button" className="btn btn-miss" disabled={!ready} onClick={() => rateAndNext('didnt')}>
          Didn't know
        </button>
      </div>
      <label className="block">
        <span className="text-sm font-semibold">Your notes</span>
        <textarea
          className="field mt-2 min-h-28"
          value={note}
          placeholder="Reminders only you will see"
          onChange={(event) => {
            const value = event.target.value;
            setSession((current) => ({ ...current, note: value }));
            setNote(question.id, value);
          }}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        {prevId ? (
          <button type="button" className="btn btn-ghost" onClick={() => navigate(`/q/${prevId}`)}>
            Previous
          </button>
        ) : null}
        {nextId && nextId !== question.id ? (
          <button type="button" className="btn btn-ghost" onClick={() => navigate(`/q/${nextId}`)}>
            Next
          </button>
        ) : null}
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            const others = questions.filter((entry) => entry.id !== question.id);
            const pick = others[Math.floor(Math.random() * others.length)];
            if (!pick) return;
            saveDeck({ ids: [pick.id], label: 'Random' });
            navigate(`/q/${pick.id}`);
          }}
        >
          Random
        </button>
      </div>
    </article>
  );
}
