// Language preference. Shared links are respected: we only redirect when someone
// lands on the bare English root with no referrer and previously chose Spanish.
import { data, LANG_KEY, read, store } from './data';

export function initLang(): void {
  const { locale, homes } = data();
  const pref = read(LANG_KEY);
  if (pref === 'es' && locale === 'en' && location.pathname === homes.en && !document.referrer && !location.hash) {
    location.replace(homes.es);
    return;
  }
  document.querySelectorAll<HTMLAnchorElement>('[data-lang-link], .lang-fallback').forEach((a) => {
    a.addEventListener('click', () => store(LANG_KEY, a.hreflang || (locale === 'en' ? 'es' : 'en')));
  });
}
