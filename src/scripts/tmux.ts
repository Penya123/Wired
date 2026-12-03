// The status bar: marks the window (section) you're in, keeps a clock and
// listens for a tmux-style prefix: Ctrl+B then 0–5 jumps, Ctrl+B then : or t opens the terminal.
import { motionAllowed } from './motion';

export function initTmux(): void {
  const wins = [...document.querySelectorAll<HTMLAnchorElement>('[data-win]')];
  const sections = [...document.querySelectorAll<HTMLElement>('[data-section]')];
  const mark = (i: number) => wins.forEach((w, k) => {
    w.classList.toggle('tmux__win--on', k === i);
    if (k === i) w.setAttribute('aria-current', 'location'); else w.removeAttribute('aria-current');
  });
  const seen = new Map<Element, number>();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => seen.set(e.target, e.intersectionRatio));
    let best = -1, ratio = 0;
    sections.forEach((s, i) => { const r = seen.get(s) ?? 0; if (r > ratio) { ratio = r; best = i; } });
    mark(best);
  }, { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1], rootMargin: '-30% 0px -30% 0px' });
  sections.forEach((s) => io.observe(s));

  const clock = document.querySelector<HTMLElement>('[data-clock]');
  if (clock) {
    const tick = () => {
      const d = new Date();
      clock.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    };
    tick();
    setInterval(tick, 15000);
  }

  let prefix = 0;
  addEventListener('keydown', (e) => {
    if (e.ctrlKey && (e.key === 'b' || e.key === 'B')) {
      e.preventDefault();
      prefix = window.setTimeout(() => { prefix = 0; }, 1500);
      document.documentElement.classList.add('tmux-prefix');
      window.setTimeout(() => document.documentElement.classList.remove('tmux-prefix'), 1500);
      return;
    }
    if (!prefix) return;
    clearTimeout(prefix);
    prefix = 0;
    document.documentElement.classList.remove('tmux-prefix');
    const n = Number(e.key);
    if (Number.isInteger(n) && sections[n]) {
      e.preventDefault();
      sections[n].scrollIntoView({ behavior: motionAllowed() ? 'smooth' : 'auto' });
      const h = sections[n].querySelector<HTMLElement>('h2');
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    } else if (e.key === ':' || e.key === 't') {
      e.preventDefault();
      dispatchEvent(new Event('wired:focus-terminal'));
    }
  });
}
