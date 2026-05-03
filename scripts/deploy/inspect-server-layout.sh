#!/usr/bin/env bash
set -euo pipefail
export SSHPASS="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" 'bash -s' <<'EOF'
set -euo pipefail
cd /opt/helpplay-app/current
pwd
ls -la ecosystem.config.cjs
for app in gateway user-service common-service; do
  echo "=== $app ==="
  ls -la "apps/$app" | sed -n '1,20p'
  find "apps/$app" -maxdepth 2 -type f \( -name 'main' -o -name 'main.js' \) | sort
 done
EOF