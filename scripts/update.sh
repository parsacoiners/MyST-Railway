#!/usr/bin/env bash
#
# update.sh — pull the latest Mysterium image and recreate the node.
#
# The identity lives on the persisted `myst-data` volume, so recreating the
# container does not change the node identity.

set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "${PROJECT_DIR}"

docker compose pull
docker compose up -d
docker compose ps
