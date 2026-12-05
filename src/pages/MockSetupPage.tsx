import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { difficultyLabel, topics } from '../data/catalog';
import { useQuestions } from '../context/QuestionContext';
import { pickMockSet } from '../lib/search';
import type { Difficulty, QuestionType } from '../types';

const levels: Difficulty[] = ['beginner', 'intermediate', 'advanced', 'expert'];
const typeOptions: QuestionType[] = ['conceptual', 'coding', 'scenario'];

export function MockSetupPage() {
  const { questions } = useQuestions();
  const navigate = useNavigate();
  const [topicIds, setTopicIds] = useState<string[]>(topics.map((topic) => topic.id));
  const [difficulties, setDifficulties] = useState<Difficulty[]>(['intermediate', 'advanced', 'expert']);
  const [types, setTypes] = useState<QuestionType[]>([]);
  const [count, setCount] = useState(8);
  const [minutes, setMinutes] = useState(4);
  const [message, setMessage] = useState('');

  function toggle<T extends string>(list: T[], value: T, setter: (next: T[]) => void) {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  }

  function start() {
    const pool = questions.filter((question) => {
      if (!topicIds.includes(question.topicId)) return false;
      if (difficulties.length && !difficulties.includes(question.difficulty)) return false;
      if (types.length && !types.includes(question.type)) return false;
      return true;
    });
    if (!pool.length) {
      setMessage('No questions match those filters.');
      return;
    }
    const chosen = pickMockSet(pool, Math.min(count, pool.length));
    const session = {
      id: `mock-${Date.now()}`,
      questionIds: chosen.map((question) => question.id),
      index: 0,
      startedAt: Date.now(),
      perQuestionSec: minutes * 60,
      questionStartedAt: Date.now(),
      ratings: {} as Record<string, 'knew' | 'partly' | 'didnt'>,
      revealed: {} as Record<string, boolean>,
      topicIds,
      difficulties,
    };
    sessionStorage.setItem('iph.mock.session.v1', JSON.stringify(session));
    navigate('/mock/run');
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="kicker">Timed set</p>
        <h1 className="mt-2 font-serif text-4xl">Mock interview</h1>
        <p className="mt-2 text-muted">
          A mixed set with a clock per question. About 40% of the set is scenarios when the pool has them. You rate
          yourself, then get a summary.
        </p>
      </div>
      <fieldset>
        <legend className="text-sm font-semibold">Topics</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {topics.map((topic) => (
            <button key={topic.id} type="button" className="chip" aria-pressed={topicIds.includes(topic.id)} onClick={() => toggle(topicIds, topic.id, setTopicIds)}>
              {topic.short}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-sm font-semibold">Difficulty</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {levels.map((level) => (
            <button key={level} type="button" className="chip" aria-pressed={difficulties.includes(level)} onClick={() => toggle(difficulties, level, setDifficulties)}>
              {difficultyLabel[level]}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-sm font-semibold">Types (empty means all)</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {typeOptions.map((type) => (
            <button key={type} type="button" className="chip" aria-pressed={types.includes(type)} onClick={() => toggle(types, type, setTypes)}>
              {type}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Questions
          <select className="field mt-2" value={count} onChange={(event) => setCount(Number(event.target.value))}>
            {[5, 8, 10, 15].map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Minutes per question
          <select className="field mt-2" value={minutes} onChange={(event) => setMinutes(Number(event.target.value))}>
            {[3, 4, 5, 8].map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
        </label>
      </div>
      {message ? <p className="text-sm text-red-700 dark:text-red-300">{message}</p> : null}
      <button type="button" className="btn btn-primary" onClick={start}>
        Start mock
      </button>
    </div>
  );
}
