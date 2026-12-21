/*
 * A storage folder of the importing test file's own, set before anything
 * reads it — imported first. `storage.test.ts` empties `.storage-test` when
 * it starts, and the test files run side by side: a file whose bytes must
 * still be there a second later cannot share it.
 */
import { randomUUID } from 'node:crypto'

process.env.STORAGE_DIR = `.storage-test-${randomUUID().slice(0, 8)}`
