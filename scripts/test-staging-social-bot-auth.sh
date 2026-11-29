#!/usr/bin/env bash
# Unit tests for LNAW-137 staging social-bot auth patch (no network).
set -euo pipefail

ROOT="$(cd "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
# shellcheck source=scripts/staging-social-bot-auth-lib.sh
. "$ROOT/scripts/staging-social-bot-auth-lib.sh"

FAILS=0
check() {
  local name="$1"
  shift
  if "$@"; then
    printf 'ok - %s\n' "$name"
  else
    printf 'not ok - %s\n' "$name" >&2
    FAILS=$((FAILS + 1))
  fi
}

SAMPLE=$(
  cat <<'EOF'
# Staging only.
server {
    listen 80;
    server_name staging.lnaflow.com;
    location / { return 301 https://staging.lnaflow.com$request_uri; }
}

server {
    listen 443 ssl http2;
    server_name staging.lnaflow.com;

    add_header X-Robots-Tag "noindex, nofollow, noarchive" always;

    auth_basic           "LNA vitrine staging";
    auth_basic_user_file /etc/nginx/.htpasswd-lna-vitrine-staging;

    location / {
        proxy_pass http://127.0.0.1:3003;
    }
}
EOF
)

PATCHED="$(printf '%s\n' "$SAMPLE" | patch_staging_nginx_social_bot_auth)"

check "inserts map variable" \
  grep -q 'map \$http_user_agent \$staging_basic_auth' <<<"$PATCHED"

check "lists LinkedInBot" \
  grep -q 'LinkedInBot' <<<"$PATCHED"

check "rewrites auth_basic to variable" \
  grep -Eq 'auth_basic[[:space:]]+\$staging_basic_auth;' <<<"$PATCHED"

check "keeps noindex header" \
  grep -q 'X-Robots-Tag' <<<"$PATCHED"

check "keeps htpasswd path" \
  grep -q 'htpasswd-lna-vitrine-staging' <<<"$PATCHED"

if grep -Eq 'auth_basic[[:space:]]+"LNA vitrine staging"' <<<"$PATCHED"; then
  check "does not leave hard-coded realm on auth_basic" false
else
  check "does not leave hard-coded realm on auth_basic" true
fi

TWICE="$(printf '%s\n' "$PATCHED" | patch_staging_nginx_social_bot_auth)"
MAP_COUNT="$(grep -c 'map \$http_user_agent \$staging_basic_auth' <<<"$TWICE" || true)"
check "idempotent (single map block)" [ "$MAP_COUNT" = "1" ]

# Production-like host must not be patched by this helper being run on wrong file
# content — helper only rewrites the staging realm string.
PROD=$(
  cat <<'EOF'
server {
    server_name lnaflow.com;
    # no auth_basic
    location / { proxy_pass http://127.0.0.1:3000; }
}
EOF
)
if printf '%s\n' "$PROD" | patch_staging_nginx_social_bot_auth >/tmp/lnaw-137-prod-out.txt 2>/tmp/lnaw-137-prod-err.txt; then
  check "refuses conf without staging auth_basic" false
else
  check "refuses conf without staging auth_basic" true
fi

if [ "$FAILS" -ne 0 ]; then
  printf '%s failure(s)\n' "$FAILS" >&2
  exit 1
fi
printf 'all %s checks passed\n' 8
