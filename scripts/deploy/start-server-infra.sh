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

sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" \
  "cd '${TARGET_DIR}' && docker compose -f docker/docker-compose.dev.yml -f docker/docker-compose.server.yml up -d mongo redis rabbitmq"

sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" \
  "cd '${TARGET_DIR}' && docker compose -f docker/docker-compose.dev.yml -f docker/docker-compose.server.yml ps"
