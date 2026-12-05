import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

type ThemeChoice = 'light' | 'dark' | 'system';

interface ThemeValue {
  choice: ThemeChoice;
  dark: boolean;
  setChoice: (choice: ThemeChoice) => void;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeValue | null>(null);
const KEY = 'iph.theme';

function systemDark() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [choice, setChoiceState] = useState<ThemeChoice>(() => {
    const stored = localStorage.getItem(KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
    return 'system';
  });
  const [system, setSystem] = useState(systemDark);
  const dark = choice === 'dark' || (choice === 'system' && system);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setSystem(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute('content', dark ? '#141311' : '#f4f0e8');
  }, [dark]);

  const value = useMemo<ThemeValue>(
    () => ({
      choice,
      dark,
      setChoice: (next) => {
        localStorage.setItem(KEY, next);
        setChoiceState(next);
      },
      toggle: () => {
        const next = dark ? 'light' : 'dark';
        localStorage.setItem(KEY, next);
        setChoiceState(next);
      },
    }),
    [choice, dark],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme must be used within ThemeProvider');
  return value;
}
