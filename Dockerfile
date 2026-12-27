# MyST-Railway — Mysterium Network node on Railway
#
# Base image is the official Mysterium node (Alpine) which ships `myst`,
# iptables/ipset and the docker entrypoint that wires up config/data dirs:
#   /etc/mysterium-node   -> config (script dir)
#   /var/lib/mysterium-node -> identity, keystore, config.toml  (PERSIST THIS)
#   /var/run/mysterium-node -> runtime dir
#
# Docker Hub: mysteriumnetwork/myst:latest  (version tags look like 1.43.8-alpine)
FROM mysteriumnetwork/myst:latest

# Our entrypoint forwards the official one and forces the Node UI to listen on
# 0.0.0.0:$PORT (Railway injects PORT and routes public traffic to it).
# It also enables the income-capable proxy services that work without
# CAP_NET_ADMIN/TUN on Railway (scraping + data_transfer) and, when the
# MYSTNODES_API_KEY env var is set, auto-claims the node on mystnodes.com
# so earnings are tracked and paid out. See docker-entrypoint.sh.
COPY docker-entrypoint.sh /usr/local/bin/myst-railway-entrypoint.sh
RUN chmod +x /usr/local/bin/myst-railway-entrypoint.sh

# Identity / keystore / config live here. Railway must mount a volume on this
# path (see deploy.requiredMountPath in railway.json), otherwise the node
# identity is lost on every deploy.
VOLUME ["/var/lib/mysterium-node"]

EXPOSE 4449

ENTRYPOINT ["/usr/local/bin/myst-railway-entrypoint.sh"]
