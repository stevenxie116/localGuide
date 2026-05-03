#!/usr/bin/env bash
set -euo pipefail
export SSHPASS="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" 'bash -s' <<'EOF'
set -euo pipefail
export PATH=/usr/local/lib/nodejs/node-v20.20.2-linux-x64/bin:/usr/local/bin:$PATH
export PM2_HOME=/home/ubuntu/.pm2
pm2 list | sed -n '1,20p'
ss -ltnp | grep ':3000 ' || true
echo '=== gateway error ==='
tail -n 40 /home/ubuntu/.pm2/logs/helpplay-gateway-error-0.log 2>/dev/null || true
echo '=== gateway out ==='
tail -n 60 /home/ubuntu/.pm2/logs/helpplay-gateway-out-0.log 2>/dev/null || true
EOF