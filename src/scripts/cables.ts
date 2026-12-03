// Page-wide cables. Each connection joins two [data-port] elements with a
// bundle of hanging strands (quadratic curves with sag). Cables tighten when
// you hover what they plug into, follow dragged windows, carry a signal pulse
// that tracks your scroll position, and drop into place on first load.
import { motionAllowed, onMotionChange } from './motion';

type Side = 't' | 'b' | 'l' | 'r' | 'c' | 'bl';
type Media = 'wide' | 'narrow' | 'all';
type Palette = 'pole' | 'mixed' | 'trunk';

interface Conn {
  a: string; as: Side;
  b: string; bs: Side;
  n: number;          // strands
  sag?: number;       // multiplier
  spread?: number;    // px between strand endpoints
  media?: Media;
  palette?: Palette;
  pulse?: boolean;
  /** Leave/enter along the ports' sides (cubic), like a cord pushed into a jack. */
  plug?: boolean;
}

const C = (a: string, as: Side, b: string, bs: Side, n: number, o: Partial<Conn> = {}): Conn => ({ a, as, b, bs, n, ...o });

const CONNS: Conn[] = [
  // hero: the sky full of lines
  C('edge-1', 'c', 'arm-a1', 'c', 2, { sag: 0.7, palette: 'pole', spread: 0 }),
  C('edge-2', 'c', 'arm-a2', 'c', 3, { sag: 0.6, palette: 'pole', spread: 0 }),
  C('edge-3', 'c', 'arm-b1', 'c', 3, { sag: 0.7, palette: 'pole', spread: 0 }),
  C('edge-2', 'c', 'arm-a3', 'c', 2, { sag: 0.9, palette: 'pole', spread: 0, media: 'wide' }),
  C('arm-a4', 'c', 'edge-4', 'c', 3, { sag: 0.8, palette: 'pole', spread: 0 }),
  C('arm-b2', 'c', 'term', 't', 3, { sag: 0.5, palette: 'pole', spread: 120, pulse: true, media: 'wide' }),
  C('arm-b4', 'c', 'term', 'r', 2, { sag: 0.45, palette: 'pole', spread: 30, media: 'wide' }),
  C('xfmr', 'c', 'term', 'r', 2, { sag: 0.6, palette: 'pole', spread: 30, media: 'wide' }),

  // wide: right trunk joins every tmux pane
  C('jbox', 'c', 'pane-whoami', 't', 4, { sag: 0.6, palette: 'mixed', spread: 40, media: 'wide', pulse: true }),
  C('pole-base', 'c', 'pane-whoami', 't', 2, { sag: 0.4, palette: 'pole', spread: 20, media: 'wide' }),
  C('pane-whoami', 'b', 'pane-career', 't', 4, { sag: 0.5, palette: 'trunk', spread: 50, media: 'wide', pulse: true }),
  C('pane-career', 'b', 'pane-projects', 't', 4, { sag: 0.5, palette: 'trunk', spread: 50, media: 'wide', pulse: true }),
  C('pane-projects', 'b', 'pane-stack', 't', 4, { sag: 0.5, palette: 'trunk', spread: 50, media: 'wide', pulse: true }),
  C('pane-stack', 'b', 'pane-homelab', 't', 4, { sag: 0.5, palette: 'trunk', spread: 50, media: 'wide', pulse: true }),

  // wide: left line runs through the content, pole to pole
  C('pane-career', 'b', 'career-4', 't', 3, { sag: 0.5, palette: 'mixed', spread: 6, media: 'wide' }),
  C('career-4', 't', 'career-3', 't', 3, { sag: 0.9, palette: 'mixed', spread: 6, media: 'wide' }),
  C('career-3', 't', 'career-2', 't', 3, { sag: 0.9, palette: 'mixed', spread: 6, media: 'wide' }),
  C('career-2', 't', 'career-1', 't', 3, { sag: 0.9, palette: 'mixed', spread: 6, media: 'wide' }),
  C('career-1', 't', 'career-0', 't', 3, { sag: 0.9, palette: 'mixed', spread: 6, media: 'wide' }),
  C('career-0', 'b', 'proj-portscanner', 'l', 2, { sag: 0.3, palette: 'mixed', spread: 8, media: 'wide', pulse: true }),
  C('proj-portscanner', 'l', 'proj-guesstheport', 'l', 2, { sag: 0.25, palette: 'mixed', spread: 8, media: 'wide' }),
  C('proj-guesstheport', 'l', 'proj-sigmabank', 'l', 2, { sag: 0.25, palette: 'mixed', spread: 8, media: 'wide' }),
  C('proj-sigmabank', 'l', 'proj-homelab', 'l', 2, { sag: 0.25, palette: 'mixed', spread: 8, media: 'wide' }),
  // the projects line plugs straight into the CPU and leaves again toward the homelab
  C('proj-homelab', 'bl', 'cpu-in', 'l', 4, { plug: true, palette: 'mixed', spread: 6, media: 'wide', pulse: true }),
  C('cpu-out', 'l', 'route-0', 't', 4, { plug: true, palette: 'mixed', spread: 6, media: 'wide', pulse: true }),
  C('route-0', 'r', 'route-1', 'l', 2, { sag: 0.8, palette: 'mixed', spread: 4 }),
  C('route-1', 'r', 'route-2', 'l', 2, { sag: 0.8, palette: 'mixed', spread: 4 }),
  C('route-2', 'r', 'route-3', 'l', 2, { sag: 0.8, palette: 'mixed', spread: 4 }),
  C('route-3', 'r', 'route-4', 'l', 2, { sag: 0.8, palette: 'mixed', spread: 4 }),
  C('route-4', 'r', 'route-5', 'l', 2, { sag: 0.8, palette: 'mixed', spread: 4 }),
  C('route-5', 'b', 'status', 'l', 2, { sag: 0.5, palette: 'mixed', spread: 6, media: 'wide' }),
  C('status', 'l', 'contact-github', 'l', 3, { sag: 0.4, palette: 'mixed', spread: 8, media: 'wide', pulse: true }),
  C('contact-github', 'l', 'contact-linkedin', 'l', 2, { sag: 0.3, palette: 'mixed', spread: 6 }),
  C('contact-linkedin', 'l', 'contact-email', 'l', 2, { sag: 0.3, palette: 'mixed', spread: 6 }),

  // narrow: one riser down the left margin, branching into each section
  C('follow', 'bl', 'riser-whoami', 'c', 3, { sag: 0.3, palette: 'mixed', spread: 0, media: 'narrow', pulse: true }),
  C('riser-whoami', 'c', 'riser-career', 'c', 4, { sag: 0.15, palette: 'trunk', spread: 0, media: 'narrow', pulse: true }),
  C('riser-career', 'c', 'riser-projects', 'c', 4, { sag: 0.15, palette: 'trunk', spread: 0, media: 'narrow', pulse: true }),
  C('riser-projects', 'c', 'riser-stack', 'c', 4, { sag: 0.15, palette: 'trunk', spread: 0, media: 'narrow', pulse: true }),
  C('riser-stack', 'c', 'riser-homelab', 'c', 4, { sag: 0.15, palette: 'trunk', spread: 0, media: 'narrow', pulse: true }),
  C('riser-homelab', 'c', 'riser-contact', 'c', 4, { sag: 0.15, palette: 'trunk', spread: 0, media: 'narrow', pulse: true }),
  C('riser-whoami', 'c', 'pane-whoami', 'l', 2, { sag: 0.2, palette: 'mixed', spread: 10, media: 'narrow' }),
  C('riser-career', 'c', 'pane-career', 'l', 2, { sag: 0.2, palette: 'mixed', spread: 10, media: 'narrow' }),
  C('riser-projects', 'c', 'pane-projects', 'l', 2, { sag: 0.2, palette: 'mixed', spread: 10, media: 'narrow' }),
  C('riser-stack', 'c', 'pane-stack', 'l', 2, { sag: 0.2, palette: 'mixed', spread: 10, media: 'narrow' }),
  C('riser-homelab', 'c', 'pane-homelab', 'l', 2, { sag: 0.2, palette: 'mixed', spread: 10, media: 'narrow' }),
  C('riser-contact', 'c', 'contact-github', 'l', 2, { sag: 0.2, palette: 'mixed', spread: 6, media: 'narrow' }),
];

