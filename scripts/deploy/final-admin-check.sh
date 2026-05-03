#!/usr/bin/env bash
set -euo pipefail
export SSHPASS="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" 'bash -s' <<'EOF'
set -euo pipefail
export PATH=/usr/local/lib/nodejs/node-v20.20.2-linux-x64/bin:/usr/local/bin:$PATH
export PM2_HOME=/home/ubuntu/.pm2
pm2 list | grep gateway || true
echo '=== HEAD / ==='
curl -I -s --max-time 10 http://127.0.0.1:3000/ || true
echo '=== HEAD /login ==='
curl -I -s --max-time 10 http://127.0.0.1:3000/login || true
echo '=== TAIL ERR ==='
tail -n 30 /home/ubuntu/.pm2/logs/helpplay-gateway-error-0.log 2>/dev/null || true
echo '=== TAIL OUT ==='
tail -n 20 /home/ubuntu/.pm2/logs/helpplay-gateway-out-0.log 2>/dev/null || true
EOF