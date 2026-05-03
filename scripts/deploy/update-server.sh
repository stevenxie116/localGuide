#!/usr/bin/env bash
set -euo pipefail

APP_ROOT="${APP_ROOT:-/opt/helpplay-app/current}"

cd "$APP_ROOT"

echo "[1/6] enabling pnpm"
corepack enable
corepack prepare pnpm@10.33.0 --activate

echo "[2/6] installing dependencies"
HUSKY=0 pnpm install --frozen-lockfile

echo "[3/6] building shared libraries"
pnpm --filter @helpplay/config run build
pnpm --filter @helpplay/logger run build
pnpm --filter @helpplay/mongo run build
pnpm --filter @helpplay/redis run build
pnpm --filter @helpplay/swagger run build
pnpm --filter @helpplay/exceptions run build
pnpm --filter @helpplay/auth run build

echo "[4/6] building applications"
pnpm --filter admin-web run build
pnpm --filter @helpplay/user-service run build
pnpm --filter @helpplay/escort-service run build
pnpm --filter @helpplay/service-booking-service run build
pnpm --filter @helpplay/order-service run build
pnpm --filter @helpplay/payment-service run build
pnpm --filter @helpplay/emergency-service run build
pnpm --filter @helpplay/evaluation-service run build
pnpm --filter @helpplay/data-analysis-service run build
pnpm --filter @helpplay/common-service run build
pnpm --filter @helpplay/gateway run build

echo "[5/6] reloading pm2"
pm2 start ecosystem.config.cjs
pm2 save

echo "[6/6] checking health endpoints"
for port in 3000 3010 3011 3012 3013 3014 3015 3016 3017 3018; do
  printf 'port %s -> ' "$port"
  curl -fsS "http://127.0.0.1:${port}/health" >/dev/null
  echo "ok"
done

echo "deployment complete"
