#!/usr/bin/env bash
set -euo pipefail
export SSHPASS="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" 'bash -s' <<'EOF'
set -euo pipefail
for f in \
  /home/ubuntu/.pm2/logs/helpplay-gateway-error-0.log \
  /home/ubuntu/.pm2/logs/helpplay-user-service-error-1.log \
  /home/ubuntu/.pm2/logs/helpplay-common-service-error-9.log \
  /home/ubuntu/.pm2/logs/helpplay-gateway-out-0.log
 do
  echo "=== $f ==="
  tail -n 120 "$f" 2>/dev/null || true
 done
EOF