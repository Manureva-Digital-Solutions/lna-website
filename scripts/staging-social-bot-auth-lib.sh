#!/usr/bin/env bash
# Pure helpers for LNAW-137: let social preview bots through staging basic auth.
# Sourced by apply-staging-social-bot-auth.sh and its tests. No network I/O.
#
# Humans still need credentials. X-Robots-Tag noindex must stay on the vhost.
# map must live in http context (top of the sites-available file is fine when
# that file is included from http {}).
#
# UA allowlist is trimmed to the ticket bots (LinkedIn, WhatsApp, X/Twitter).
# Matching is User-Agent based and therefore spoofable — staging stays noindex.

# Prints the map + comment block that must appear once before any server {}.
staging_social_bot_map_block() {
  cat <<'EOF'
# LNAW-137 — social preview bots (LinkedIn / WhatsApp / X) cannot send
# basic-auth credentials. Map those UAs to auth_basic "off" so they can
# read HTML + /brand/og-*.png. Humans still get the password prompt. Keep
# X-Robots-Tag noindex so staging is not indexed.
# Note: UA matching is spoofable; this is for preview crawlers only.
map $http_user_agent $staging_basic_auth {
    default                 "LNA vitrine staging";
    ~*(LinkedInBot|Twitterbot|WhatsApp) "off";
}

EOF
}

# Transform a staging.lnaflow.com nginx site file on stdin → stdout.
# Idempotent: re-running does not duplicate the map.
# Returns 0 always when transformation succeeds; caller checks content.
patch_staging_nginx_social_bot_auth() {
  local input
  input="$(cat)"

  # Drop a previous LNAW-137 map block if present (comment through closing }).
  local stripped
  stripped="$(printf '%s\n' "$input" | awk '
    BEGIN { skip=0 }
    /^# LNAW-137 — social preview bots/ { skip=1; next }
    skip==1 && /^map \$http_user_agent \$staging_basic_auth/ { next }
    skip==1 && /^[[:space:]]*}/ { skip=0; next }
    skip==1 { next }
    { print }
  ')"

  # Ensure auth_basic uses the map variable (not a hard-coded realm string).
  local with_auth
  with_auth="$(printf '%s\n' "$stripped" | sed -E \
    's/^([[:space:]]*auth_basic[[:space:]]+)("LNA vitrine staging"|\$staging_basic_auth)[[:space:]]*;/\1$staging_basic_auth;/')"

  if ! printf '%s\n' "$with_auth" | grep -q 'auth_basic[[:space:]]\+\$staging_basic_auth'; then
    printf '%s\n' "patch_staging_nginx_social_bot_auth: no auth_basic line to rewrite" >&2
    return 1
  fi

  printf '%s\n' "$(staging_social_bot_map_block)$with_auth"
}
