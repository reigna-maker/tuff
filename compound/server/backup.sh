#!/usr/bin/env bash
# Compound: the daily backup. The database and the uploaded files, kept on
# the server for 14 days in /opt/compound/backups. Tuff also backs the
# database up by itself before every update. Copying these off the server
# (to cloud storage) is the next step once Compound holds real work.
set -euo pipefail
cd /opt/compound
mkdir -p -m 700 backups
day=$(date +%F)
(umask 077; docker compose exec -T postgres pg_dump -U tracker -d tracker --format=custom > "backups/compound-$day.dump")
docker compose cp app:/data/storage "backups/compound-files-$day" 2>/dev/null || true
find backups -maxdepth 1 -mtime +14 -exec rm -rf {} +
echo "$(date -u '+%F %T') backup made: compound-$day"
