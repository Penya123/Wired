import type { Dict } from '../i18n/en';

export interface WiredData {
  locale: 'en' | 'es';
  d: Dict;
  homes: { en: string; es: string };
}

let cached: WiredData | null = null;

/** Strings rendered by the server into the #wired-data JSON block. */
export function data(): WiredData {
  if (!cached) cached = JSON.parse(document.getElementById('wired-data')?.textContent ?? '{}') as WiredData;
  return cached;
}

export const LANG_KEY = 'wired:lang';

export function store(key: string, value: string): void {
  try { localStorage.setItem(key, value); } catch { /* storage blocked: preference just isn't remembered */ }
}

export function read(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

export function uptime(sinceIso: string, now = Date.now()): string {
  let s = Math.max(0, Math.floor((now - Date.parse(sinceIso)) / 1000));
  const d = Math.floor(s / 86400); s -= d * 86400;
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60); s -= m * 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d}d ${p(h)}h ${p(m)}m ${p(s)}s`;
}
