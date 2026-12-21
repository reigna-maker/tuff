/**
 * The worker's reading of waiting Tuff archives, once, for whatever is
 * waiting. `pnpm check` runs
 * no worker, and the browser test of the import's confirm screen needs the
 * preview a worker reads; it runs this instead of the whole worker.
 */
import { closeDb } from '../src/db.js'
import { prepareWork } from '../src/tuffWork.js'

let read = 0
for (let i = 0; i < 20; i++) {
  const n = await prepareWork()
  if (!n) break
  read += n
}
console.log(`prepared ${read}`)
await closeDb()
process.exit(0)
