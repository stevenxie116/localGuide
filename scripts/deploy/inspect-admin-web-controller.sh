#!/usr/bin/env bash
set -euo pipefail
export SSHPASS="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" 'bash -s' <<'EOF'
set -euo pipefail
sed -n '1,120p' /opt/helpplay-app/current/apps/gateway/src/admin-web.controller.ts 2>/dev/null || echo NO_SRC
echo '=== DIST ==='
grep -R 'AdminWebController' -n /opt/helpplay-app/current/apps/gateway/dist 2>/dev/null || echo NO_DIST
EOF