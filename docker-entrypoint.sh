#!/bin/sh
# MyST-Railway entrypoint — "income mode" on Railway.
#
# Calls the official Mysterium docker entrypoint (which sets the config/data
# dirs and runs prepare-run-env.sh) and starts the node as a provider.
#
# Why these flags:
#   - Global (app-level) flags go BEFORE the `service` subcommand, per the
#     official entrypoint's own pattern:
#       --ui.address=0.0.0.0        accept connections from the Railway proxy
#       --ui.port=$PORT             Railway injects PORT for routing/healthchecks
#       --mmn.api-key=$KEY          (optional) auto-claims the node on
#                                   mystnodes.com as soon as a service starts,
#                                   so earnings are tracked and paid out there
#   - Service flags go AFTER `service`:
#       --agreed-terms-and-conditions   run as a provider node
#       --active-services=...           which services to sell (see below)
#
# Earning services on Railway:
#   Default is "scraping,data_transfer,monitoring". scraping and data_transfer
#   are B2B *proxy* services: outbound-only, no TUN device, no CAP_NET_ADMIN —
#   exactly what Railway can run. The consumer VPN services (dvpn, wireguard)
#   need a tunnel device + NET_ADMIN + inbound UDP, none of which Railway
#   grants, so they are deliberately excluded (they would fail on boot).
#   Override with the MYST_ACTIVE_SERVICES env var if you know what you're doing.
#
# Env vars:
#   PORT                    set by Railway (default 4449 for local runs)
#   MYSTNODES_API_KEY       mystnodes.com API key -> auto-claim + payouts
#   MYST_ACTIVE_SERVICES    comma-separated services (default above)
#
# Any extra arguments given to the container are appended at the end (after
# the service flags above): the positional parameters are never overwritten,
# only prepended to, so "$@" below still holds the caller's extra args.
set -e

PORT="${PORT:-4449}"
ACTIVE_SERVICES="${MYST_ACTIVE_SERVICES:-scraping,data_transfer,monitoring}"

if [ -n "${MYSTNODES_API_KEY:-}" ]; then
    echo "[myst-railway] MYSTNODES_API_KEY set -> node will auto-claim on mystnodes.com"
    set -- --ui.address=0.0.0.0 --ui.port="${PORT}" \
        --mmn.api-key="${MYSTNODES_API_KEY}" \
        service --agreed-terms-and-conditions \
        --active-services="${ACTIVE_SERVICES}" \
        "$@"
else
    echo "[myst-railway] MYSTNODES_API_KEY not set -> unclaimed node (earnings not tracked/payouts not linked)"
    set -- --ui.address=0.0.0.0 --ui.port="${PORT}" \
        service --agreed-terms-and-conditions \
        --active-services="${ACTIVE_SERVICES}" \
        "$@"
fi

echo "[myst-railway] active services: ${ACTIVE_SERVICES}"

exec /usr/local/bin/docker-entrypoint.sh "$@"
