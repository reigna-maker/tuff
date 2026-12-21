import { readdir, stat, statfs } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/*
 * This machine's disk, as the archives that move a workspace use it.
 * An upload, an import's copy
 * and an export all write gigabytes to the temporary folder, and a full
 * disk stops every process on the machine, not only theirs.
 */

/** What the disk keeps free whatever is written. */
export const DISK_KEPT = 1024 * 1024 * 1024

/** The most this machine holds of import copies at once, all imports together; `IMPORT_COPIES_MOST` in bytes moves it. */
export const copiesMost = (): number => {
  const said = Number(process.env.IMPORT_COPIES_MOST)
  return said > 0 ? said : 8 * 1024 ** 3
}

/** Bytes free in the temporary folder, or null where the system cannot say. */
export async function freeBytes(dir = tmpdir()): Promise<number | null> {
  const s = await statfs(dir).catch(() => null)
  return s ? s.bavail * s.bsize : null
}

/** Bytes held now by import copies in the temporary folder. */
export async function copiesHeld(dir = tmpdir()): Promise<number> {
  let held = 0
  for (const name of await readdir(dir).catch(() => [] as string[])) {
    if (!/^tuff-import-[0-9a-f-]{36}\.zip$/.test(name)) continue
    held += (await stat(join(dir, name)).catch(() => null))?.size ?? 0
  }
  return held
}

/** Whether `size` more bytes fit, leaving what the disk keeps. Unknown free space is taken as room. */
export async function roomFor(size: number, dir = tmpdir()): Promise<boolean> {
  const free = await freeBytes(dir)
  return free === null || free - size >= DISK_KEPT
}

/** Whether a copy of `size` bytes may be fetched now: room on the disk, and under what copies may hold together. */
export async function roomForCopy(size: number, dir = tmpdir()): Promise<boolean> {
  return (await copiesHeld(dir)) + size <= copiesMost() && (await roomFor(size, dir))
}
