#!/usr/bin/env bash
set -euo pipefail
export SSHPASS="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" 'bash -s' <<'EOF'
set -euo pipefail
tail -n 120 /home/ubuntu/.pm2/logs/helpplay-gateway-error-0.log 2>/dev/null || true
echo '=== OUT ==='
tail -n 80 /home/ubuntu/.pm2/logs/helpplay-gateway-out-0.log 2>/dev/null || true
EOF