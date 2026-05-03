#!/usr/bin/env bash
set -euo pipefail
export SSHPASS="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" 'bash -s' <<'EOF'
set -euo pipefail
echo '=== nginx conf ==='
sudo -n cat /etc/nginx/sites-enabled/helpplay.conf || true
echo '=== direct gateway ==='
curl -i -s http://127.0.0.1:3000/health | sed -n '1,20p'
echo '=== via nginx ==='
curl -i -s http://127.0.0.1/health | sed -n '1,20p'
EOF