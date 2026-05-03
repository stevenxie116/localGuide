#!/usr/bin/env bash
set -euo pipefail
export SSHPASS="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" 'bash -s' <<'EOF'
set -euo pipefail
cd /opt/helpplay-app/current
docker compose -f docker/docker-compose.dev.yml up -d --force-recreate mongo redis rabbitmq
sleep 8
docker compose -f docker/docker-compose.dev.yml ps
ss -ltnp | grep -E ':(27017|6379|5672|15672)\b' || true
EOF