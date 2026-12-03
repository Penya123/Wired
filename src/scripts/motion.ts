// Motion preference: the OS setting wins; the tmux-bar toggle can turn motion off too.
const KEY = 'wired:motion';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const listeners = new Set<() => void>();

function stored(): string | null {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

let userOff = stored() === 'off';

export function motionAllowed(): boolean {
  return !reduced.matches && !userOff;
}

export function onMotionChange(fn: () => void): void {
  listeners.add(fn);
}

function apply(): void {
  document.documentElement.classList.toggle('motion-off', !motionAllowed());
  listeners.forEach((fn) => fn());
}

export function initMotionToggle(): void {
  reduced.addEventListener('change', apply);
  const btn = document.querySelector<HTMLButtonElement>('[data-motion]');
  const paint = () => {
    if (!btn) return;
    const on = motionAllowed();
    btn.setAttribute('aria-pressed', String(on));
    btn.disabled = reduced.matches; // the OS setting wins; nothing to toggle
    btn.textContent = (on ? btn.dataset['on'] : btn.dataset['off']) ?? '';
  };
  btn?.addEventListener('click', () => {
    userOff = !userOff;
    try { localStorage.setItem(KEY, userOff ? 'off' : 'on'); } catch { /* storage blocked */ }
    apply();
    paint();
  });
  onMotionChange(paint);
  apply();
  paint();
}
