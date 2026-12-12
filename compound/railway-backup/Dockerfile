# Compound's nightly backup on Railway (compound/railway-backup/README.md).
# pg_dump must be at least as new as the Postgres it dumps: Railway's is 18.
FROM postgres:18-alpine
RUN apk add --no-cache rclone
COPY backup.sh /backup.sh
CMD ["sh", "/backup.sh"]
