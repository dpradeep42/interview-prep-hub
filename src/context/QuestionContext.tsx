import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Question } from '../types';

interface QuestionValue {
  questions: Question[];
  byId: Map<string, Question>;
  loading: boolean;
  error: string | null;
}

const QuestionContext = createContext<QuestionValue | null>(null);

export function QuestionProvider({ children }: { children: ReactNode }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    import('../data/all')
      .then((module) => {
        if (!cancelled) setQuestions(module.allQuestions);
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(caught instanceof Error ? caught.message : 'Could not load questions');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<QuestionValue>(
    () => ({
      questions,
      byId: new Map(questions.map((question) => [question.id, question])),
      loading,
      error,
    }),
    [error, loading, questions],
  );

  return <QuestionContext.Provider value={value}>{children}</QuestionContext.Provider>;
}

export function useQuestions() {
  const value = useContext(QuestionContext);
  if (!value) throw new Error('useQuestions must be used within QuestionProvider');
  return value;
}
