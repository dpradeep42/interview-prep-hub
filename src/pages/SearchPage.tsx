import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { QuestionList } from '../components/QuestionList';
import { useQuestions } from '../context/QuestionContext';
import { searchQuestions } from '../lib/search';

export function SearchPage() {
  const { questions } = useQuestions();
  const [params, setParams] = useSearchParams();
  const text = params.get('q') ?? '';
  const hits = useMemo(() => (text.trim() ? searchQuestions(questions, text) : []), [questions, text]);
  return (
    <div className="space-y-5">
      <div>
        <p className="kicker">Search</p>
        <h1 className="mt-2 font-serif text-4xl">Find a question</h1>
      </div>
      <input
        className="field"
        value={text}
        placeholder="Try circuit breaker, Query Store, signals, RAG"
        onChange={(event) => setParams(event.target.value ? { q: event.target.value } : {}, { replace: true })}
      />
      <p className="text-sm text-muted">{text.trim() ? `${hits.length} matches` : 'Type at least one word. Every word must match.'}</p>
      {text.trim() ? <QuestionList questions={hits.slice(0, 100)} showTopic /> : null}
    </div>
  );
}
