# wired core — Jorge Sandoval's personal site

Static Astro site, served by Caddy from a Debian homelab. English at `/`, Spanish at `/es/`.

## Commands

All scripts run through Bun (`bunx --bun astro …`).

| Command | What it does |
|---|---|
| `bun install` | install dependencies |
| `bun run dev` | dev server on :4321 |
| `bun run check` | `astro check` (TypeScript strictest) |
| `bun run build` | check + static build into `dist/` |
| `bun run preview` | serve `dist/` locally |

- `astro check` does not support TypeScript 7 yet: `typescript` is pinned to `^6` on purpose.
- Deploy: `bun run build && rsync -a --delete dist/ debian:/var/www/wired/`, Caddy config in `deploy/Caddyfile` (validate on the server with `caddy validate --config deploy/Caddyfile --adapter caddyfile`).
- When the own domain replaces DuckDNS, change it in **both** `astro.config.mjs` (`site`) and `deploy/Caddyfile`.

## Layout

- `src/i18n/en.ts` is the source of truth for every string; `es.ts` is typed as `Dict` so a missing translation fails the build. No hardcoded copy in components (project names/URLs live in `src/lib/site.ts`).
- `src/components/Home.astro` composes all sections; `src/pages/index.astro` and `src/pages/es/index.astro` only pick the locale.
- `src/lib/pcb.ts` generates the stack circuit board (wide + narrow layouts; traces are routed so they never cross). Add a tool by adding a chip to `stack` in `site.ts`.
- `src/lib/build.ts` captures build time + git commit (footer, uptime, neofetch).
- Client scripts: `src/scripts/main.ts` boots `cables`, `terminal`, `panes`, `logs`, `status`, `tmux`, `lang`, `motion`, `crt`, `leak`. Server strings reach them via the `#wired-data` JSON block (`scripts/data.ts`).

## Design decisions

- **Concept:** the page is a utility pole. Terminals are junction boxes; cables run between them. Chaos (cables) is personality, order (PCB traces) is competence.
- **Palette:** `void #000` base, `ultramar #1f2bff` used as whole surfaces (hero, career, contact), never as a sprinkle accent; `abismo #050a3d` for windows/stack; `fósforo #a9b8ff` reading text on dark; `crt #eef1ff` headings/text on blue; `cobre #c8893a` only for PCB. Cable sheath colours (red/orange/yellow/grey) appear only on cables.
- **Type:** Departure Mono (display, pixel, late-90s) + Iosevka (body/terminals). Self-hosted in `public/fonts/`; Iosevka is subset with fonttools to ~29 KB per weight (Latin-1, punctuation, arrows, box drawing, blocks, shapes). Re-subset if you need new glyphs.
- **Headings are shell commands** (`cat career.log`), with the plain section name in an `sr-only` span for screen readers. No uppercase eyebrows. Numbering only in the career timeline (a real sequence).
- **Cables** (`scripts/cables.ts`): connections are declared in `CONNS` between `[data-port]` elements, per breakpoint (`wide`/`narrow`/`all`). Quadratic hanging strands with sag, rims on dark strands so they read on black, a pulse that tracks scroll position, tension on hover/focus, re-routed when windows are dragged, a spring drop on first load. Desktop: a right trunk through all panes and a left line pole-to-pole through the content. Mobile: one riser down the left margin.
- **Terminals:** main interactive terminal hangs off the pole in the hero; `term` in the tmux bar docks it bottom-right while reading. Section panes are decorative live logs; minimize, drag (pointer/arrow keys, Home resets, double-click resets), collapsed by default on mobile. The tmux status bar is secondary navigation (Ctrl+B then 0–5; Ctrl+B then `:`/`t` focuses the terminal).
- **Language:** `lang es|en` in the terminal plays a short reload bar, stores `wired:lang` in localStorage (try/catch) and navigates. The visible fallback is the `en|es` link in the tmux bar plus an sr-only link after the skip link. Auto-redirect to `/es/` only when landing on bare `/` with no referrer and no hash, so shared links are respected.
- **Motion:** one orchestrated moment (name leaks in, cables drop). `prefers-reduced-motion` disables glitch/pulses/blink/noise animation (and disables the toggle); the tmux `motion` button turns it off by choice (`wired:motion`). Logs pause when off-screen.
- **CSP:** build never inlines JS/CSS (`inlineStylesheets: 'never'`, `assetsInlineLimit: 0`) and markup has no `style=` attributes; JS only sets styles through the CSSOM. Keep it that way or the strict CSP in the Caddyfile breaks.
- **Honest data:** uptime counts from the build time, ping is a real HEAD round trip, the build commit is real. Logs are decorative.