const PALETTES: Record<Palette, string[]> = {
  pole: ['#000', '#000', '#000', '#05082a', '#000'],
  mixed: ['#000', '#d2402b', '#000', '#e07a1f', '#8a8f9c', '#d9c23a', '#000', '#a9b8ff'],
  trunk: ['#000', '#8a8f9c', '#000', '#d2402b', '#000', '#e07a1f'],
};
const DARK = new Set(['#000', '#05082a']);
const NS = 'http://www.w3.org/2000/svg';
const NORMALS: Record<Side, [number, number]> = { t: [0, -1], b: [0, 1], l: [-1, 0], r: [1, 0], c: [0, 1], bl: [0, 1] };

interface Strand {
  conn: number;
  color: string;
  width: number;
  sagJ: number;   // jitter on sag
  bulge: number;  // sideways bow, px
  oa: number;     // offset along side at a
  ob: number;
  path: SVGPathElement;
  rim: SVGPathElement | null;
}
interface ConnState {
  tension: number; target: number;
  pulse: SVGPathElement | null;
  ay: number; by: number;
  active: boolean;
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export function initCables(): void {
  const wrap = document.querySelector<HTMLElement>('[data-wired]');
  const svg = document.querySelector<SVGSVGElement>('[data-wires]');
  if (!wrap || !svg) return;

  const narrowMq = matchMedia('(max-width: 899px)');
  const strands: Strand[] = [];
  const states: ConnState[] = [];
  const rimLayer = document.createElementNS(NS, 'g');
  const wireLayer = document.createElementNS(NS, 'g');
  const pulseLayer = document.createElementNS(NS, 'g');
  svg.append(rimLayer, wireLayer, pulseLayer);

  CONNS.forEach((c, ci) => {
    const r = rng(ci * 7919 + 17);
    const pal = PALETTES[c.palette ?? 'mixed'];
    states.push({ tension: 1, target: 1, pulse: null, ay: 0, by: 0, active: false });
    for (let k = 0; k < c.n; k++) {
      const color = pal[Math.floor(r() * pal.length)] ?? '#000';
      const width = 1.1 + r() * 1.9;
      const spread = c.spread ?? 12;
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('class', 'wire');
      path.setAttribute('stroke', color);
      path.setAttribute('stroke-width', width.toFixed(2));
      wireLayer.append(path);
      let rim: SVGPathElement | null = null;
      if (DARK.has(color)) {
        rim = document.createElementNS(NS, 'path');
        rim.setAttribute('class', 'wire wire--rim');
        rim.setAttribute('stroke-width', (width + 1.6).toFixed(2));
        rimLayer.append(rim);
      }
      strands.push({
        conn: ci, color, width, path, rim,
        sagJ: 0.7 + r() * 0.6,
        bulge: (r() - 0.5) * 28,
        oa: (r() - 0.5) * spread,
        ob: (r() - 0.5) * spread,
      });
    }
    if (c.pulse) {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('class', 'wire-pulse');
      p.setAttribute('pathLength', '1');
      p.setAttribute('stroke-dasharray', '0.05 2');
      pulseLayer.append(p);
      states[ci]!.pulse = p;
    }
  });

  let ports = new Map<string, Element>();
  const collectPorts = () => {
    ports = new Map();
    document.querySelectorAll('[data-port]').forEach((el) => ports.set(el.getAttribute('data-port')!, el));
  };
  collectPorts();

  // ── geometry ──
  let origin = { x: 0, y: 0 };
  const anchor = (el: Element, side: Side, off: number) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0 && el.getClientRects().length === 0) return null;
    const x = r.left - origin.x, y = r.top - origin.y;
    switch (side) {
      case 't': return { x: x + r.width / 2 + off, y };
      case 'b': return { x: x + r.width / 2 + off, y: y + r.height };
      case 'l': return { x, y: y + Math.min(r.height / 2, 24) + off };
      case 'r': return { x: x + r.width, y: y + Math.min(r.height / 2, 24) + off };
      case 'bl': return { x: x + off, y: y + r.height };
      default: return { x: x + r.width / 2, y: y + r.height / 2 };
    }
  };

  let drop = motionAllowed() ? 0 : 1;
  let dropStart = 0;
  const geo = new Map<number, { a: { x: number; y: number }; b: { x: number; y: number } }[]>();

  const measure = () => {
    const wr = wrap.getBoundingClientRect();
    origin = { x: wr.left, y: wr.top };
    svg.setAttribute('viewBox', `0 0 ${wr.width} ${wr.height}`);
    const narrow = narrowMq.matches;
    geo.clear();
    CONNS.forEach((c, ci) => {
      const st = states[ci]!;
      const media = c.media ?? 'all';
      const ea = ports.get(c.a), eb = ports.get(c.b);
      st.active = !!ea && !!eb && (media === 'all' || (media === 'narrow') === narrow);
      if (!st.active) return;
      const list: { a: { x: number; y: number }; b: { x: number; y: number } }[] = [];
      for (const s of strands) {
        if (s.conn !== ci) continue;
        const a = anchor(ea!, c.as, s.oa), b = anchor(eb!, c.bs, s.ob);
        if (!a || !b) { st.active = false; break; }
        list.push({ a, b });
      }
      if (st.active) {
        geo.set(ci, list);
        st.ay = list[0]!.a.y;
        st.by = list[0]!.b.y;
      }
    });
  };

  const springDrop = (t: number) => 1 - Math.cos(t * 9) * Math.exp(-t * 4.2) * 0.96;

  const render = () => {
    let i = 0;
    const seen = new Map<number, number>();
    for (const s of strands) {
      const st = states[s.conn]!;
      const c = CONNS[s.conn]!;
      if (!st.active) {
        s.path.setAttribute('d', '');
        s.rim?.setAttribute('d', '');
        continue;
      }
      const k = seen.get(s.conn) ?? 0;
      seen.set(s.conn, k + 1);
      const g = geo.get(s.conn)![k]!;
      const dx = g.b.x - g.a.x, dy = g.b.y - g.a.y;
      const len = Math.hypot(dx, dy) || 1;
      const base = Math.min(Math.max(len * 0.12, 8), 130);
      const sag = base * (c.sag ?? 1) * s.sagJ * st.tension * drop;
      // perpendicular bow (lets vertical runs tangle instead of lying on top of each other)
      const px = -dy / len, py = dx / len;
      const bow = s.bulge * Math.min(1, len / 300) * st.tension;
      const qx = (g.a.x + g.b.x) / 2 + px * bow;
      const qy = (g.a.y + g.b.y) / 2 + sag * 2 + py * bow;
      const f = (n: number) => n.toFixed(1);
      let d = `M${f(g.a.x)} ${f(g.a.y)}Q${f(qx)} ${f(qy)} ${f(g.b.x)} ${f(g.b.y)}`;
      if (c.plug) {
        // Cubic that leaves and enters along each port's side, like a cord seated in a jack.
        const reach = Math.min(len * 0.45, 420) * (0.6 + 0.4 * st.tension) * drop * (0.9 + s.sagJ * 0.15);
        const na = NORMALS[c.as], nb = NORMALS[c.bs];
        const c1x = Math.max(4, g.a.x + na[0] * reach + px * bow), c1y = g.a.y + na[1] * reach + py * bow;
        const c2x = Math.max(4, g.b.x + nb[0] * reach - px * bow), c2y = g.b.y + nb[1] * reach - py * bow;
        d = `M${f(g.a.x)} ${f(g.a.y)}C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(g.b.x)} ${f(g.b.y)}`;
      }
      s.path.setAttribute('d', d);
      s.rim?.setAttribute('d', d);
      if (k === 0 && st.pulse) st.pulse.setAttribute('d', d);
      i++;
    }
    return i;
  };

  const updatePulses = () => {
    const on = motionAllowed();
    const wr = wrap.getBoundingClientRect();
    const center = -wr.top + innerHeight * 0.55;
    states.forEach((st) => {
      if (!st.pulse) return;
      if (!on || !st.active) { st.pulse.classList.remove('wire-pulse--on'); return; }
      const lo = Math.min(st.ay, st.by), hi = Math.max(st.ay, st.by);
      const pad = 200;
      let p = (center - lo + pad) / (hi - lo + pad * 2);
      if (st.ay > st.by) p = 1 - p;
      const visible = p > 0.02 && p < 0.98;
      st.pulse.classList.toggle('wire-pulse--on', visible);
      st.pulse.setAttribute('stroke-dashoffset', String(-(p - 0.025)));
    });
  };

  // ── animation loop: runs only while something is moving ──
  let raf = 0;
  const tick = (now: number) => {
    raf = 0;
    let moving = false;
    if (drop < 1) {
      if (!dropStart) dropStart = now;
      const t = (now - dropStart) / 1000;
      drop = t >= 1.6 ? 1 : springDrop(t);
      moving = drop < 1;
    }
    for (const st of states) {
      if (Math.abs(st.tension - st.target) > 0.005) {
        st.tension += (st.target - st.tension) * 0.18;
        moving = true;
      } else st.tension = st.target;
    }
    render();
    updatePulses();
    if (moving) schedule();
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(tick); };

  const relayout = () => { collectPorts(); measure(); schedule(); };

  // ── interactions ──
  const hoverTarget = (el: Element) => el.closest('li, [data-pane], .pcb, .status') ?? el;
  const bound = new WeakSet<Element>();
  const bindHover = () => {
    ports.forEach((el, name) => {
      const t = hoverTarget(el);
      if (bound.has(t)) return;
      bound.add(t);
      const set = (hot: boolean) => {
        const names = new Set([name]);
        t.querySelectorAll('[data-port]').forEach((x) => names.add(x.getAttribute('data-port')!));
        CONNS.forEach((c, ci) => {
          if (!names.has(c.a) && !names.has(c.b)) return;
          states[ci]!.target = hot ? 0.3 : 1;
          strands.forEach((s) => {
            if (s.conn !== ci) return;
            s.path.classList.toggle('wire--hot', hot);
            s.rim?.classList.toggle('wire--hot', hot);
          });
        });
        schedule();
      };
      t.addEventListener('pointerenter', () => set(true));
      t.addEventListener('pointerleave', () => set(false));
      t.addEventListener('focusin', () => set(true));
      t.addEventListener('focusout', () => set(false));
    });
  };
  bindHover();

  measure();
  schedule();
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame((n) => { raf = 0; updatePulses(); void n; }); }, { passive: true });
  new ResizeObserver(() => relayout()).observe(wrap);
  narrowMq.addEventListener('change', relayout);
  document.fonts?.ready.then(relayout);
  addEventListener('wired:layout', relayout);
  addEventListener('wired:pane-move', () => { measure(); render(); updatePulses(); });
  onMotionChange(() => { if (!motionAllowed()) drop = 1; schedule(); });
}
