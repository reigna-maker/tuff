#!/usr/bin/env bash
# Compound: the nightly update. When Bidemi's copy on GitHub has changed
# (an update she approved, or a feature built for her), the server takes it,
# rebuilds and restarts. The app backs the database up before it migrates.
# When nothing changed, it does nothing.
set -euo pipefail
cd /opt/compound
git fetch --quiet origin main
if [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ]; then
  exit 0
fi
echo "$(date -u '+%F %T') updating to $(git rev-parse --short origin/main)"
git merge --ff-only origin/main
docker compose up -d --build
docker image prune -f >/dev/null
echo "$(date -u '+%F %T') updated"
