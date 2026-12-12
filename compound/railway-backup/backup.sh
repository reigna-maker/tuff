#!/bin/sh
# Compound's nightly backup on Railway: dump the database into the Bucket,
# under compound-backups/, and delete copies older than KEEP_DAYS (14).
# Runs as a Railway cron service and exits when done.
set -eu

: "${DATABASE_URL:?DATABASE_URL is not set}"
: "${STORAGE_S3_BUCKET:?STORAGE_S3_BUCKET is not set}"
: "${STORAGE_S3_ENDPOINT:?STORAGE_S3_ENDPOINT is not set}"
: "${STORAGE_S3_KEY:?STORAGE_S3_KEY is not set}"
: "${STORAGE_S3_SECRET:?STORAGE_S3_SECRET is not set}"
KEEP_DAYS="${KEEP_DAYS:-14}"

day=$(date -u +%Y-%m-%d)
name="compound-$day.dump"
file="/tmp/$name"

# Owners and rights stay in the dump: Tuff's roles and row-level security
# need them back on a restore.
pg_dump --format=custom --file="$file" "$DATABASE_URL"
size=$(wc -c < "$file")
if [ "$size" -lt 1000 ]; then
  echo "backup: the dump is only $size bytes, so nothing was saved" >&2
  exit 1
fi

export RCLONE_CONFIG_B_TYPE=s3
export RCLONE_CONFIG_B_PROVIDER=Other
export RCLONE_CONFIG_B_ENDPOINT="$STORAGE_S3_ENDPOINT"
export RCLONE_CONFIG_B_ACCESS_KEY_ID="$STORAGE_S3_KEY"
export RCLONE_CONFIG_B_SECRET_ACCESS_KEY="$STORAGE_S3_SECRET"
export RCLONE_CONFIG_B_REGION="${STORAGE_S3_REGION:-auto}"

dest="B:$STORAGE_S3_BUCKET/compound-backups"
rclone copyto "$file" "$dest/$name" --s3-no-check-bucket
rclone delete "$dest" --min-age "${KEEP_DAYS}d" --include 'compound-*.dump' --s3-no-check-bucket

echo "backup: saved $name ($size bytes); copies older than $KEEP_DAYS days removed"
