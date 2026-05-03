#!/usr/bin/env bash
set -euo pipefail

SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
SERVER_PASSWORD="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"

if ! command -v sshpass >/dev/null 2>&1; then
  echo "sshpass is required" >&2
  exit 1
fi

export SSHPASS="$SERVER_PASSWORD"

sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" "sudo -n bash -s" <<'EOF'
set -euo pipefail

echo '=== ports ==='
ss -ltnp | grep -E ':(6379|27017|5672|15672|8081)\b' || true

echo '=== docker ==='
docker ps -a --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
EOF
