import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filters } from '../components/Filters';
import { QuestionList } from '../components/QuestionList';
import { useQuestions } from '../context/QuestionContext';
import { useProgress } from '../context/ProgressContext';
import { useListQuery } from '../hooks/useListQuery';
import { saveDeck } from '../lib/deck';
import { applyListQuery } from '../lib/search';
import type { Question } from '../types';

export function InterviewsPage() {
  const { questions } = useQuestions();
  const { state } = useProgress();
  const [query, setQuery] = useListQuery();
  const navigate = useNavigate();
  const universe = questions.filter((question) => question.topicId === 'interviews');
  const visible = applyListQuery(universe, state.items, query);
  const grouped = useMemo(() => groupInterviews(visible, query.sort === 'catalog'), [query.sort, visible]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Asked in real interviews</p>
          <h1 className="mt-2 font-serif text-4xl">The questions, in the order they came</h1>
          <p className="mt-2 max-w-2xl text-muted">
            The 3 Dec 2026 round is first, then earlier prompts from the same prep, then variants on MCP, release
            automation, resilience, latency, and AI in the SDLC. Spoken answers are a model you can align to your real
            project.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!visible.length}
          onClick={() => {
            const ids = visible.map((question) => question.id);
            saveDeck({ ids, label: 'Real interviews' });
            navigate(`/q/${ids[0]}`);
          }}
        >
          Practice this set
        </button>
      </div>
      <Filters universe={universe} query={query} onChange={setQuery} total={visible.length} />
      {grouped.map((group) => (
        <section key={group.title} className="space-y-3">
          <h2 className="font-serif text-2xl">{group.title}</h2>
          <QuestionList questions={group.questions} />
        </section>
      ))}
    </div>
  );
}

function groupInterviews(questions: Question[], catalog: boolean): { title: string; questions: Question[] }[] {
  if (!catalog) return questions.length ? [{ title: 'Matching questions', questions }] : [];
  const real = questions.filter((question) => question.realInterview);
  const dec3 = real.filter((question) => question.askedOn === '3 Dec 2026').sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const earlier = real.filter((question) => question.askedOn !== '3 Dec 2026').sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const variants = questions.filter((question) => !question.realInterview);
  return [
    { title: '3 December 2026', questions: dec3 },
    { title: 'Earlier interview prompts', questions: earlier },
    { title: 'Variants on the same themes', questions: variants },
  ].filter((group) => group.questions.length);
}
