#!/usr/bin/env bash
set -euo pipefail

SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"
SERVER_PASSWORD="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"

if ! command -v sshpass >/dev/null 2>&1; then
  echo "sshpass is required" >&2
  exit 1
fi

export SSHPASS="$SERVER_PASSWORD"

sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" \
  "sudo -n bash -s" <<'EOF'
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

apt-get update
apt-get install -y ca-certificates curl gnupg lsb-release apt-transport-https software-properties-common git rsync unzip

apt-get install -y docker.io docker-compose-v2 xz-utils

NODE_DIST="$(curl -fsSL https://nodejs.org/dist/latest-v20.x/SHASUMS256.txt | awk '/linux-x64.tar.xz$/ {print $2; exit}')"
if [ -z "${NODE_DIST}" ]; then
  echo "failed to resolve latest Node.js 20 tarball" >&2
  exit 1
fi

NODE_VERSION_DIR="${NODE_DIST%.tar.xz}"
curl -fsSL "https://nodejs.org/dist/latest-v20.x/${NODE_DIST}" -o "/tmp/${NODE_DIST}"
rm -rf /usr/local/lib/nodejs
mkdir -p /usr/local/lib/nodejs
tar -xJf "/tmp/${NODE_DIST}" -C /usr/local/lib/nodejs
ln -sf "/usr/local/lib/nodejs/${NODE_VERSION_DIR}/bin/node" /usr/local/bin/node
ln -sf "/usr/local/lib/nodejs/${NODE_VERSION_DIR}/bin/npm" /usr/local/bin/npm
ln -sf "/usr/local/lib/nodejs/${NODE_VERSION_DIR}/bin/npx" /usr/local/bin/npx
ln -sf "/usr/local/lib/nodejs/${NODE_VERSION_DIR}/bin/corepack" /usr/local/bin/corepack

systemctl enable --now docker
usermod -aG docker ubuntu || true

npm install -g pm2
corepack enable
corepack enable pnpm
corepack prepare pnpm@10.33.0 --activate

echo "node=$(node -v)"
echo "npm=$(npm -v)"
echo "pnpm=$(pnpm -v)"
echo "pm2=$(pm2 -v | tail -n 1)"
echo "docker=$(docker --version)"
echo "compose=$(docker compose version)"
EOF
