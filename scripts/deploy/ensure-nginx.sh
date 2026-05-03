#!/usr/bin/env bash
set -euo pipefail
export SSHPASS="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" 'bash -s' <<'EOF'
set -euo pipefail
if ! command -v nginx >/dev/null 2>&1; then
  sudo -n bash /opt/helpplay-app/current/scripts/deploy/install-nginx.sh
else
  systemctl is-active nginx || sudo -n systemctl start nginx
fi
echo '=== nginx ==='
nginx -v
systemctl is-active nginx
echo '=== public health ==='
curl -s -S -o /dev/null -w '%{http_code}' http://127.0.0.1/health
printf '\n'
EOF