import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authErrorMessage, getFirebaseApp, isFirebaseConfigured } from '../lib/firebase';

export interface AuthUser {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

interface AuthValue {
  ready: boolean;
  configured: boolean;
  user: AuthUser | null;
  signingIn: boolean;
  error: string | null;
  signInOpen: boolean;
  openSignIn: () => void;
  closeSignIn: () => void;
  signIn: (provider: 'google' | 'github') => Promise<void>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

function mapUser(user: {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}): AuthUser {
  return {
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    photoURL: user.photoURL,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isFirebaseConfigured();
  const [ready, setReady] = useState(!configured);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signInOpen, setSignInOpen] = useState(false);

  useEffect(() => {
    if (!configured) return;
    let unsub = () => {};
    let cancelled = false;
    (async () => {
      const app = await getFirebaseApp();
      const { getAuth, getRedirectResult, onAuthStateChanged } = await import('firebase/auth');
      const auth = getAuth(app);
      try {
        await getRedirectResult(auth);
      } catch (caught) {
        const message = authErrorMessage(caught);
        if (message) setError(message);
      }
      if (cancelled) return;
      unsub = onAuthStateChanged(auth, (next) => {
        setUser(next ? mapUser(next) : null);
        setReady(true);
      });
    })().catch((caught) => {
      setError(authErrorMessage(caught));
      setReady(true);
    });
    return () => {
      cancelled = true;
      unsub();
    };
  }, [configured]);

  const value = useMemo<AuthValue>(
    () => ({
      ready,
      configured,
      user,
      signingIn,
      error,
      signInOpen,
      openSignIn: () => {
        setError(null);
        setSignInOpen(true);
      },
      closeSignIn: () => setSignInOpen(false),
      signIn: async (providerName) => {
        setSigningIn(true);
        setError(null);
        try {
          const app = await getFirebaseApp();
          const { getAuth, GoogleAuthProvider, GithubAuthProvider, signInWithPopup, signInWithRedirect } =
            await import('firebase/auth');
          const auth = getAuth(app);
          const provider = providerName === 'google' ? new GoogleAuthProvider() : new GithubAuthProvider();
          if (providerName === 'github') {
            provider.addScope('read:user');
            provider.addScope('user:email');
          }
          try {
            await signInWithPopup(auth, provider);
            setSignInOpen(false);
          } catch (caught) {
            const code = typeof caught === 'object' && caught && 'code' in caught ? String(caught.code) : '';
            if (code === 'auth/popup-blocked') {
              await signInWithRedirect(auth, provider);
              return;
            }
            const message = authErrorMessage(caught);
            if (message) setError(message);
          }
        } catch (caught) {
          const message = authErrorMessage(caught);
          if (message) setError(message);
        } finally {
          setSigningIn(false);
        }
      },
      signOutUser: async () => {
        if (!configured) return;
        const app = await getFirebaseApp();
        const { getAuth, signOut } = await import('firebase/auth');
        await signOut(getAuth(app));
      },
    }),
    [configured, error, ready, signInOpen, signingIn, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider');
  return value;
}
