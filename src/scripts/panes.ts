// tmux-ish windows: minimize, drag with the pointer, or nudge with arrow keys.
const wide = matchMedia('(min-width: 900px)');
const layout = () => dispatchEvent(new Event('wired:layout'));
let moveQueued = false;
const moved = () => {
  if (moveQueued) return;
  moveQueued = true;
  requestAnimationFrame(() => { moveQueued = false; dispatchEvent(new Event('wired:pane-move')); });
};

interface Offset { x: number; y: number }
const offsets = new WeakMap<HTMLElement, Offset>();

function place(pane: HTMLElement, o: Offset): void {
  offsets.set(pane, o);
  pane.style.transform = o.x || o.y ? `translate(${o.x}px, ${o.y}px)` : '';
  moved();
}

export function resetPane(pane: HTMLElement): void {
  place(pane, { x: 0, y: 0 });
}

export function setMinimized(pane: HTMLElement, min: boolean): void {
  pane.classList.toggle('pane--min', min);
  const btn = pane.querySelector<HTMLButtonElement>('[data-min]');
  if (btn) {
    btn.setAttribute('aria-expanded', String(!min));
    btn.setAttribute('aria-label', (min ? btn.dataset['labelRestore'] : btn.dataset['labelMin']) ?? '');
  }
  pane.dispatchEvent(new Event('wired:toggle'));
  layout();
}

export function initPanes(): void {
  let top = 10;
  document.querySelectorAll<HTMLElement>('[data-pane]').forEach((pane) => {
    const bar = pane.querySelector<HTMLElement>('[data-drag]');
    pane.querySelector('[data-min]')?.addEventListener('click', () => setMinimized(pane, !pane.classList.contains('pane--min')));
    if (!bar) return;

    bar.addEventListener('pointerdown', (e) => {
      if (!wide.matches || e.button !== 0 || (e.target as Element).closest('button')) return;
      e.preventDefault();
      bar.setPointerCapture(e.pointerId);
      pane.classList.add('pane--drag');
      pane.style.zIndex = String(++top);
      const start = offsets.get(pane) ?? { x: 0, y: 0 };
      const sx = e.clientX, sy = e.clientY;
      const move = (ev: PointerEvent) => place(pane, { x: start.x + ev.clientX - sx, y: start.y + ev.clientY - sy });
      const up = () => {
        pane.classList.remove('pane--drag');
        bar.removeEventListener('pointermove', move);
        bar.removeEventListener('pointerup', up);
        bar.removeEventListener('pointercancel', up);
      };
      bar.addEventListener('pointermove', move);
      bar.addEventListener('pointerup', up);
      bar.addEventListener('pointercancel', up);
    });
    bar.addEventListener('dblclick', () => resetPane(pane));
    bar.addEventListener('keydown', (e) => {
      if (!wide.matches) return;
      const step = e.shiftKey ? 64 : 16;
      const o = offsets.get(pane) ?? { x: 0, y: 0 };
      const map: Record<string, Offset> = {
        ArrowLeft: { x: o.x - step, y: o.y }, ArrowRight: { x: o.x + step, y: o.y },
        ArrowUp: { x: o.x, y: o.y - step }, ArrowDown: { x: o.x, y: o.y + step },
      };
      const next = map[e.key];
      if (next) { e.preventDefault(); place(pane, next); }
      else if (e.key === 'Home') { e.preventDefault(); resetPane(pane); }
    });
  });
  // On small screens the decorative windows start collapsed, stacked in the flow.
  if (!wide.matches) document.querySelectorAll<HTMLElement>('[data-pane]:not([data-term])').forEach((p) => setMinimized(p, true));
  // Title bars are keyboard drag handles only where dragging exists.
  const handles = () => document.querySelectorAll<HTMLElement>('[data-drag]').forEach((b) => { b.tabIndex = wide.matches ? 0 : -1; });
  handles();
  // On small screens windows sit in the flow; forget any dragged positions.
  wide.addEventListener('change', () => { handles(); document.querySelectorAll<HTMLElement>('[data-pane]').forEach(resetPane); });
}
