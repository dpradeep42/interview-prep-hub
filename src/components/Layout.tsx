import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { useTheme } from '../context/ThemeContext';
import { SearchBox } from './SearchBox';
import { SignInDialog } from './SignInDialog';

const links = [
  { to: '/topics', label: 'Topics' },
  { to: '/interviews', label: 'Real interviews' },
  { to: '/review', label: 'Review' },
  { to: '/bookmarks', label: 'Bookmarks' },
  { to: '/mock', label: 'Mock' },
  { to: '/progress', label: 'Progress' },
];

export function Layout() {
  const { dark, toggle } = useTheme();
  const { user, openSignIn, signOutUser } = useAuth();
  const { notice, dismissNotice, syncLabel } = useProgress();

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-panel focus:px-3 focus:py-2">
        Skip to content
      </a>
      <header className="topbar">
        <div className="shell flex items-center gap-3 py-3">
          <NavLink to="/" className="flex shrink-0 items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent font-serif text-lg text-white">H</span>
            <span className="hidden font-serif text-lg leading-none sm:block">
              Interview
              <span className="block text-sm text-muted">Prep Hub</span>
            </span>
          </NavLink>
          <SearchBox />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `rounded-full px-3 py-1.5 text-sm font-semibold ${isActive ? 'bg-ink text-canvas' : 'text-muted hover:text-ink'}`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <button type="button" className="btn btn-ghost hidden px-3 py-2 sm:inline-flex" onClick={toggle} aria-label="Toggle color theme">
            {dark ? 'Light' : 'Dark'}
          </button>
          {user ? (
            <button type="button" className="btn btn-ghost max-w-[10rem] truncate px-3 py-2" onClick={() => void signOutUser()} title={syncLabel}>
              {user.displayName || user.email || 'Sign out'}
            </button>
          ) : (
            <button type="button" className="btn btn-primary px-3 py-2" onClick={openSignIn}>
              Sign in
            </button>
          )}
        </div>
      </header>
      {notice ? (
        <div className="shell mt-3">
          <div className="flex items-start justify-between gap-3 rounded-2xl border border-line bg-panel px-4 py-3 text-sm">
            <p>{notice}</p>
            <button type="button" className="font-semibold" onClick={dismissNotice}>
              Dismiss
            </button>
          </div>
        </div>
      ) : null}
      <main id="main" className="shell py-6">
        <Outlet />
      </main>
      <nav className="bottom-nav" aria-label="Mobile">
        {[
          { to: '/', label: 'Home' },
          { to: '/topics', label: 'Topics' },
          { to: '/review', label: 'Review' },
          { to: '/mock', label: 'Mock' },
          { to: '/progress', label: 'You' },
        ].map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            className={({ isActive }) => `rounded-full px-2 py-1 text-xs font-semibold ${isActive ? 'text-accent' : 'text-muted'}`}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
      <SignInDialog />
    </div>
  );
}
