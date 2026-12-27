#!/usr/bin/env bash
#
# node-status.sh — status dashboard for a Mysterium node.
#
# Talks to the Node UI's Tequila API proxy (/tequilapi/...) and prints health,
# identities, monitoring status, services, provider traffic and sessions.
#
# Environment:
#   MYST_API_URL   Node UI base URL          (default: http://127.0.0.1:4449)
#   MYST_USERNAME  Tequila API username     (default: myst)
#   MYST_PASSWORD  Tequila API password     (default: mystberry)
#
# Requires: curl. Optional: jq (pretty-prints the JSON responses).

set -uo pipefail

API_URL="${MYST_API_URL:-http://127.0.0.1:4449}"
USERNAME="${MYST_USERNAME:-myst}"
PASSWORD="${MYST_PASSWORD:-mystberry}"
PREFIX="/tequilapi"

command -v curl >/dev/null 2>&1 || { echo "error: curl is required" >&2; exit 1; }

# Silent curl: failures are handled explicitly, without noisy stderr.
curlq() { curl -fsS "$@" 2>/dev/null; }

pretty() {
	if command -v jq >/dev/null 2>&1; then
		jq .
	else
		cat
	fi
}

section() { printf '\n=== %s ===\n' "$1"; }

# Health is an unprotected route.
section "healthcheck"
curlq "${API_URL}${PREFIX}/healthcheck" | pretty || echo "(unreachable)"

# Authenticate once; the token unlocks the protected routes.
TOKEN=""
RESP="$(curlq -X POST "${API_URL}${PREFIX}/auth/authenticate" \
	-H 'Content-Type: application/json' \
	-d "{\"username\":\"${USERNAME}\",\"password\":\"${PASSWORD}\"}" || true)"
if [ -n "${RESP}" ]; then
	TOKEN="$(printf '%s' "${RESP}" | sed -n 's/.*"token"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')"
fi

if [ -z "${TOKEN}" ]; then
	printf '\n(auth failed — check MYST_USERNAME / MYST_PASSWORD)\n'
fi

api_get() {
	local path="$1"
	if [ -n "${TOKEN}" ]; then
		curlq -H "Authorization: Bearer ${TOKEN}" "${API_URL}${PREFIX}${path}" || true
	else
		curlq "${API_URL}${PREFIX}${path}" || true
	fi
}

section "identities"
api_get "/identities" | pretty

section "monitoring status"
api_get "/node/monitoring-status" | pretty

section "services"
api_get "/services" | pretty

section "MMN claim (mystnodes.com)"
# Shows whether a MYSTNODES_API_KEY is configured on the node. The actual
# earnings/payout balance live in your mystnodes.com dashboard.
api_get "/mmn/report" | pretty

section "provider transferred data"
api_get "/node/provider/transferred-data" | pretty

section "sessions"
api_get "/sessions" | pretty
