# MyST-Railway — common tasks for running a Mysterium node (VPS compose).
#
#   make up       start the node
#   make down     stop the node
#   make logs     follow logs
#   make status   query the Node UI / Tequila API
#   make backup   back up identity + keystore
#   make update   pull the latest image and recreate
#   make validate validate JSON / shell / compose files

.PHONY: help up down logs status backup update clean validate

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) \
		| awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-10s\033[0m %s\n", $$1, $$2}'

up: ## Start the node (detached)
	docker compose up -d

down: ## Stop the node
	docker compose down

logs: ## Follow node logs
	docker compose logs -f --tail=100

status: ## Query the Node UI / Tequila API status
	@scripts/node-status.sh

backup: ## Back up identity/keystore to ./backups
	@scripts/backup-identity.sh

update: ## Pull the latest image and recreate the node
	docker compose pull
	docker compose up -d
	docker compose ps

clean: ## Remove containers and volumes (DANGER: loses the node identity)
	docker compose down -v

validate: ## Validate JSON / shell / compose files
	@python3 -m json.tool railway.json > /dev/null && echo "railway.json OK"
	@sh -n docker-entrypoint.sh && echo "docker-entrypoint.sh OK"
	@bash -n scripts/*.sh && echo "scripts/*.sh OK"
	@test -f cloudflare-pages/index.html && echo "cloudflare-pages OK"
	@test -f cloudflare-pages/maker.html && echo "cloudflare-pages/maker.html OK"
	@docker compose config -q && echo "docker-compose.yml OK"
