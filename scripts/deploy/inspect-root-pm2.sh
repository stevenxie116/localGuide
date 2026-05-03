#!/usr/bin/env bash
set -euo pipefail
export SSHPASS="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" 'sudo -n bash -s' <<'EOF'
set -euo pipefail
PM2=/usr/local/lib/nodejs/node-v20.20.2-linux-x64/bin/pm2
echo '=== pm2 root ==='
$PM2 list || true
echo '=== ports ==='
ss -ltnp | grep -E ':(3000|3010|3018)\b' || true
echo '=== gateway error ==='
tail -n 100 /root/.pm2/logs/helpplay-gateway-error.log 2>/dev/null || true
echo '=== gateway out ==='
tail -n 60 /root/.pm2/logs/helpplay-gateway-out.log 2>/dev/null || true
echo '=== user error ==='
tail -n 60 /root/.pm2/logs/helpplay-user-service-error.log 2>/dev/null || true
EOF
