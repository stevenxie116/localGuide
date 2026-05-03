#!/usr/bin/env bash
set -euo pipefail
export SSHPASS="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" 'bash -s' <<'EOF'
set -euo pipefail
export PATH=/usr/local/lib/nodejs/node-v20.20.2-linux-x64/bin:/usr/local/bin:$PATH
export PM2_HOME=/home/ubuntu/.pm2
pm2 describe helpplay-gateway || true
echo '=== env ==='
pm2 env 0 || true
echo '=== pm2 log ==='
tail -n 120 /home/ubuntu/.pm2/pm2.log || true
EOF