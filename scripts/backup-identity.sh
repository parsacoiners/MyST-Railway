#!/usr/bin/env bash
#
# backup-identity.sh — back up the Mysterium node identity, keystore and config.
#
# The backup is written to ./backups (or $MYST_BACKUP_DIR) as a timestamped
# tar.gz. Keep it somewhere safe and offline: whoever holds the keystore holds
# the node identity and its earnings.
#
# Environment:
#   MYST_BACKUP_DIR  output directory           (default: <repo>/backups)
#   MYST_DATA_DIR    data dir outside compose   (default: unset -> use compose)

set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
COMPOSE_FILE="${PROJECT_DIR}/docker-compose.yml"
OUT_DIR="${MYST_BACKUP_DIR:-${PROJECT_DIR}/backups}"
STAMP="$(date +%Y%m%d-%H%M%S)"
ARCHIVE="${OUT_DIR}/myst-identity-${STAMP}.tar.gz"

mkdir -p "${OUT_DIR}"

if [ -n "${MYST_DATA_DIR:-}" ] && [ -d "${MYST_DATA_DIR}" ]; then
	tar -czf "${ARCHIVE}" -C "${MYST_DATA_DIR}" .
elif [ -n "$(docker compose -f "${COMPOSE_FILE}" ps --status running --quiet myst 2>/dev/null)" ]; then
	TMP="$(mktemp -d)"
	trap 'rm -rf "${TMP}"' EXIT
	docker compose -f "${COMPOSE_FILE}" cp myst:/var/lib/mysterium-node "${TMP}/"
	tar -czf "${ARCHIVE}" -C "${TMP}/mysterium-node" .
else
	echo "error: node is not running and MYST_DATA_DIR is not set." >&2
	echo "Start it with 'make up' or set MYST_DATA_DIR=/path/to/data" >&2
	exit 1
fi

echo "Backup written to: ${ARCHIVE}"
