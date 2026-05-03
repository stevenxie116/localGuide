# Server Deployment

## Current layout

- application root: `/opt/helpplay-app/current`
- process manager: `pm2`
- public entry: `nginx` -> `127.0.0.1:3000`

## One-time nginx setup

Run on the server:

```bash
chmod +x /opt/helpplay-app/current/scripts/deploy/install-nginx.sh
/opt/helpplay-app/current/scripts/deploy/install-nginx.sh
```

## One-click update on the server

Run on the server:

```bash
chmod +x /opt/helpplay-app/current/scripts/deploy/update-server.sh
/opt/helpplay-app/current/scripts/deploy/update-server.sh
```

The script will:

- enable `pnpm`
- install dependencies with `pnpm install --frozen-lockfile`
- build shared libs and all backend apps
- reload `pm2`
- verify `/health` on ports `3000`, `3010`-`3018`

## Sync from local machine and update

Run locally from the repo root:

```bash
bash scripts/deploy/sync-and-update-server.sh
```

Environment overrides:

```bash
SERVER_HOST=218.13.156.115
SERVER_USER=root
SERVER_PASSWORD=...
TARGET_DIR=/opt/helpplay-app/current
```
