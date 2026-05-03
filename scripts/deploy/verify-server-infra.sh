#!/usr/bin/env bash
set -euo pipefail

SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
SERVER_PASSWORD="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
TARGET_DIR="${TARGET_DIR:-/opt/helpplay-app/current}"

if ! command -v sshpass >/dev/null 2>&1; then
  echo "sshpass is required" >&2
  exit 1
fi

export SSHPASS="$SERVER_PASSWORD"

sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" "sudo -n bash -s" <<EOF
set -euo pipefail

cd '${TARGET_DIR}'

echo '=== compose ps ==='
docker compose -f docker/docker-compose.dev.yml -f docker/docker-compose.server.yml ps

echo '=== redis ==='
docker exec helpplay-redis redis-cli ping

echo '=== mongo ==='
docker exec helpplay-mongo mongosh --quiet --eval 'db.adminCommand({ ping: 1 }).ok'

echo '=== rabbitmq ==='
docker exec helpplay-rabbitmq rabbitmq-diagnostics -q ping

echo '=== host ports ==='
ss -ltnp | grep -E ':(6379|27017|5672|15672)\b' || true
EOF
