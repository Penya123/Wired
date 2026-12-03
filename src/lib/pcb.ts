// Generates the stack "circuit board": chips around a central CPU (linux) with
// orthogonal + 45° traces that never cross. Two layouts: wide and narrow.
import type { Chip } from './site';

export interface PcbChip extends Chip { x: number; y: number; w: number; h: number }
export interface PcbTrace { id: string; d: string; pads: [number, number][] }
/** A cable jack on the CPU's edge: the page-wide cables plug in here (data-port = id). */
export interface PcbSocket { id: string; x: number; y: number; w: number; h: number }
export interface Pcb { w: number; h: number; cpu: PcbChip; chips: PcbChip[]; traces: PcbTrace[]; sockets: PcbSocket[] }

const C = 10; // chamfer

/** Vertical-first route with a horizontal bus at `yb`, chamfered at 45°. */
function busRoute(x1: number, y1: number, x2: number, y2: number, yb: number): string {
  const dx = x2 - x1;
  if (Math.abs(dx) < 1) return `M${x1} ${y1}V${y2}`;
  const dir = Math.sign(dx);
  const s = Math.sign(y2 - y1);
  if (Math.abs(dx) < 2 * C) return `M${x1} ${y1}V${yb}L${x2} ${yb + s * Math.abs(dx)}V${y2}`;
  return `M${x1} ${y1}V${yb - s * C}L${x1 + dir * C} ${yb}H${x2 - dir * C}L${x2} ${yb + s * C}V${y2}`;
}

/** Horizontal-first route into a vertical lane at `xl`, chamfered at 45°. */
function laneRoute(x1: number, y1: number, xl: number, y2: number): string {
  const dir = Math.sign(xl - x1);
  const s = Math.sign(y2 - y1);
  return `M${x1} ${y1}H${xl - dir * C}L${xl} ${y1 + s * C}V${y2}`;
}

function spread(n: number, from: number, to: number): number[] {
  if (n === 1) return [(from + to) / 2];
  return Array.from({ length: n }, (_, i) => from + (i * (to - from)) / (n - 1));
}

/** Rank by distance (farthest = 0) so far traces take the bus closest to the CPU. */
function ranks(xs: number[], pins: number[]): number[] {
  const order = xs.map((x, i) => ({ i, dist: Math.abs(x - (pins[i] ?? x)) }));
  const left = order.filter(({ i }) => (xs[i] ?? 0) < (pins[i] ?? 0)).sort((a, b) => b.dist - a.dist);
  const right = order.filter(({ i }) => (xs[i] ?? 0) > (pins[i] ?? 0)).sort((a, b) => b.dist - a.dist);
  const r = xs.map(() => 0);
  left.forEach(({ i }, k) => (r[i] = k));
  right.forEach(({ i }, k) => (r[i] = k));
  return r;
}

export function wide(stack: Chip[]): Pcb {
  const W = 1000;
  const cpu: PcbChip = { ...stack.find((c) => c.group === 'core')!, x: 400, y: 220, w: 200, h: 180 };
  const top = stack.filter((c) => c.group === 'lang');
  const bottom = stack.filter((c) => c.group === 'tool');
  const side = stack.filter((c) => c.group === 'next');
  const chips: PcbChip[] = [];
  const traces: PcbTrace[] = [];

  // Rows start at x≈170: the strip on the left is a free lane for the cables into the CPU jacks.
  const topXs = spread(top.length, 175, W - 75);
  const topPins = spread(top.length, cpu.x + 30, cpu.x + cpu.w - 30);
  const topRank = ranks(topXs, topPins);
  top.forEach((c, i) => {
    const cx = topXs[i]!, w = 104, h = 40, y = 30;
    chips.push({ ...c, x: cx - w / 2, y, w, h });
    const x2 = topPins[i]!, yb = cpu.y - 22 - topRank[i]! * 15;
    traces.push({ id: c.id, d: busRoute(cx, y + h, x2, cpu.y, yb), pads: [[cx, y + h + 6]] });
  });

  const botXs = spread(bottom.length, 170, W - 65);
  const botPins = spread(bottom.length, cpu.x + 25, cpu.x + cpu.w - 25);
  const botRank = ranks(botXs, botPins);
  bottom.forEach((c, i) => {
    const cx = botXs[i]!, w = 104, h = 40, y = 550;
    chips.push({ ...c, x: cx - w / 2, y, w, h });
    const x2 = botPins[i]!, yb = cpu.y + cpu.h + 22 + botRank[i]! * 15;
    traces.push({ id: c.id, d: busRoute(cx, y, x2, cpu.y + cpu.h, yb), pads: [[cx, y - 6]] });
  });

  // Roadmap chips all sit on the right, so the CPU's left edge stays free for the cable jacks.
  side.forEach((c, i) => {
    const w = 120, h = 36, y = 228 + i * 44;
    const x = W - 40 - w;
    chips.push({ ...c, x, y, w, h });
    const yy = y + h / 2;
    traces.push({ id: c.id, d: `M${x} ${yy}H${cpu.x + cpu.w}`, pads: [[x - 6, yy]] });
  });

  const jack = (id: string, cy: number): PcbSocket => ({ id, x: cpu.x - 18, y: cy - 13, w: 18, h: 26 });
  const sockets = [jack('cpu-in', cpu.y + 58), jack('cpu-out', cpu.y + cpu.h - 58)];

  return { w: W, h: 620, cpu, chips, traces, sockets };
}

export function narrow(stack: Chip[]): Pcb {
  const W = 400;
  const w = 140, h = 40, gap = 60;
  const top = stack.filter((c) => c.group === 'lang');
  const bottom = stack.filter((c) => c.group === 'tool' || c.group === 'next');
  const topRows = Math.ceil(top.length / 2);
  const cpuY = 20 + topRows * gap + 30;
  const cpu: PcbChip = { ...stack.find((c) => c.group === 'core')!, x: 120, y: cpuY, w: 160, h: 100 };
  const chips: PcbChip[] = [];
  const traces: PcbTrace[] = [];
  const lanesL = [194, 188, 182, 176, 170, 164];
  const lanesR = [206, 212, 218, 224, 230, 236];

  // Upper block: the farthest row takes the innermost lane.
  top.forEach((c, i) => {
    const left = i % 2 === 0, row = Math.floor(i / 2);
    const x = left ? 10 : W - 10 - w, y = 20 + row * gap;
    chips.push({ ...c, x, y, w, h });
    const x1 = left ? x + w : x, yy = y + h / 2;
    const lane = (left ? lanesL : lanesR)[row]!;
    traces.push({ id: c.id, d: laneRoute(x1, yy, lane, cpu.y), pads: [[x1 + (left ? 6 : -6), yy]] });
  });

  const botY = cpu.y + cpu.h + 40;
  const botRows = Math.ceil(bottom.length / 2);
  bottom.forEach((c, i) => {
    const left = i % 2 === 0, row = Math.floor(i / 2);
    const x = left ? 10 : W - 10 - w, y = botY + row * gap;
    chips.push({ ...c, x, y, w, h });
    const x1 = left ? x + w : x, yy = y + h / 2;
    const lane = (left ? lanesL : lanesR)[botRows - 1 - row]!;
    traces.push({ id: c.id, d: laneRoute(x1, yy, lane, cpu.y + cpu.h), pads: [[x1 + (left ? 6 : -6), yy]] });
  });

  return { w: W, h: botY + botRows * gap, cpu, chips, traces, sockets: [] };
}
