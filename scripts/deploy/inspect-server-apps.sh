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

sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" "bash -s" <<'EOF'
set -euo pipefail

echo '=== pm2 ls ==='
pm2 ls --no-color

echo '=== ports ==='
ss -ltnp | grep -E ':(3000|3010|3011|3012|3013|3014|3015|3016|3017|3018)\b' || true

echo '=== gateway logs ==='
pm2 logs helpplay-gateway --lines 80 --nostream

echo '=== user-service logs ==='
pm2 logs helpplay-user-service --lines 40 --nostream
EOF
