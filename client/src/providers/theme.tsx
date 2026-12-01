import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_PREFERENCES, type Preferences } from '@nexus/shared';

const STORAGE_KEY = 'nexus.preferences';

function readLocal(): Preferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) } : DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

interface ThemeApi {
  preferences: Preferences;
  resolvedTheme: 'dark' | 'light';
  setPreferences: (p: Preferences) => void;
}

const ThemeContext = createContext<ThemeApi | null>(null);

/**
 * Aplica tema/cor de destaque no <html>. As preferências ficam salvas no
 * servidor (Configurações) e espelhadas no localStorage para carregar rápido.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preferences, setPrefsState] = useState<Preferences>(readLocal);
  const [systemLight, setSystemLight] = useState(() => window.matchMedia('(prefers-color-scheme: light)').matches);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = () => setSystemLight(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme: 'dark' | 'light' =
    preferences.theme === 'system' ? (systemLight ? 'light' : 'dark') : preferences.theme;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    root.dataset.accent = preferences.accent;
    root.dataset.reduceMotion = String(preferences.reduceMotion);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolvedTheme === 'light' ? '#f4f6fb' : '#05070d');
  }, [resolvedTheme, preferences.accent, preferences.reduceMotion]);

  const api = useMemo<ThemeApi>(
    () => ({
      preferences,
      resolvedTheme,
      setPreferences: (p) => {
        setPrefsState(p);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
        } catch {
          /* armazenamento indisponível: segue apenas em memória */
        }
      },
    }),
    [preferences, resolvedTheme],
  );

  return <ThemeContext.Provider value={api}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeApi {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme precisa estar dentro de <ThemeProvider>');
  return ctx;
}
