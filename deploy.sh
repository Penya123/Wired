#!/usr/bin/env bash
# Build wired core locally and push dist/ to the Debian homelab.
#
# Run this on the dev machine, never on the server: the Debian box has a CPU
# without AVX and Astro's native compiler dies there with SIGILL. Only the
# static output (dist/) is copied over; Caddy serves it from REMOTE_DIR.
#
#   ./deploy.sh              check + build + sync + smoke test
#   ./deploy.sh --caddy      also install deploy/Caddyfile (validated first) and reload Caddy
#   ./deploy.sh --dry-run    build and show what rsync would change, touch nothing
#   ./deploy.sh --no-check   skip `astro check` (faster, no type/translation check)
set -euo pipefail

DEPLOY_USER="jorge"
DEPLOY_HOST="100.81.202.36"   # Debian's Tailscale IP
DEPLOY_PORT="1215"
REMOTE_DIR="/var/www/wired/"  # trailing slash: sync the contents of dist/
SITE_URL="https://jorgesando.duckdns.org"

caddy=0 dry=0 check=1
for arg in "$@"; do
  case "$arg" in
    --caddy) caddy=1 ;;
    --dry-run|-n) dry=1 ;;
    --no-check) check=0 ;;
    -h|--help) sed -n '2,11p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "unknown option: $arg (see --help)" >&2; exit 2 ;;
  esac
done

say() { printf '\n\033[1;34m==>\033[0m %s\n' "$*"; }
die() { printf '\033[1;31merror:\033[0m %s\n' "$*" >&2; exit 1; }

cd "$(dirname "$0")"

for tool in bun rsync ssh curl git; do
  command -v "$tool" >/dev/null || die "missing '$tool' on this machine"
done

# The footer/neofetch print the build commit: warn if it won't describe what ships.
if [[ -n "$(git status --porcelain --untracked-files=no)" ]]; then
  echo "warning: uncommitted changes; the site will show $(git rev-parse --short HEAD) but include them" >&2
fi
commit="$(git rev-parse --short HEAD)"

# One SSH connection for the whole run, so a password is asked once, not per step.
ctl_dir="$(mktemp -d)"
ssh_opts=(-p "$DEPLOY_PORT" -o ControlMaster=auto -o "ControlPath=$ctl_dir/%C" -o ControlPersist=120)
remote="${DEPLOY_USER}@${DEPLOY_HOST}"
cleanup() { ssh "${ssh_opts[@]}" -O exit "$remote" 2>/dev/null || true; rm -rf "$ctl_dir"; }
trap cleanup EXIT

say "install (frozen lockfile)"
bun install --frozen-lockfile

if (( check )); then
  say "astro check"
  bunx --bun astro check
fi

say "build"
bunx --bun astro build
[[ -f dist/index.html && -f dist/es/index.html && -f dist/404.html ]] || die "dist/ is incomplete"

say "connect to $remote"
ssh "${ssh_opts[@]}" "$remote" "test -d '$REMOTE_DIR' && test -w '$REMOTE_DIR'" \
  || die "$REMOTE_DIR missing or not writable by $DEPLOY_USER (sudo chown -R $DEPLOY_USER: $REMOTE_DIR)"

rsync_opts=(-az --delete --delete-delay --delay-updates --chmod=D755,F644 --itemize-changes)
(( dry )) && rsync_opts+=(--dry-run)

say "sync dist/ -> $DEPLOY_HOST:$REMOTE_DIR$( (( dry )) && echo ' (dry run)')"
rsync "${rsync_opts[@]}" -e "ssh ${ssh_opts[*]}" dist/ "$remote:$REMOTE_DIR"

if (( caddy )); then
  if (( dry )); then
    say "caddy: dry run, would install deploy/Caddyfile and reload"
  else
    say "caddy: validate, install, reload (sudo password on the server)"
    rsync -a -e "ssh ${ssh_opts[*]}" deploy/Caddyfile "$remote:.wired-Caddyfile"
    ssh -t "${ssh_opts[@]}" "$remote" '
      set -e
      sudo caddy validate --config ~/.wired-Caddyfile --adapter caddyfile
      sudo install -m 644 ~/.wired-Caddyfile /etc/caddy/Caddyfile
      rm -f ~/.wired-Caddyfile
      sudo systemctl reload caddy
      systemctl is-active caddy'
  fi
fi

(( dry )) && { say "dry run done, nothing changed"; exit 0; }

say "smoke test $SITE_URL (needs IPv6 on this machine)"
headers="$(curl -fsS --max-time 15 -D - -o /dev/null "$SITE_URL/")" || die "$SITE_URL/ did not answer (IPv6 route? Caddy down?)"
grep -qi '^content-security-policy:' <<<"$headers" || die "CSP header missing: is the repo Caddyfile installed? (--caddy)"
body="$(curl -fsS --max-time 15 "$SITE_URL/")" || die "$SITE_URL/ failed on the second request"
grep -q "$commit" <<<"$body" || die "$SITE_URL/ does not show commit $commit (stale cache or sync failed)"
code="$(curl -sS --max-time 15 -o /dev/null -w '%{http_code}' "$SITE_URL/no-such-page")"
[[ "$code" == 404 ]] || die "unknown path answered $code, expected the 404 page"

say "deployed $commit -> $SITE_URL"
