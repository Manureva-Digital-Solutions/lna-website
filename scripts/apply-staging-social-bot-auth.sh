#!/usr/bin/env bash
#
# LNAW-137 / LNAW-122 QA unblock: allow LinkedIn/WhatsApp/X preview bots through
# staging.lnaflow.com basic auth so og:image HTML + PNGs can be fetched.
# Humans still need the password. Does not change production (lnaflow.com).
#
# Run by an operator with ssh + sudo on the OVH box (same access as
# rotate-staging-basic-auth.sh). Reloads nginx after nginx -t succeeds.
# Manual one-shot: a later vitrine deploy does NOT re-apply or undo this patch.
#
# Usage:
#   scripts/apply-staging-social-bot-auth.sh --ssh-host ubuntu@HOST [--dry-run]
#   STAGING_SSH_HOST=ubuntu@HOST scripts/apply-staging-social-bot-auth.sh
#
# --ssh-host or STAGING_SSH_HOST is required (no default host in the repo).
#
set -euo pipefail

ROOT="$(cd "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
# shellcheck source=scripts/staging-social-bot-auth-lib.sh
. "$ROOT/scripts/staging-social-bot-auth-lib.sh"

SSH_HOST="${STAGING_SSH_HOST:-}"
SSH_KEY="${STAGING_SSH_KEY:-${HOME}/.ssh/lna-ovh}"
SITE_FILE="/etc/nginx/sites-available/staging.lnaflow.com"
DRY_RUN=0
URL_HTML="https://staging.lnaflow.com/fr"
URL_OG="https://staging.lnaflow.com/brand/og-fr-1200x630.png"
BOT_UA="LinkedInBot/1.0"

log() { printf '[social-bot-auth] %s\n' "$*" >&2; }
die() { printf '[social-bot-auth] FATAL: %s\n' "$*" >&2; exit 1; }
need_arg() { [ "$#" -ge 2 ] && [ -n "$2" ] || die "$1 needs a value"; }

while [ "$#" -gt 0 ]; do
  case "$1" in
    --dry-run) DRY_RUN=1 ;;
    --ssh-host) need_arg "$@"; SSH_HOST="$2"; shift ;;
    --ssh-key) need_arg "$@"; SSH_KEY="$2"; shift ;;
    --site-file) need_arg "$@"; SITE_FILE="$2"; shift ;;
    -h | --help)
      sed -n '2,/^set -euo/p' "$0" | sed -e '/^set -euo/d' -e 's/^# \{0,1\}//'
      exit 0
      ;;
    *) die "unknown option: $1" ;;
  esac
  shift
done

[ -n "$SSH_HOST" ] || die "set --ssh-host ubuntu@HOST or STAGING_SSH_HOST (no default host)"

case "$SITE_FILE" in
  /etc/nginx/sites-available/*) ;;
  *) die "--site-file must be under /etc/nginx/sites-available/" ;;
esac

for cmd in ssh curl; do
  command -v "$cmd" >/dev/null || die "$cmd not found on PATH"
done
[ -r "$SSH_KEY" ] || die "ssh key not readable: $SSH_KEY"

SSH_OPTS=(-i "$SSH_KEY" -o BatchMode=yes -o ConnectTimeout=15)
remote() { ssh "${SSH_OPTS[@]}" "$SSH_HOST" "$@"; }
q() { printf '%q' "$1"; }

http_status() {
  local url="$1" ua="${2:-}"
  if [ -n "$ua" ]; then
    curl -sS -o /dev/null -w '%{http_code}' -A "$ua" -I --max-time 20 "$url" || true
  else
    curl -sS -o /dev/null -w '%{http_code}' -I --max-time 20 "$url" || true
  fi
}

log "reading $SITE_FILE on $SSH_HOST"
CURRENT="$(remote "sudo cat $(q "$SITE_FILE")")" \
  || die "could not read $SITE_FILE"

PATCHED="$(printf '%s\n' "$CURRENT" | patch_staging_nginx_social_bot_auth)" \
  || die "patch failed"

if [ "$CURRENT" = "$PATCHED" ]; then
  log "already applied — no file change"
else
  if [ "$DRY_RUN" -eq 1 ]; then
    log "dry run: would write patched $SITE_FILE and reload nginx"
    printf '%s\n' "$PATCHED" | head -n 40 >&2
    exit 0
  fi

  remote "sudo cp $(q "$SITE_FILE") $(q "$SITE_FILE").bak.\$(date -u +%Y%m%dT%H%M%SZ)" \
    || die "backup failed"

  # Write via a temp file then atomic install (sudo tee).
  remote "tmp=\$(mktemp) && cat >\"\$tmp\" && sudo install -m 644 \"\$tmp\" $(q "$SITE_FILE") && rm -f \"\$tmp\" && sudo nginx -t && sudo systemctl reload nginx" \
    <<<"$PATCHED" \
    || die "write / nginx -t / reload failed"
  log "patched $SITE_FILE and reloaded nginx"
fi

BOT_HTML="$(http_status "$URL_HTML" "$BOT_UA")"
BOT_OG="$(http_status "$URL_OG" "$BOT_UA")"
HUMAN="$(http_status "$URL_HTML")"

log "LinkedInBot HTML=$BOT_HTML OG=$BOT_OG ; anonymous human HTML=$HUMAN"

[ "$BOT_HTML" = "200" ] || die "expected LinkedInBot HTML 200, got $BOT_HTML"
[ "$BOT_OG" = "200" ] || die "expected LinkedInBot OG PNG 200, got $BOT_OG"
[ "$HUMAN" = "401" ] || die "expected anonymous human 401, got $HUMAN (basic auth must remain)"

log "OK — social bots can fetch staging OG; humans still need basic auth"
