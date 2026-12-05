import { QuestionList } from '../components/QuestionList';
import { useQuestions } from '../context/QuestionContext';
import { useProgress } from '../context/ProgressContext';

export function BookmarksPage() {
  const { questions } = useQuestions();
  const { state } = useProgress();
  const saved = questions.filter((question) => state.items[question.id]?.bookmarked);
  return (
    <div className="space-y-5">
      <div>
        <p className="kicker">Saved</p>
        <h1 className="mt-2 font-serif text-4xl">Bookmarks</h1>
        <p className="mt-2 text-muted">Questions you starred, on this device or on your account.</p>
      </div>
      <QuestionList questions={saved} showTopic />
    </div>
  );
}
