#!/bin/sh
# MyST-Railway entrypoint.
#
# Calls the official Mysterium docker entrypoint (which sets the config/data
# dirs and runs prepare-run-env.sh) and passes Railway-friendly flags:
#   - service --agreed-terms-and-conditions   : run as a provider node
#   - --ui.address=0.0.0.0                    : accept connections from the
#                                               Railway proxy (not just localhost)
#   - --ui.port=$PORT                         : Railway injects PORT and uses it
#                                               for healthchecks + public routing
#
# Any extra arguments given to the container are appended, e.g.:
#   --identity.passphrase=...
set -e

PORT="${PORT:-4449}"

exec /usr/local/bin/docker-entrypoint.sh \
    service \
    --agreed-terms-and-conditions \
    --ui.address=0.0.0.0 \
    --ui.port="${PORT}" \
    "$@"
