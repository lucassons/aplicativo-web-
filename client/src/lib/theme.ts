import type { Accent, Theme } from '../../../shared/options';

const KEY = 'nexus.appearance';

/** Aplica tema/destaque no <html> e guarda localmente para a próxima abertura (evita "piscar"). */
export function applyAppearance(theme: Theme, accent: Accent) {
  const resolved =
    theme === 'system' ? (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : theme;
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.dataset.accent = accent;
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute('content', resolved === 'light' ? '#f3f5fb' : '#04060c');
  try {
    localStorage.setItem(KEY, JSON.stringify({ theme, accent }));
  } catch {
    /* armazenamento indisponível (modo privado) */
  }
}
