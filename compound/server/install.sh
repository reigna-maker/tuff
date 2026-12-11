#!/usr/bin/env bash
# Compound: turn a fresh Ubuntu server into Compound's home.
#
# Written for an Oracle Cloud "Always Free" Arm server (Ubuntu 24.04), and
# run once as root by the server's first-boot script:
#
#   curl -fsSL https://raw.githubusercontent.com/reigna-maker/tuff/main/compound/server/install.sh | bash
#
# It lets web traffic through the server's own firewall, installs Docker,
# copies Compound from GitHub, builds it with its own name, logo and colours
# (compound/brand.mjs runs inside the build), starts it, and schedules the
# daily backup and the nightly update. Nothing here holds a secret: Tuff's
# setup.sh makes the passwords on the server itself.
#
# Everything it does is written to /var/log/compound-install.log.
set -euo pipefail

DOMAIN=${DOMAIN:-compound.adedire.net}
OWNER_EMAIL=${OWNER_EMAIL:-}
REPO=${REPO:-https://github.com/reigna-maker/tuff.git}
DIR=/opt/compound
LOG=/var/log/compound-install.log
exec > >(tee -a "$LOG") 2>&1
echo "== Compound install starting $(date -u '+%F %T') UTC, for $DOMAIN"

# 1. Web traffic. Oracle's Ubuntu images refuse everything but SSH at the
#    server's own firewall, on top of the cloud's security list.
if ! iptables -C INPUT -p tcp -m state --state NEW -m multiport --dports 80,443 -j ACCEPT 2>/dev/null; then
  iptables -I INPUT 1 -p tcp -m state --state NEW -m multiport --dports 80,443 -j ACCEPT
fi
if command -v netfilter-persistent >/dev/null 2>&1; then netfilter-persistent save; fi

# 2. Security updates install themselves.
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y git curl openssl unattended-upgrades
dpkg-reconfigure -f noninteractive unattended-upgrades || true

# 3. Docker, with Compose 2.24 or newer.
if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sh
fi
systemctl enable --now docker
docker compose version

# 4. Compound itself, from Bidemi's copy on GitHub.
if [ ! -d "$DIR/.git" ]; then
  git clone "$REPO" "$DIR"
fi
cd "$DIR"

# 5. Settings (random passwords, made here and never printed), then build and start.
if [ ! -e .env ]; then
  TUFF_BUILD=1 scripts/setup.sh "$DOMAIN" "$OWNER_EMAIL" </dev/null
fi
docker compose up -d --build

# 6. The daily backup and the nightly update.
chmod +x compound/server/backup.sh compound/server/update.sh
cat > /etc/cron.d/compound <<CRON
# Compound: daily backup at 02:30 and nightly update at 03:30 (server time, UTC).
30 2 * * * root $DIR/compound/server/backup.sh >> /var/log/compound-backup.log 2>&1
30 3 * * * root $DIR/compound/server/update.sh >> /var/log/compound-update.log 2>&1
CRON
chmod 644 /etc/cron.d/compound

echo "== Compound install finished $(date -u '+%F %T') UTC"
echo "The setup link is in .env as SETUP_TOKEN: https://$DOMAIN/setup?token=<SETUP_TOKEN>"
