import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { authErrorMessage, getFirebaseApp, isFirebaseConfigured } from '../lib/firebase';
import {
  emptyProgress,
  loadProgress,
  mergeProgress,
  planSync,
  progressFromParts,
  serializeProgress,
} from '../lib/progressModel';
import { applyRating } from '../lib/srs';
import type { ItemProgress, MockRecord, ProgressState, Rating } from '../types';

const GUEST_KEY = 'iph.progress.guest.v1';

function userKey(uid: string) {
  return `iph.progress.user.${uid}.v1`;
}

interface ProgressValue {
  state: ProgressState;
  ready: boolean;
  syncLabel: string;
  notice: string | null;
  dismissNotice: () => void;
  rate: (questionId: string, rating: Rating) => void;
  toggleBookmark: (questionId: string) => void;
  setNote: (questionId: string, note: string) => void;
  recordMock: (mock: MockRecord) => void;
}

const ProgressContext = createContext<ProgressValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { ready: authReady, user } = useAuth();
  const [state, setState] = useState<ProgressState>(emptyProgress);
  const [ready, setReady] = useState(false);
  const [syncLabel, setSyncLabel] = useState('Saved on this device');
  const [notice, setNotice] = useState<string | null>(null);
  const stateRef = useRef(state);
  const uidRef = useRef<string | null>(null);
  const readyRef = useRef(false);
  const writeChain = useRef(Promise.resolve());
  const noteTimers = useRef(new Map<string, number>());

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    uidRef.current = user?.uid ?? null;
  }, [user]);

  useEffect(() => {
    readyRef.current = ready;
  }, [ready]);

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    (async () => {
      if (!user) {
        const guest = loadProgress(localStorage.getItem(GUEST_KEY));
        if (cancelled) return;
        stateRef.current = guest;
        setState(guest);
        setSyncLabel('Saved on this device');
        setReady(true);
        return;
      }

      setReady(false);
      const guest = loadProgress(localStorage.getItem(GUEST_KEY));
      const cached = loadProgress(localStorage.getItem(userKey(user.uid)));
      let remote = emptyProgress();
      let remoteOk = false;
      if (isFirebaseConfigured()) {
        try {
          remote = await loadRemote(user.uid);
          remoteOk = true;
        } catch (caught) {
          if (!cancelled) {
            setNotice(authErrorMessage(caught) || 'Could not read cloud progress. Showing this device’s copy.');
            setSyncLabel('Sync problem');
          }
        }
      }
      if (cancelled) return;
      const plan = remoteOk ? planSync(guest, cached, remote) : { merged: mergeProgress(cached, guest), shouldClearGuest: false, shouldWriteRemote: false };
      stateRef.current = plan.merged;
      setState(plan.merged);
      localStorage.setItem(userKey(user.uid), serializeProgress(plan.merged));
      setReady(true);
      if (!remoteOk) return;
      if (plan.shouldWriteRemote) {
        try {
          await saveRemoteAll(user.uid, plan.merged, {
            displayName: user.displayName,
            email: user.email,
          });
          if (cancelled) return;
          if (plan.shouldClearGuest) localStorage.removeItem(GUEST_KEY);
          setSyncLabel('Synced');
          if (plan.shouldClearGuest) setNotice('Practice from this browser is now on your account.');
        } catch (caught) {
          if (!cancelled) {
            setSyncLabel('Sync problem');
            setNotice(authErrorMessage(caught) || 'Could not reach Firestore. Progress is still on this device.');
          }
        }
      } else {
        if (plan.shouldClearGuest) localStorage.removeItem(GUEST_KEY);
        setSyncLabel('Synced');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  function persist(next: ProgressState) {
    const key = uidRef.current ? userKey(uidRef.current) : GUEST_KEY;
    localStorage.setItem(key, serializeProgress(next));
  }

  function commit(next: ProgressState) {
    stateRef.current = next;
    setState(next);
    persist(next);
  }

  function enqueueRemote(questionId?: string) {
    const uid = uidRef.current;
    if (!uid || !readyRef.current || !isFirebaseConfigured()) return;
    writeChain.current = writeChain.current
      .then(async () => {
        const latest = stateRef.current;
        if (questionId) {
          const item = latest.items[questionId];
          if (item) await writeItem(uid, questionId, item);
        }
        await writeSummary(uid, latest);
        setSyncLabel('Synced');
      })
      .catch(() => {
        setSyncLabel('Saved on this device');
        setNotice('Cloud sync failed. The latest answers are still in this browser.');
      });
  }

  const value = useMemo<ProgressValue>(
    () => ({
      state,
      ready,
      syncLabel,
      notice,
      dismissNotice: () => setNotice(null),
      rate: (questionId, rating) => {
        const next = applyRating(stateRef.current, questionId, rating);
        commit(next);
        enqueueRemote(questionId);
      },
      toggleBookmark: (questionId) => {
        const now = Date.now();
        const prev = stateRef.current;
        const current = prev.items[questionId];
        const item: ItemProgress = current
          ? { ...current, bookmarked: !current.bookmarked, updatedAt: now }
          : {
              ease: 2.5,
              intervalDays: 0,
              nextReview: now,
              attempts: 0,
              bookmarked: true,
              updatedAt: now,
            };
        const next: ProgressState = {
          ...prev,
          items: { ...prev.items, [questionId]: item },
          updatedAt: now,
        };
        commit(next);
        enqueueRemote(questionId);
      },
      setNote: (questionId, note) => {
        const now = Date.now();
        const prev = stateRef.current;
        const current = prev.items[questionId] ?? {
          ease: 2.5,
          intervalDays: 0,
          nextReview: now,
          attempts: 0,
          updatedAt: now,
        };
        const item: ItemProgress = { ...current, note: note.slice(0, 8000), updatedAt: now };
        const next: ProgressState = {
          ...prev,
          items: { ...prev.items, [questionId]: item },
          updatedAt: now,
        };
        commit(next);
        const timers = noteTimers.current;
        const existing = timers.get(questionId);
        if (existing) window.clearTimeout(existing);
        timers.set(
          questionId,
          window.setTimeout(() => enqueueRemote(questionId), 700),
        );
      },
      recordMock: (mock) => {
        const prev = stateRef.current;
        const next: ProgressState = {
          ...prev,
          mockHistory: [mock, ...prev.mockHistory.filter((entry) => entry.id !== mock.id)].slice(0, 30),
          updatedAt: mock.finishedAt,
        };
        commit(next);
        enqueueRemote();
      },
    }),
    [notice, ready, state, syncLabel],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const value = useContext(ProgressContext);
  if (!value) throw new Error('useProgress must be used within ProgressProvider');
  return value;
}

function stripUndefined<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

async function firestore() {
  const app = await getFirebaseApp();
  const fs = await import('firebase/firestore');
  return { db: fs.getFirestore(app), ...fs };
}

async function loadRemote(uid: string): Promise<ProgressState> {
  const { db, doc, getDoc, collection, getDocs } = await firestore();
  const summary = await getDoc(doc(db, 'users', uid));
  const items = await getDocs(collection(db, 'users', uid, 'items'));
  return progressFromParts(
    summary.data() ?? {},
    items.docs.map((row) => ({ id: row.id, data: row.data() })),
  );
}

async function writeSummary(uid: string, state: ProgressState) {
  const { db, doc, setDoc } = await firestore();
  await setDoc(
    doc(db, 'users', uid),
    stripUndefined({
      streak: state.streak,
      mockHistory: state.mockHistory,
      recent: state.recent,
      lastQuestionId: state.lastQuestionId ?? null,
      updatedAt: state.updatedAt,
    }),
    { merge: true },
  );
}

async function writeItem(uid: string, questionId: string, item: ItemProgress) {
  const { db, doc, setDoc } = await firestore();
  await setDoc(doc(db, 'users', uid, 'items', questionId), stripUndefined(item), { merge: true });
}

async function saveRemoteAll(
  uid: string,
  state: ProgressState,
  profile: { displayName: string | null; email: string | null },
) {
  const { db, doc, setDoc, writeBatch } = await firestore();
  await setDoc(
    doc(db, 'users', uid),
    stripUndefined({
      streak: state.streak,
      mockHistory: state.mockHistory,
      recent: state.recent,
      lastQuestionId: state.lastQuestionId ?? null,
      updatedAt: state.updatedAt,
      profile: {
        displayName: profile.displayName,
        email: profile.email,
      },
    }),
    { merge: true },
  );
  const entries = Object.entries(state.items);
  for (let index = 0; index < entries.length; index += 400) {
    const batch = writeBatch(db);
    for (const [questionId, item] of entries.slice(index, index + 400)) {
      batch.set(doc(db, 'users', uid, 'items', questionId), stripUndefined(item), { merge: true });
    }
    await batch.commit();
  }
}
