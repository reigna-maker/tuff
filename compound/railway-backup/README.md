# Compound's nightly backup on Railway

Railway only backs up Postgres on its Pro plan, and Tuff takes no dumps of
its own there. This folder is a small Railway cron service, `backup`, that
runs once a night:

1. `pg_dump` saves the whole database (`--format=custom`).
2. The dump goes into the project's Bucket as
   `compound-backups/compound-YYYY-MM-DD.dump`.
3. Copies older than `KEEP_DAYS` (14) are deleted.

Tuff never lists or cleans the Bucket, so the `compound-backups/` folder
is left alone. The dump holds everyone's work: keep it private.

## The Railway service

- **Source:** this repo, **Root Directory** `compound/railway-backup`.
- **Cron Schedule:** `30 1 * * *` (01:30 UTC, 02:30 in Lagos).
- **Variables:**

  ```
  DATABASE_URL=${{Postgres.DATABASE_URL}}
  STORAGE_S3_BUCKET=${{tuff.STORAGE_S3_BUCKET}}
  STORAGE_S3_ENDPOINT=${{tuff.STORAGE_S3_ENDPOINT}}
  STORAGE_S3_KEY=${{tuff.STORAGE_S3_KEY}}
  STORAGE_S3_SECRET=${{tuff.STORAGE_S3_SECRET}}
  STORAGE_S3_REGION=${{tuff.STORAGE_S3_REGION}}
  ```

## Restoring

Not yet tried on this server: test it before you need it. Download the
dump you want from the Bucket, stop `tuff` and `worker`, then load it into
the same database as the `postgres` user, so Tuff's roles and rights come
back with it:

```sh
pg_restore --clean --if-exists --dbname "$DATABASE_PUBLIC_URL" compound-YYYY-MM-DD.dump
```

`DATABASE_PUBLIC_URL` is on the Postgres service's Variables tab. Start
`tuff` and `worker` again afterwards.

These copies live in the same Railway project as the database. They protect
against mistakes and bad updates, not against losing the Railway account.
