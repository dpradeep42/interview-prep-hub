import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuestions } from '../context/QuestionContext';
import { searchQuestions } from '../lib/search';
import { DifficultyBadge } from './Badges';

export function SearchBox() {
  const { questions } = useQuestions();
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const hits = useMemo(() => (text.trim() ? searchQuestions(questions, text).slice(0, 6) : []), [questions, text]);

  useEffect(() => {
    function onPointer(event: MouseEvent) {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    }
    window.addEventListener('mousedown', onPointer);
    return () => window.removeEventListener('mousedown', onPointer);
  }, []);

  return (
    <div ref={boxRef} className="relative min-w-0 flex-1 md:max-w-md">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setOpen(false);
          navigate(`/search?q=${encodeURIComponent(text.trim())}`);
        }}
      >
        <label className="sr-only" htmlFor="site-search">
          Search questions
        </label>
        <input
          id="site-search"
          className="field"
          placeholder="Search questions, tags, answers"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
        />
      </form>
      {open && text.trim() ? (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-2xl border border-line bg-panel shadow-xl">
          {hits.length ? (
            hits.map((question) => (
              <button
                key={question.id}
                type="button"
                className="block w-full px-3 py-2 text-left hover:bg-black/5 dark:hover:bg-white/5"
                onClick={() => {
                  setOpen(false);
                  navigate(`/q/${question.id}`);
                }}
              >
                <span className="flex items-center gap-2">
                  <DifficultyBadge difficulty={question.difficulty} />
                  <span className="truncate font-medium">{question.title}</span>
                </span>
              </button>
            ))
          ) : (
            <p className="px-3 py-3 text-sm text-muted">No matches yet.</p>
          )}
          <button
            type="button"
            className="block w-full border-t border-line px-3 py-2 text-left text-sm font-semibold"
            onClick={() => {
              setOpen(false);
              navigate(`/search?q=${encodeURIComponent(text.trim())}`);
            }}
          >
            See all results
          </button>
        </div>
      ) : null}
    </div>
  );
}
