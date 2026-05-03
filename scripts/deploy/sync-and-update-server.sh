#!/usr/bin/env bash
set -euo pipefail

SERVER_HOST="${SERVER_HOST:-218.13.156.115}"
SERVER_USER="${SERVER_USER:-root}"
SERVER_PASSWORD="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
TARGET_DIR="${TARGET_DIR:-/opt/helpplay-app/current}"

if ! command -v sshpass >/dev/null 2>&1; then
  echo "sshpass is required" >&2
  exit 1
fi

export SSHPASS="$SERVER_PASSWORD"

sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" "mkdir -p '${TARGET_DIR}'"

sshpass -e rsync -az --delete \
  --exclude '.git' \
  --exclude 'node_modules' \
  --exclude '.env' \
  --exclude '.tmp' \
  --exclude 'dist' \
  -e 'ssh -o StrictHostKeyChecking=no' \
  ./ "${SERVER_USER}@${SERVER_HOST}:${TARGET_DIR}/"

sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" \
  "chmod +x '${TARGET_DIR}/scripts/deploy/update-server.sh' && '${TARGET_DIR}/scripts/deploy/update-server.sh'"
