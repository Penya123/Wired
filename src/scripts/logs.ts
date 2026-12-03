// Decorative live logs in the small panes. They only run while visible,
// not minimized, and while motion is allowed; otherwise they hold still.
import { data } from './data';
import { motionAllowed, onMotionChange } from './motion';

type Gen = () => string;
const last = new WeakMap<readonly unknown[], unknown>();
/** Random item, never the same one twice in a row. */
const pick = <T,>(a: readonly T[]): T => {
  let v: T;
  do v = a[Math.floor(Math.random() * a.length)]!; while (a.length > 1 && v === last.get(a));
  last.set(a, v);
  return v;
};
const pad = (n: number) => String(n).padStart(2, '0');
const clock = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };

function generators(): Record<string, Gen> {
  const { d, locale } = data();
  const month = new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'es-MX', { month: 'short' }).format(new Date()).replace('.', '');
  const day = pad(new Date().getDate());

  let hist = 1984;
  const history = [
    'htop', 'ssh homelab', 'vim ~/.config/fish/config.fish', "git commit -m 'fix: actually fix it'",
    'go run .', 'sudo apt update && sudo apt upgrade', 'docker ps -a', 'man tmux', 'curl -I localhost',
    'journalctl -xe', 'bun install', 'tldr tar', 'ls -la', 'cd ~/projects/PortScanner-Go',
    './portScanner scanme.nmap.org', 'systemctl status caddy', 'tmux attach -t wired', 'ping -c 3 1.1.1.1',
    'git push origin main', 'df -h', 'free -h', 'neofetch',
  ];

  let ci = 0;
  const career = d.logs.career.lines;

  const builds = [
    'go build -o portScanner .', 'ok  \tportscanner\t0.41s', 'go vet ./...', 'go test ./... -race',
    'ok  \tguesstheport\t0.12s', '[INFO] Building sigma-bank 0.0.1-SNAPSHOT', '[INFO] Tests run: 24, Failures: 0',
    '[INFO] BUILD SUCCESS', 'docker compose up -d postgres', 'guesstheport: 22 → ssh ✓', 'guesstheport: 5432 → postgresql ✓',
    'portscanner: 80/tcp open', 'portscanner: 443/tcp open', 'portscanner: 8080/tcp closed', 'bunx --bun astro build',
  ];

  let ts = 4021.5;
  const dmesg = [
    'eth0: link is up, 1000 Mbps full duplex', 'go: module loaded', 'java: jvm warmed up (eventually)',
    'usb 1-2: new device: ethernet cable (tangled)', 'caddy: tls certificate renewed', 'bash: tab completion engaged',
    'kubernetes: firmware not found, retrying later', 'terraform: plan pending', 'c: segmentation fault avoided',
    'python: indentation verified', 'postgresql: accepting connections', 'astro: static output ready',
  ];

  const uris = ['/', '/es/', '/favicon.svg', '/fonts/departure-mono.woff2', '/fonts/iosevka-400.woff2', '/_astro/index.css'];
  let first = true;

  return {
    whoami: () => `${String(hist++).padStart(5, ' ')}  ${pick(history)}`,
    career: () => `${month} ${day} ${clock()} homelab ${career[ci++ % career.length]}`,
    projects: () => pick(builds),
    stack: () => `[${(ts += Math.random() * 12).toFixed(6).padStart(12, ' ')}] ${pick(dmesg)}`,
    homelab: () => {
      const uri = first ? location.pathname : pick(uris);
      first = false;
      return `${clock()} info http.log.access GET ${uri} 200 ${(Math.random() * 3 + 0.4).toFixed(1)}ms`;
    },
  };
}

export function initLogs(): void {
  const gens = generators();
  const panes = [...document.querySelectorAll<HTMLElement>('[data-log]')];
  const MAX = 14;

  panes.forEach((el) => {
    const gen = gens[el.dataset['log'] ?? ''];
    if (!gen) return;
    const pane = el.closest<HTMLElement>('[data-pane]');
    const push = () => {
      el.querySelector('.now')?.classList.remove('now');
      const line = document.createElement('span');
      line.className = 'now';
      line.textContent = gen() + '\n';
      el.append(line);
      while (el.childNodes.length > MAX) el.firstChild?.remove();
    };
    for (let i = 0; i < 8; i++) push();

    let visible = false;
    let timer = 0;
    const loop = () => {
      clearTimeout(timer);
      if (!visible || !motionAllowed() || pane?.classList.contains('pane--min')) return;
      timer = window.setTimeout(() => { push(); loop(); }, 900 + Math.random() * 2200);
    };
    new IntersectionObserver((es) => { visible = es.some((e) => e.isIntersecting); loop(); }).observe(el);
    onMotionChange(loop);
    pane?.addEventListener('wired:toggle', loop);
  });
}
