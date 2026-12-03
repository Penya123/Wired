import { en, type Dict } from './en';
import { es } from './es';

export const locales = ['en', 'es'] as const;
export type Locale = (typeof locales)[number];

const dicts: Record<Locale, Dict> = { en, es };

export function t(locale: Locale): Dict {
  return dicts[locale];
}

export function otherLocale(locale: Locale): Locale {
  return locale === 'en' ? 'es' : 'en';
}

/** Path of the home page for a locale. `/` is English, `/es/` is Spanish. */
export function homePath(locale: Locale): string {
  return locale === 'en' ? '/' : '/es/';
}
