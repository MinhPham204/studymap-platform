#!/usr/bin/env bash
# migrate-free-plan.sh
# Provisions a FREE subscription for every existing user who doesn't have one.
# Reads user IDs from the profile-service MySQL DB and calls the payment-service
# provision-free endpoint for each one. The endpoint is idempotent — users who
# already have a subscription are silently skipped.
#
# Usage:
#   ./scripts/migrate-free-plan.sh [options]
#
# Options:
#   --mysql-host HOST      MySQL host           (default: 127.0.0.1)
#   --mysql-port PORT      MySQL port           (default: 3306)
#   --mysql-user USER      MySQL user           (default: root)
#   --mysql-pass PASS      MySQL password       (default: read from MYSQL_PASSWORD env)
#   --mysql-db   DB        MySQL database name  (default: profile_db)
#   --payment-url URL      Base URL of payment-service
#                          (default: http://localhost:8087/payment)
#   --dry-run              Print user IDs without calling the API
#   --batch-size N         Concurrent requests per batch (default: 10)
#
# Examples:
#   # Local dev (services running via docker compose with published ports)
#   ./scripts/migrate-free-plan.sh
#
#   # Production (run from inside the Docker network)
#   ./scripts/migrate-free-plan.sh \
#     --mysql-host mysql \
#     --mysql-user profile_user \
#     --mysql-pass secret \
#     --mysql-db   profile_db \
#     --payment-url http://payment-service:8087/payment
#
#   # Dry run to preview affected users
#   ./scripts/migrate-free-plan.sh --dry-run

set -euo pipefail

# ── defaults ──────────────────────────────────────────────────────────────────
MYSQL_HOST="127.0.0.1"
MYSQL_PORT="3306"
MYSQL_USER="root"
MYSQL_PASS="${MYSQL_PASSWORD:-}"
MYSQL_DB="profile_db"
PAYMENT_URL="${PAYMENT_SERVICE_URL:-http://localhost:8087/payment}"
DRY_RUN=false
BATCH_SIZE=10

# ── parse args ────────────────────────────────────────────────────────────────
while [[ $# -gt 0 ]]; do
  case "$1" in
    --mysql-host)  MYSQL_HOST="$2";    shift 2 ;;
    --mysql-port)  MYSQL_PORT="$2";    shift 2 ;;
    --mysql-user)  MYSQL_USER="$2";    shift 2 ;;
    --mysql-pass)  MYSQL_PASS="$2";    shift 2 ;;
    --mysql-db)    MYSQL_DB="$2";      shift 2 ;;
    --payment-url) PAYMENT_URL="$2";   shift 2 ;;
    --dry-run)     DRY_RUN=true;       shift   ;;
    --batch-size)  BATCH_SIZE="$2";    shift 2 ;;
    *) echo "Unknown option: $1" >&2; exit 1 ;;
  esac
done

PROVISION_ENDPOINT="${PAYMENT_URL}/api/v1/subscriptions/provision-free"

# ── colours ───────────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
CYAN='\033[0;36m'; BOLD='\033[1m'; RESET='\033[0m'

log()  { echo -e "${CYAN}[$(date '+%H:%M:%S')]${RESET} $*"; }
ok()   { echo -e "${GREEN}[OK]${RESET} $*"; }
warn() { echo -e "${YELLOW}[WARN]${RESET} $*"; }
fail() { echo -e "${RED}[FAIL]${RESET} $*"; }

# ── preflight checks ──────────────────────────────────────────────────────────
for cmd in mysql curl; do
  if ! command -v "$cmd" &>/dev/null; then
    fail "Required command not found: $cmd"
    exit 1
  fi
done

if [[ -z "$MYSQL_PASS" ]]; then
  warn "MYSQL_PASSWORD env var not set and --mysql-pass not provided."
  read -rsp "MySQL password for ${MYSQL_USER}@${MYSQL_HOST}: " MYSQL_PASS
  echo
fi

