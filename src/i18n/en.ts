// Every user-facing string lives here. `es.ts` must match this shape exactly.
export const en = {
  meta: {
    title: 'jorge sandoval — wired core',
    description:
      'Jorge Sandoval: TIID student at UPSIN, backend and DevOps/Cloud in the making, Linux sysadmin at heart. Served from a Debian homelab.',
  },
  a11y: {
    skip: 'Skip to content',
    langSwitch: 'Leer en español',
    sections: 'Sections',
    minimize: 'Minimize window',
    restore: 'Restore window',
    dragHint: 'Use the arrow keys to move this window',
    motionOn: 'motion on',
    motionOff: 'motion off',
    motionLabel: 'Toggle animations',
    terminalLabel: 'Interactive terminal. Type help and press Enter.',
    terminalInput: 'Terminal command',
    decorativeLog: 'Decorative live log',
    newTab: '(opens in a new tab)',
  },
  hero: {
    name: 'jorge sandoval',
    lede: 'I live in a terminal. This page is served from a Debian box in my house, through a mess of cables I am weirdly proud of.',
    role: 'backend, DevOps/Cloud, Linux sysadmin',
    scroll: 'follow the cables',
  },
  sections: {
    whoami: { cmd: 'whoami', title: 'whoami' },
    career: { cmd: 'cat career.log', title: 'career' },
    projects: { cmd: 'ls -la ~/projects', title: 'projects' },
    stack: { cmd: 'cat /proc/stack', title: 'stack' },
    homelab: { cmd: 'systemctl status homelab', title: 'homelab' },
    contact: { cmd: 'cat ~/.contact', title: 'contact' },
  },
  whoami: {
    paragraphs: [
      "I'm Jorge Sandoval, a student of Information Technology and Digital Innovation (TIID) at UPSIN.",
      'I love building lots of useless, silly projects. I am aiming to become a DevOps/Cloud engineer, and on the way I spend most of my time on backend work and keeping Linux machines alive.',
      'I live in a terminal.',
    ],
  },
  career: {
    intro: 'Five stops so far. The last one is still loading.',
    entries: [
      { place: 'Vasconcelos', title: 'Computing, technical track', body: 'First contact with programming and with computers as a career.' },
      { place: 'UPSIN', title: 'TIID degree begins', body: 'Information Technology and Digital Innovation.' },
      { place: 'Facinnova', title: 'Internship', body: 'Backend work, Odoo modules and AI agents inside a real team.' },
      { place: 'UPSIN', title: 'Back to finish the degree', body: 'With a homelab humming at home and a DevOps roadmap on the wall.' },
      { place: 'loading…', title: 'DevOps / Cloud', body: 'Containers, infrastructure as code, pipelines. Downloading.' },
    ],
  },
  projects: {
    intro: 'Things I built because I wanted to know how they work.',
    source: 'source',
    status: 'status',
    items: {
      portscanner: 'Concurrent TCP port scanner. Goroutines do the heavy lifting.',
      guesstheport: 'A quiz: you get a service name, you guess its default port.',
      sigmabank: 'Banking API with Spring Boot, Spring Security and JWT on PostgreSQL, in Docker. Multi-currency accounts, transfers and virtual cards. Built to learn.',
      homelab: 'The Debian box serving this page. No repo, but you can check its pulse.',
    },
  },
  stack: {
    intro: 'Linux sits in the middle. Everything else is wired into it.',
    groups: { core: 'core', lang: 'languages', tool: 'tools', next: 'loading' },
    legend: 'Dashed chips are still loading: next on the roadmap.',
  },
  homelab: {
    intro: 'No cloud provider in between. Your request travels this route to a machine on my desk.',
    route: ['you', 'DuckDNS', 'router :443', 'debian', 'caddy', 'dist/'],
    status: {
      active: 'active (running)',
      since: 'since',
      uptime: 'up',
      ping: 'round trip from your browser',
      pinging: 'measuring…',
      noPing: 'unavailable',
      build: 'build',
    },
  },
  contact: {
    intro: 'Open a connection. I answer in English or Spanish.',
    email: 'email',
  },
  footer: {
    built: 'built',
    from: 'from commit',
    served: 'served by Caddy on Debian, from home. No trackers, no cookies.',
  },
  tmux: {
    session: 'wired',
    term: 'term',
  },
  terminal: {
    title: 'jorge@homelab: ~',
    hint: 'lang es',
    welcome: ['wired core — tty1', "type 'help' to list commands"],
    help: [
      'help              this list',
      'whoami            who is on the other end',
      'cat about.txt     the short version',
      'ls projects       list projects and jump there',
      'neofetch          system info',
      'cd <section>      whoami career projects stack homelab contact',
      'lang es | lang en switch language',
      'clear             clear the screen',
    ],
    whoami: 'jorge — student, backend dev, DevOps/Cloud in training',
    about: [
      'I love building lots of useless, silly projects.',
      'Aspiring DevOps/Cloud engineer.',
      'I live in a terminal.',
    ],
    lsJump: 'cd ~/projects …',
    cdUsage: 'usage: cd <whoami|career|projects|stack|homelab|contact>',
    cdMissing: 'cd: no such section:',
    notFound: 'command not found:',
    tryHelp: "try 'help'",
    sudo: 'jorge is not in the sudoers file. This incident will be reported.',
    exit: 'logout (minimized)',
    langUsage: 'usage: lang es | lang en',
    langSame: 'locale already set:',
    langLoading: 'reloading locale',
    neofetch: {
      os: 'Debian GNU/Linux (homelab)',
      host: 'a box on a desk',
      shell: 'fish',
      uptime: 'uptime',
      locale: 'locale',
      focus: 'backend, devops, sysadmin',
      focusLabel: 'focus',
    },
  },
  logs: {
    whoami: { title: 'tail -f ~/.bash_history' },
    career: {
      title: 'journalctl -fu career',
      lines: [
        'career.service: stage 4/5 running',
        'facinnova: internship report signed',
        'upsin: semester mounted on /home/jorge',
        'roadmap: pulling docker, kubernetes, terraform',
        'career.service: waiting for stage 5…',
      ],
    },
    projects: { title: 'tail -f ~/projects/build.log' },
    stack: { title: 'dmesg -w' },
    homelab: { title: 'journalctl -fu caddy' },
  },
  notFound: {
    title: '404 — not found',
    body: 'That path is not wired to anything.',
    back: 'cd ~ (home)',
  },
};

type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? Widen<U>[]
    : { [K in keyof T]: Widen<T[K]> };

export type Dict = Widen<typeof en>;
