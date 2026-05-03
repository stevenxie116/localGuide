#!/usr/bin/env bash
set -euo pipefail
export SSHPASS="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" 'bash -s' <<'EOF'
set -euo pipefail
export PATH=/usr/local/lib/nodejs/node-v20.20.2-linux-x64/bin:/usr/local/bin:$PATH
export PM2_HOME=/home/ubuntu/.pm2
pm2 list
sleep 5
echo '=== ports ==='
ss -ltnp | grep -E ':(3000|3010|3018)\b' || true
echo '=== health ==='
for port in 3010 3018 3000; do
  printf '%s ' "$port"
  curl -s -S -o /dev/null -w '%{http_code}' "http://127.0.0.1:${port}/health" || true
  echo
 done
EOF