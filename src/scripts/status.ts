// Homelab status: live uptime since the build and a real round trip to this server.
import { uptime } from './data';

export function initStatus(): void {
  const up = document.querySelector<HTMLElement>('[data-uptime]');
  if (up) {
    const since = up.dataset['uptime']!;
    const paint = () => { up.textContent = uptime(since); };
    paint();
    setInterval(paint, 1000);
  }

  const ping = document.querySelector<HTMLElement>('[data-ping]');
  if (!ping) return;
  const measure = async () => {
    ping.textContent = ping.dataset['pinging'] ?? '…';
    const samples: number[] = [];
    try {
      for (let i = 0; i < 3; i++) {
        const t0 = performance.now();
        await fetch(location.pathname, { method: 'HEAD', cache: 'no-store' });
        samples.push(performance.now() - t0);
      }
      samples.sort((a, b) => a - b);
      ping.textContent = `${Math.round(samples[1] ?? samples[0] ?? 0)} ms`;
    } catch {
      ping.textContent = ping.dataset['noping'] ?? '—';
    }
  };
  // Measure once the section is reached, so the number is fresh when read.
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); void measure(); }
  });
  io.observe(ping);
}
