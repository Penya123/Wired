// The main terminal. Not the navigation — a toy that also knows the way around.
import { data, LANG_KEY, store, uptime } from './data';
import { motionAllowed } from './motion';
import { resetPane, setMinimized } from './panes';

const SECTIONS = ['whoami', 'career', 'projects', 'stack', 'homelab', 'contact'] as const;
const COMMANDS = ['help', 'whoami', 'cat about.txt', 'ls projects', 'neofetch', 'clear', 'lang es', 'lang en', ...SECTIONS.map((s) => `cd ${s}`)];

const POLE = [
  '─┬─┬──╥──┬─┬─',
  '─┴─┴──╫──┴─┴─',
  ' ╲ ╲  ║  ╱ ╱ ',
  '  ╲ ╲ ║ ╱ ╱  ',
  '     ─╫─┐    ',
  '      ║ ▣    ',
  '      ║      ',
  '      ║      ',
  '    ══╩══    ',
];

export function initTerminal(): void {
  const root = document.querySelector<HTMLElement>('[data-term]');
  const out = root?.querySelector<HTMLElement>('[data-term-out]');
  const form = root?.querySelector<HTMLFormElement>('[data-term-form]');
  const input = root?.querySelector<HTMLInputElement>('[data-term-input]');
  const cursor = root?.querySelector<HTMLElement>('[data-term-cursor]');
  const screen = root?.querySelector<HTMLElement>('[data-term-screen]');
  if (!root || !out || !form || !input || !cursor || !screen) return;

  const { d, locale, homes } = data();
  const T = d.terminal;
  const history: string[] = [];
  let hIdx = 0;
  let busy = false;

  const print = (lines: string | string[], cls = '') => {
    for (const l of Array.isArray(lines) ? lines : [lines]) {
      const p = document.createElement('p');
      p.className = `term__ln ${cls}`.trim();
      p.textContent = l;
      out.append(p);
    }
    screen.scrollTop = screen.scrollHeight;
  };

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: motionAllowed() ? 'smooth' : 'auto', block: 'start' });
    const h = el.querySelector<HTMLElement>('h2, h1');
    // Move focus with the view for keyboard and screen reader users.
    window.setTimeout(() => { if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }, motionAllowed() ? 700 : 0);
  };

  const neofetch = () => {
    const since = document.querySelector<HTMLElement>('[data-uptime]')?.dataset['uptime'] ?? new Date().toISOString();
    const n = T.neofetch;
    const info = [
      'jorge@homelab',
      '─────────────',
      `os      ${n.os}`,
      `host    ${n.host}`,
      `${n.uptime.padEnd(8)}${uptime(since)}`,
      `shell   ${n.shell}`,
      `${n.focusLabel.padEnd(8)}${n.focus}`,
      `${n.locale.padEnd(8)}${locale}`,
      '',
    ];
    print(POLE.map((row, i) => `${row}   ${info[i] ?? ''}`), 'term__ln--pre');
  };

  const switchLang = async (to: string) => {
    if (to !== 'en' && to !== 'es') return print(T.langUsage);
    if (to === locale) return print(`${T.langSame} ${to}`);
    store(LANG_KEY, to);
    busy = true;
    const line = document.createElement('p');
    line.className = 'term__ln';
    out.append(line);
    const steps = motionAllowed() ? 14 : 1;
    for (let i = 1; i <= steps; i++) {
      const filled = Math.round((i / steps) * 14);
      line.textContent = `${T.langLoading} ${to} [${'#'.repeat(filled)}${'.'.repeat(14 - filled)}]`;
      await new Promise((r) => setTimeout(r, 45));
    }
    location.assign(homes[to] + location.hash);
  };

  const run = (raw: string) => {
    const cmd = raw.trim().replace(/\s+/g, ' ');
    if (!cmd) return;
    const [name = '', ...args] = cmd.split(' ');
    const arg = args.join(' ');
    switch (name) {
      case 'help': return print(T.help, 'term__ln--pre');
      case 'whoami': return print(T.whoami);
      case 'clear': out.replaceChildren(); return;
      case 'neofetch': return neofetch();
      case 'pwd': return print('/home/jorge');
      case 'date': return print(new Date().toString());
      case 'echo': return print(arg);
      case 'sudo': return print(T.sudo);
      case 'exit': case 'logout': print(T.exit); setMinimized(root, true); return;
      case 'lang': return void switchLang(arg);
      case 'cat':
        if (arg === 'about.txt' || arg === '~/about.txt') return print(T.about);
        return print(`cat: ${arg || '?'}: No such file or directory`);
      case 'ls': {
        if (!arg || arg === '~' || arg === '.') return print('about.txt  projects/  homelab/', 'term__ln--pre');
        if (/^(~\/)?(projects|proyectos)\/?$/.test(arg)) {
          const names = [...document.querySelectorAll('.ls__name')].map((n) => n.textContent ?? '');
          print(names.join('  '), 'term__ln--pre');
          print(T.lsJump, 'term__ln--dim');
          window.setTimeout(() => go('projects'), motionAllowed() ? 600 : 0);
          return;
        }
        return print(`ls: ${arg}: No such file or directory`);
      }
      case 'cd': {
        if (!arg || arg === '~') return go('top');
        const id = arg.replace(/^~\//, '').replace(/\/$/, '');
        if ((SECTIONS as readonly string[]).includes(id)) return go(id);
        if (arg === 'help') return print(T.cdUsage);
        return print(`${T.cdMissing} ${arg}`);
      }
      default:
        print(`${T.notFound} ${name}`);
        return print(T.tryHelp, 'term__ln--dim');
    }
  };

  // ── input, cursor, history, completion ──
  const paintCursor = () => {
    const pos = input.selectionStart ?? input.value.length;
    const ch = parseFloat(getComputedStyle(input).fontSize) * 0.5; // Iosevka advance ≈ 0.5em
    cursor.style.transform = `translateX(${Math.max(0, pos * ch - input.scrollLeft)}px)`;
  };
  ['input', 'keyup', 'click', 'focus', 'select'].forEach((ev) => input.addEventListener(ev, paintCursor));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (busy) return;
    const value = input.value;
    print(`jorge@homelab:~$ ${value}`, 'term__ln--cmd');
    if (value.trim()) history.push(value.trim());
    hIdx = history.length;
    input.value = '';
    paintCursor();
    run(value);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      hIdx = Math.max(0, hIdx - 1);
      input.value = history[hIdx] ?? '';
    } else if (e.key === 'ArrowDown' && history.length) {
      e.preventDefault();
      hIdx = Math.min(history.length, hIdx + 1);
      input.value = history[hIdx] ?? '';
    } else if (e.key === 'Tab' && input.value.trim()) {
      const v = input.value.trimStart();
      const hits = COMMANDS.filter((c) => c.startsWith(v));
      if (hits.length === 1) { e.preventDefault(); input.value = hits[0]!; }
      else if (hits.length > 1) { e.preventDefault(); print(hits.join('  '), 'term__ln--dim'); }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      out.replaceChildren();
    } else return;
    requestAnimationFrame(() => { input.setSelectionRange(input.value.length, input.value.length); paintCursor(); });
  });

  screen.addEventListener('click', () => { if (!getSelection()?.toString()) input.focus({ preventScroll: true }); });
  root.querySelector('[data-term-hint]')?.addEventListener('click', () => {
    const cmd = T.hint;
    print(`jorge@homelab:~$ ${cmd}`, 'term__ln--cmd');
    run(cmd);
  });

  // ── summon: from the tmux bar, dock the terminal in a corner while reading ──
  const hero = document.getElementById('top');
  let heroVisible = true;
  if (hero) new IntersectionObserver((es) => { heroVisible = es.some((x) => x.isIntersecting); }, { threshold: 0.25 }).observe(hero);
  const dock = (on: boolean) => {
    root.classList.toggle('term--docked', on);
    root.setAttribute('data-port', on ? 'term-docked' : 'term');
    resetPane(root);
    dispatchEvent(new Event('wired:layout'));
  };
  document.querySelector('[data-summon]')?.addEventListener('click', () => {
    setMinimized(root, false);
    if (root.classList.contains('term--docked')) dock(false);
    else if (!heroVisible) dock(true);
    input.focus({ preventScroll: heroVisible });
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('term--docked')) { dock(false); input.blur(); }
  });
  addEventListener('wired:focus-terminal', () => {
    setMinimized(root, false);
    if (!heroVisible && !root.classList.contains('term--docked')) dock(true);
    input.focus({ preventScroll: true });
  });
}
