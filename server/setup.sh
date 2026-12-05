#!/bin/bash
# One-time setup of the Hollowmarch server on a fresh Ubuntu 22.04/24.04 machine (Google Cloud e2-micro, Oracle Cloud, any VPS).
# Machines with less than 2 GB of memory run in "lite" mode: one map at a time, bigger swap, lighter browser.
# Run as the normal user (ubuntu) with sudo rights:
#   curl -fsSL https://raw.githubusercontent.com/adigremlin-svg/hollowmarch/main/server/setup.sh | bash
# Safe to run again: it only adds what is missing and restarts the service.
set -euo pipefail
REPO_URL=https://github.com/adigremlin-svg/hollowmarch.git
DIR="$HOME/hollowmarch"
# a fresh machine runs its own apt updates for a few minutes after boot: wait for them instead of failing
apt_wait() { local n=0; while pgrep -x apt-get >/dev/null || pgrep -x apt >/dev/null || pgrep -x dpkg >/dev/null || pgrep -f '/usr/bin/unattended-upgrade$' >/dev/null; do
  [ $n -eq 0 ] && echo "   waiting for the machine's own updates to finish (can take a few minutes)…"; n=$((n+1)); [ $n -gt 180 ] && break; sleep 5; done; }
APT="sudo apt-get -o DPkg::Lock::Timeout=900"
echo "== packages"
apt_wait
$APT update -y
apt_wait
$APT install -y git curl ca-certificates
# small machines: keep the swap from being used for page cache first
echo 'vm.swappiness=60' | sudo tee /etc/sysctl.d/90-hollowmarch.conf >/dev/null
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  apt_wait
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  apt_wait
  $APT install -y nodejs
fi
echo "== game repository"
if [ -d "$DIR/.git" ]; then git -C "$DIR" pull -q --ff-only; else git clone -q "$REPO_URL" "$DIR"; fi
cd "$DIR/server"
npm install --omit=dev --no-audit --no-fund
apt_wait
sudo npx playwright install-deps chromium
npx playwright install chromium
MEM_MB=$(awk '/MemTotal/ {print int($2/1024)}' /proc/meminfo)
LITE=0; SWAP=2G; if [ "$MEM_MB" -lt 2000 ]; then LITE=1; SWAP=4G; fi
echo "== memory ${MEM_MB} MB, lite=$LITE"
echo "== swap (helps on small machines)"
if ! swapon --show | grep -q /swapfile; then
  sudo fallocate -l $SWAP /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile >/dev/null && sudo swapon /swapfile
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
Environment=HM_LITE=$LITE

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
