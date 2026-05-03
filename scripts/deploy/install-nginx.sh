#!/usr/bin/env bash
set -euo pipefail

APP_ROOT="${APP_ROOT:-/opt/helpplay-app/current}"
NGINX_CONF_SOURCE="${NGINX_CONF_SOURCE:-$APP_ROOT/nginx/helpplay.conf}"
NGINX_CONF_TARGET="/etc/nginx/sites-available/helpplay.conf"
NGINX_ENABLED_TARGET="/etc/nginx/sites-enabled/helpplay.conf"

export DEBIAN_FRONTEND=noninteractive

apt-get update
apt-get install -y nginx

cp "$NGINX_CONF_SOURCE" "$NGINX_CONF_TARGET"
ln -sf "$NGINX_CONF_TARGET" "$NGINX_ENABLED_TARGET"
rm -f /etc/nginx/sites-enabled/default

nginx -t
systemctl enable --now nginx
systemctl reload nginx

echo "nginx reverse proxy installed"
