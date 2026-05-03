#!/usr/bin/env bash
set -euo pipefail
export SSHPASS="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" 'bash -s' <<'EOF'
set -euo pipefail
cd /opt/helpplay-app/current
echo '=== server compose ==='
cat docker/docker-compose.server.yml
echo '=== rendered mongo ==='
docker compose -f docker/docker-compose.dev.yml -f docker/docker-compose.server.yml config | sed -n '/mongo:/,/^[^ ]/p'
EOF