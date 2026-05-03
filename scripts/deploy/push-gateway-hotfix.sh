#!/usr/bin/env bash
set -euo pipefail
export SSHPASS="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" 'mkdir -p /tmp/localguide-upload/apps/gateway/src /tmp/localguide-upload/scripts/deploy'
sshpass -e scp -o StrictHostKeyChecking=no \
  /mnt/d/ai_space/localGuide/apps/gateway/src/admin-web.controller.ts \
  /mnt/d/ai_space/localGuide/apps/gateway/src/app.module.ts \
  /mnt/d/ai_space/localGuide/apps/gateway/src/main.ts \
  "${SERVER_USER}@${SERVER_HOST}:/tmp/localguide-upload/apps/gateway/src/"
sshpass -e scp -o StrictHostKeyChecking=no \
  /mnt/d/ai_space/localGuide/scripts/deploy/update-server.sh \
  "${SERVER_USER}@${SERVER_HOST}:/tmp/localguide-upload/scripts/deploy/"
sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" 'bash -s' <<'EOF'
set -euo pipefail
cp /tmp/localguide-upload/apps/gateway/src/admin-web.controller.ts /opt/helpplay-app/current/apps/gateway/src/admin-web.controller.ts
cp /tmp/localguide-upload/apps/gateway/src/app.module.ts /opt/helpplay-app/current/apps/gateway/src/app.module.ts
cp /tmp/localguide-upload/apps/gateway/src/main.ts /opt/helpplay-app/current/apps/gateway/src/main.ts
cp /tmp/localguide-upload/scripts/deploy/update-server.sh /opt/helpplay-app/current/scripts/deploy/update-server.sh
export PATH=/usr/local/lib/nodejs/node-v20.20.2-linux-x64/bin:/usr/local/bin:$PATH
cd /opt/helpplay-app/current
pnpm --filter @helpplay/gateway run build
export PM2_HOME=/home/ubuntu/.pm2
runuser -u ubuntu -- pm2 restart helpplay-gateway
sleep 5
curl -i -s http://127.0.0.1:3000/ | sed -n '1,20p'
EOF