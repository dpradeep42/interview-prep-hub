import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export function SignInDialog() {
  const { signInOpen, closeSignIn, configured, signingIn, error, signIn } = useAuth();

  useEffect(() => {
    if (!signInOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') closeSignIn();
    }
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [closeSignIn, signInOpen]);

  if (!signInOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center" onClick={closeSignIn}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="signin-title"
        className="card w-full max-w-md p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <p className="kicker">Account</p>
        <h2 id="signin-title" className="mt-2 font-serif text-3xl">
          Save progress to your account
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Google or GitHub sign-in stores ratings, notes, bookmarks, and mock history in Cloud Firestore. Until you
          sign in, everything stays in this browser.
        </p>
        {configured ? (
          <div className="mt-5 grid gap-2">
            <button type="button" className="btn btn-primary" disabled={signingIn} onClick={() => void signIn('google')}>
              Continue with Google
            </button>
            <button type="button" className="btn btn-ghost" disabled={signingIn} onClick={() => void signIn('github')}>
              Continue with GitHub
            </button>
          </div>
        ) : (
          <p className="mt-4 rounded-xl bg-black/5 p-3 text-sm leading-6 dark:bg-white/5">
            This build has no Firebase config, so sign-in is off. Practice still works, and progress stays in
            localStorage. Add the <code>VITE_FIREBASE_*</code> values and rebuild to enable sync.
          </p>
        )}
        {error ? <p className="mt-3 text-sm text-red-700 dark:text-red-300">{error}</p> : null}
        <button type="button" className="btn btn-ghost mt-4 w-full" onClick={closeSignIn}>
          Keep practicing as a guest
        </button>
      </div>
    </div>
  );
}
