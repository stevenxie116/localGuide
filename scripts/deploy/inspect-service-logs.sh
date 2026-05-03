#!/usr/bin/env bash
set -euo pipefail
export SSHPASS="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" 'bash -s' <<'EOF'
set -euo pipefail
export PATH=/usr/local/lib/nodejs/node-v20.20.2-linux-x64/bin:/usr/local/bin:$PATH
export PM2_HOME=/home/ubuntu/.pm2
pm2 describe helpplay-user-service || true
pm2 describe helpplay-common-service || true
for f in \
  /home/ubuntu/.pm2/logs/helpplay-user-service-error-1.log \
  /home/ubuntu/.pm2/logs/helpplay-user-service-out-1.log \
  /home/ubuntu/.pm2/logs/helpplay-common-service-error-9.log \
  /home/ubuntu/.pm2/logs/helpplay-common-service-out-9.log
 do
  echo "=== $f ==="
  tail -n 80 "$f" 2>/dev/null || true
 done
 echo '=== env snippet ==='
 grep -nE '^(USER_SERVICE_PORT|COMMON_SERVICE_PORT|INTERNAL_TOKEN|MONGO_URI|JWT_SECRET|WX_MINIPROGRAM_APPID|WX_MINIPROGRAM_SECRET)=' /opt/helpplay-app/current/.env || true
EOF