import { lazy, Suspense, type ReactNode } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const TopicsPage = lazy(() => import('./pages/TopicsPage').then((m) => ({ default: m.TopicsPage })));
const TopicPage = lazy(() => import('./pages/TopicPage').then((m) => ({ default: m.TopicPage })));
const BrowsePage = lazy(() => import('./pages/BrowsePage').then((m) => ({ default: m.BrowsePage })));
const PracticePage = lazy(() => import('./pages/PracticePage').then((m) => ({ default: m.PracticePage })));
const ReviewPage = lazy(() => import('./pages/ReviewPage').then((m) => ({ default: m.ReviewPage })));
const BookmarksPage = lazy(() => import('./pages/BookmarksPage').then((m) => ({ default: m.BookmarksPage })));
const SearchPage = lazy(() => import('./pages/SearchPage').then((m) => ({ default: m.SearchPage })));
const InterviewsPage = lazy(() => import('./pages/InterviewsPage').then((m) => ({ default: m.InterviewsPage })));
const MockSetupPage = lazy(() => import('./pages/MockSetupPage').then((m) => ({ default: m.MockSetupPage })));
const MockSessionPage = lazy(() => import('./pages/MockSessionPage').then((m) => ({ default: m.MockSessionPage })));
const MockSummaryPage = lazy(() => import('./pages/MockSummaryPage').then((m) => ({ default: m.MockSummaryPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

function Screen({ children }: { children: ReactNode }) {
  return <Suspense fallback={<p className="text-muted">Loading…</p>}>{children}</Suspense>;
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Screen><HomePage /></Screen>} />
          <Route path="topics" element={<Screen><TopicsPage /></Screen>} />
          <Route path="topics/:topicId" element={<Screen><TopicPage /></Screen>} />
          <Route path="browse" element={<Screen><BrowsePage /></Screen>} />
          <Route path="q/:questionId" element={<Screen><PracticePage /></Screen>} />
          <Route path="review" element={<Screen><ReviewPage /></Screen>} />
          <Route path="bookmarks" element={<Screen><BookmarksPage /></Screen>} />
          <Route path="search" element={<Screen><SearchPage /></Screen>} />
          <Route path="interviews" element={<Screen><InterviewsPage /></Screen>} />
          <Route path="mock" element={<Screen><MockSetupPage /></Screen>} />
          <Route path="mock/run" element={<Screen><MockSessionPage /></Screen>} />
          <Route path="mock/summary" element={<Screen><MockSummaryPage /></Screen>} />
          <Route path="progress" element={<Screen><DashboardPage /></Screen>} />
          <Route path="*" element={<Screen><NotFoundPage /></Screen>} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
