#!/bin/bash
# One-time setup of the Hollowmarch server on a fresh Ubuntu 22.04/24.04 machine (Oracle Cloud Ampere A1 or any VPS).
# Run as the normal user (ubuntu) with sudo rights:
#   curl -fsSL https://raw.githubusercontent.com/adigremlin-svg/hollowmarch/main/server/setup.sh | bash
# Safe to run again: it only adds what is missing and restarts the service.
set -euo pipefail
REPO_URL=https://github.com/adigremlin-svg/hollowmarch.git
DIR="$HOME/hollowmarch"
echo "== packages"
sudo apt-get update -y
sudo apt-get install -y git curl ca-certificates
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
echo "== game repository"
if [ -d "$DIR/.git" ]; then git -C "$DIR" pull -q --ff-only; else git clone -q "$REPO_URL" "$DIR"; fi
cd "$DIR/server"
npm install --omit=dev --no-audit --no-fund
sudo npx playwright install-deps chromium
npx playwright install chromium
echo "== swap (helps on small machines)"
if ! swapon --show | grep -q /swapfile; then
  sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile >/dev/null && sudo swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
fi
echo "== service"
sudo tee /etc/systemd/system/hollowmarch.service >/dev/null <<UNIT
[Unit]
Description=Hollowmarch game server
After=network-online.target
Wants=network-online.target

[Service]
User=$USER
WorkingDirectory=$DIR/server
ExecStartPre=-/usr/bin/git -C $DIR pull -q --ff-only
ExecStartPre=/usr/bin/npm install --omit=dev --no-audit --no-fund --silent
ExecStart=/usr/bin/node $DIR/server/hollowmarch-server.js
Restart=always
RestartSec=5
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
UNIT
sudo systemctl daemon-reload
sudo systemctl enable hollowmarch >/dev/null
sudo systemctl restart hollowmarch
sleep 20
systemctl --no-pager --lines=15 status hollowmarch || true
echo
echo "Done. Logs: journalctl -u hollowmarch -f    Status: cat $DIR/server/status.json"