# ── verify payment-service is reachable ───────────────────────────────────────
log "Checking payment-service at ${PAYMENT_URL} ..."
if ! curl -sf "${PAYMENT_URL}/actuator/health" -o /dev/null --max-time 5; then
  warn "payment-service health check failed — endpoint may still work, continuing."
fi

# ── fetch user IDs ────────────────────────────────────────────────────────────
log "Fetching user IDs from ${MYSQL_USER}@${MYSQL_HOST}:${MYSQL_PORT}/${MYSQL_DB} ..."

MYSQL_CMD=(mysql
  -h "$MYSQL_HOST"
  -P "$MYSQL_PORT"
  -u "$MYSQL_USER"
  "-p${MYSQL_PASS}"
  "$MYSQL_DB"
  --batch
  --skip-column-names
  --silent
)

USER_IDS=$("${MYSQL_CMD[@]}" -e "SELECT userId FROM \`user\` WHERE userId IS NOT NULL AND userId != '' ORDER BY id;" 2>&1)

if [[ $? -ne 0 ]]; then
  fail "MySQL query failed:\n${USER_IDS}"
  exit 1
fi

TOTAL=$(echo "$USER_IDS" | grep -c . || true)

if [[ "$TOTAL" -eq 0 ]]; then
  warn "No users found in the database. Nothing to migrate."
  exit 0
fi

log "Found ${BOLD}${TOTAL}${RESET} users."

if $DRY_RUN; then
  echo -e "\n${YELLOW}── DRY RUN — no API calls will be made ──${RESET}"
  echo "$USER_IDS"
  echo -e "${YELLOW}── ${TOTAL} user(s) would be provisioned ──${RESET}"
  exit 0
fi

# ── migrate ───────────────────────────────────────────────────────────────────
SUCCEEDED=0
FAILED=0
ERRORS=()

provision_user() {
  local user_id="$1"
  local http_code

  http_code=$(curl -s -o /dev/null -w "%{http_code}" \
    -X POST "${PROVISION_ENDPOINT}" \
    -H "Content-Type: application/json" \
    -d "{\"userId\":\"${user_id}\"}" \
    --max-time 10)

  if [[ "$http_code" == "200" ]]; then
    echo "ok:${user_id}"
  else
    echo "fail:${user_id}:${http_code}"
  fi
}

export -f provision_user
export PROVISION_ENDPOINT

log "Provisioning FREE subscriptions (batch size: ${BATCH_SIZE}) ..."
echo ""

COUNT=0
while IFS= read -r USER_ID; do
  [[ -z "$USER_ID" ]] && continue
  COUNT=$((COUNT + 1))

  RESULT=$(provision_user "$USER_ID")

  if [[ "$RESULT" == ok:* ]]; then
    SUCCEEDED=$((SUCCEEDED + 1))
    ok "[${COUNT}/${TOTAL}] ${USER_ID}"
  else
    HTTP_CODE="${RESULT##*:}"
    FAILED=$((FAILED + 1))
    ERRORS+=("${USER_ID} → HTTP ${HTTP_CODE}")
    fail "[${COUNT}/${TOTAL}] ${USER_ID} (HTTP ${HTTP_CODE})"
  fi
done <<< "$USER_IDS"

# ── summary ───────────────────────────────────────────────────────────────────
echo ""
echo -e "${BOLD}────────────────── Migration Summary ──────────────────${RESET}"
echo -e "  Total users  : ${BOLD}${TOTAL}${RESET}"
echo -e "  ${GREEN}Succeeded${RESET}    : ${SUCCEEDED}"
echo -e "  ${RED}Failed${RESET}       : ${FAILED}"

if [[ ${#ERRORS[@]} -gt 0 ]]; then
  echo ""
  echo -e "${RED}Failed user IDs:${RESET}"
  for err in "${ERRORS[@]}"; do
    echo "  - $err"
  done
  echo ""
  warn "Re-run the script to retry failed users — the endpoint is idempotent."
  exit 1
fi

echo ""
ok "Migration complete."
