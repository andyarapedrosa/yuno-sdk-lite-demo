#!/usr/bin/env bash
# Collect + validate Yuno Dashboard credentials for a LIVE sdk-lite demo, then
# write them to <demo_dir>/.env (gitignored). The private key is read masked and
# is NEVER echoed, logged, or committed.
#
# Usage:  bash setup-credentials.sh <demo_dir> [country_code] [environment]
#   <demo_dir>     where the demo (server.js + .env) will live
#   country_code   ISO code, default BR (must exist in data/countries.json)
#   environment    sandbox|staging|production, default sandbox
#
# Always prompts for the three secrets from scratch (does NOT read ~/.zshenv).
set -euo pipefail

DEMO_DIR="${1:?usage: setup-credentials.sh <demo_dir> [country] [env]}"
COUNTRY="${2:-BR}"
ENVIRONMENT="${3:-sandbox}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

YELLOW='\033[1;33m'; GREEN='\033[0;32m'; RED='\033[0;31m'; NC='\033[0m'

read_secret() {  # masked stdin (same pattern as the yuno:login plugin)
  local prompt="$1" s="" ch
  printf '%s' "$prompt" >&2
  while IFS= read -r -s -n1 ch; do
    [[ -z "$ch" ]] && break
    if [[ "$ch" == $'\x7f' || "$ch" == $'\b' ]]; then
      [[ -n "$s" ]] && s="${s%?}" && printf '\b \b' >&2
    else s+="$ch"; printf '*' >&2; fi
  done
  printf '\n' >&2; printf '%s' "$s"
}

echo "── Yuno credentials for a LIVE demo (${COUNTRY} / ${ENVIRONMENT}) ──"
echo "Paste the values from the Yuno Dashboard (Developers → API keys). Input is masked."
PUB="$(read_secret 'Public API key:      ')"
SEC="$(read_secret 'Private secret key:  ')"
ACC="$(read_secret 'Account code (id):   ')"

if [[ -z "$PUB" || -z "$SEC" || -z "$ACC" ]]; then
  echo -e "${RED}✗ All three values are required.${NC}"; exit 1
fi

echo "Validating against the Yuno API…"
if ! YUNO_PUBLIC_API_KEY="$PUB" YUNO_PRIVATE_SECRET_KEY="$SEC" YUNO_ACCOUNT_CODE="$ACC" \
     YUNO_ENVIRONMENT="$ENVIRONMENT" YUNO_COUNTRY_CODE="$COUNTRY" \
     node "$SCRIPT_DIR/validate-credentials.mjs"; then
  echo -e "${RED}✗ Validation failed — nothing was written. Fix the values and re-run.${NC}"; exit 1
fi

# resolve currency for the .env from the country preset
CURRENCY="$(node -e "const c=require('$SCRIPT_DIR/../data/countries.json').countries['$COUNTRY'];process.stdout.write(c?c.currency:'')")"

mkdir -p "$DEMO_DIR"
umask 077
cat > "$DEMO_DIR/.env" <<EOF
# Yuno LIVE demo credentials — DO NOT COMMIT. Generated $(date -u +%Y-%m-%dT%H:%M:%SZ)
YUNO_ENVIRONMENT=$ENVIRONMENT
YUNO_PUBLIC_API_KEY=$PUB
YUNO_PRIVATE_SECRET_KEY=$SEC
YUNO_ACCOUNT_CODE=$ACC
YUNO_COUNTRY_CODE=$COUNTRY
YUNO_CURRENCY=$CURRENCY
PORT=3033
EOF
chmod 600 "$DEMO_DIR/.env"

# ensure .env is gitignored (the Invisalign demo lacked this — never ship the gap again)
GI="$DEMO_DIR/.gitignore"
touch "$GI"
grep -qxF '.env' "$GI" 2>/dev/null || printf '.env\nnode_modules/\n' >> "$GI"

echo -e "${GREEN}✓ Credentials validated and written to ${DEMO_DIR}/.env (gitignored, chmod 600).${NC}"
echo "  Never commit .env. The frontend only ever receives the public key (via /api/session)."
