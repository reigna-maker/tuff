import { createReadStream, createWriteStream, type WriteStream } from 'node:fs'
import { open, stat } from 'node:fs/promises'
import { once } from 'node:events'
import { StringDecoder } from 'node:string_decoder'
import { Readable } from 'node:stream'
import { crc32, createDeflateRaw, createInflateRaw } from 'node:zlib'

/**
 * A zip file, written and read with `node:zlib` alone.
 *
 * The classic format, not ZIP64: every entry deflated, its sizes and CRC in
 * a descriptor after its bytes so an entry is written as it streams, and
 * the central directory at the end. Under 4 GB and 65 535 entries, which
 * the writer refuses to pass rather than writing a file nothing can open.
 *
 * The reader reads only what this format holds, and reads it as a file
 * from somebody else: every size it declares is kept to while inflating,
 * an entry that inflates past its declared size or past a ratio no real
 * archive reaches is refused, and its CRC is checked at the end.
 */

/** The classic format's ceilings, with room for the directory after them. */
export const ZIP_MAX_BYTES = 0xffff_ffff - 64 * 1024 * 1024
export const ZIP_MAX_ENTRIES = 65_000

export class ZipTooBig extends Error {}
export class ZipBad extends Error {}

type Written = { name: Buffer; crc: number; csize: number; usize: number; offset: number; time: number; date: number }

/* A moment as the two 16-bit words zip keeps it in. */
function dos(d: Date): { time: number; date: number } {
  const year = Math.max(1980, d.getFullYear())
  return {
    time: (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2),
    date: ((year - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
  }
}

export class ZipWriter {
  private out: WriteStream
  private at = 0
  private written: Written[] = []
  private readonly stamp = dos(new Date())

  constructor(path: string) {
    this.out = createWriteStream(path)
  }

  /** Bytes written so far — where the next entry would start. */
  get size(): number {
    return this.at
  }
  get count(): number {
    return this.written.length
  }

  private async write(b: Uint8Array): Promise<void> {
    this.at += b.byteLength
    if (!this.out.write(b)) await once(this.out, 'drain')
  }

  /**
   * One entry, from whatever its bytes come from — a string, bytes, or a
   * stream of either — deflated as it arrives.
   */
  async add(name: string, source: string | Uint8Array | AsyncIterable<string | Uint8Array>, level = 6): Promise<void> {
    if (this.written.length >= ZIP_MAX_ENTRIES) throw new ZipTooBig('too many entries')
    if (this.at >= ZIP_MAX_BYTES) throw new ZipTooBig('too large')
    const fileName = Buffer.from(name, 'utf8')
    const offset = this.at
    const head = Buffer.alloc(30)
    head.writeUInt32LE(0x04034b50, 0)
    head.writeUInt16LE(20, 4) // version needed
    head.writeUInt16LE(0x0808, 6) // sizes after the data; names in UTF-8
    head.writeUInt16LE(8, 8) // deflate
    head.writeUInt16LE(this.stamp.time, 10)
    head.writeUInt16LE(this.stamp.date, 12)
    // crc and sizes are zero here, in the descriptor after
    head.writeUInt16LE(fileName.length, 26)
    head.writeUInt16LE(0, 28)
    await this.write(head)
    await this.write(fileName)

    let crc = 0
    let usize = 0
    let csize = 0
    const deflate = createDeflateRaw({ level })
    const chunks: AsyncIterable<string | Uint8Array> =
      typeof source === 'string' || source instanceof Uint8Array
        ? (async function* () {
            yield source
          })()
        : source
    const pump = (async () => {
      try {
        for await (const piece of chunks) {
          const b = typeof piece === 'string' ? Buffer.from(piece, 'utf8') : piece
          if (!b.byteLength) continue
          usize += b.byteLength
          crc = crc32(b, crc)
          if (!deflate.write(b)) await once(deflate, 'drain')
        }
        deflate.end()
      } catch (e) {
        deflate.destroy(e as Error)
      }
    })()
    for await (const out of deflate as AsyncIterable<Buffer>) {
      csize += out.byteLength
      if (this.at + out.byteLength > ZIP_MAX_BYTES) {
        deflate.destroy()
        throw new ZipTooBig('too large')
      }
      await this.write(out)
    }
    await pump
    if (usize > 0xffff_ffff) throw new ZipTooBig('entry too large')

    const tail = Buffer.alloc(16)
    tail.writeUInt32LE(0x08074b50, 0)
    tail.writeUInt32LE(crc >>> 0, 4)
    tail.writeUInt32LE(csize, 8)
    tail.writeUInt32LE(usize, 12)
    await this.write(tail)
    this.written.push({ name: fileName, crc: crc >>> 0, csize, usize, offset, ...this.stamp })
  }

  /** The directory, and the file closed. */
  async close(): Promise<number> {
    const start = this.at
    for (const e of this.written) {
      const c = Buffer.alloc(46)
      c.writeUInt32LE(0x02014b50, 0)
      c.writeUInt16LE((3 << 8) | 20, 4) // made on Unix, so permissions below are read
      c.writeUInt16LE(20, 6)
      c.writeUInt16LE(0x0808, 8)
      c.writeUInt16LE(8, 10)
      c.writeUInt16LE(e.time, 12)
      c.writeUInt16LE(e.date, 14)
      c.writeUInt32LE(e.crc, 16)
      c.writeUInt32LE(e.csize, 20)
      c.writeUInt32LE(e.usize, 24)
      c.writeUInt16LE(e.name.length, 28)
      c.writeUInt32LE((0o100644 << 16) >>> 0, 38) // a plain file, rw-r--r--
      c.writeUInt32LE(e.offset, 42)
      await this.write(c)
      await this.write(e.name)
    }
    const end = Buffer.alloc(22)
    end.writeUInt32LE(0x06054b50, 0)
    end.writeUInt16LE(this.written.length, 8)
    end.writeUInt16LE(this.written.length, 10)
    end.writeUInt32LE(this.at - start, 12)
    end.writeUInt32LE(start, 16)
    await this.write(end)
    this.out.end()
    await once(this.out, 'finish')
    return this.at
  }

  /** Given up on: the file closed as it is, for the caller to delete. */
  async abandon(): Promise<void> {
    this.out.destroy()
    await once(this.out, 'close').catch(() => {})
  }
}

export type ZipEntry = {
  name: string
  method: 0 | 8
  crc: number
  csize: number
  usize: number
  offset: number
  nameLength: number
  /** Where its data starts, from its own header. */
  start: number
}

/** What the reader allows, beyond what the format does. */
export type ZipLimits = {
  /** Which names an entry may have; any other refuses the archive. */
  names: RegExp
  /** The most an entry may inflate to, against its compressed size. */
  ratio?: number
  /** The most any one entry may hold, inflated. */
  entryMax?: number
  /** The most all of them together may hold, inflated; unsaid, twenty times the file and 64 MB. */
  totalMax?: number
}

/* A name, and what a directory entry may carry beside it — far past what
   any honest zip writes, and a ceiling on what the directory may say it is. */
const NAME_MAX = 512
const EXTRA_MAX = 1024

export class ZipReader {
  private constructor(
    private readonly path: string,
    private readonly size: number,
    readonly entries: Map<string, ZipEntry>,
    private readonly limits: Required<ZipLimits>,
  ) {}

  static async open(path: string, limits: ZipLimits): Promise<ZipReader> {
    const { size } = await stat(path)
    const all: Required<ZipLimits> = { ratio: 200, entryMax: 0xffff_ffff, totalMax: size * 20 + 64 * 1024 * 1024, ...limits }
    if (size < 22) throw new ZipBad('not a zip')
    const fh = await open(path, 'r')
    try {
      const tailLength = Math.min(size, 22 + 0xffff)
      const tail = Buffer.alloc(tailLength)
      await fh.read(tail, 0, tailLength, size - tailLength)
      let end = -1
      for (let i = tailLength - 22; i >= 0; i--) {
        if (tail.readUInt32LE(i) === 0x06054b50) {
          end = i
          break
        }
      }
      if (end < 0) throw new ZipBad('not a zip')
      const count = tail.readUInt16LE(end + 10)
      const dirSize = tail.readUInt32LE(end + 12)
      const dirAt = tail.readUInt32LE(end + 16)
      if (tail.readUInt16LE(end + 4) !== 0 || tail.readUInt16LE(end + 6) !== 0) throw new ZipBad('split archives are not read')
      if (count === 0xffff || dirSize === 0xffff_ffff || dirAt === 0xffff_ffff) throw new ZipBad('ZIP64 is not read')
      if (dirAt + dirSize > size - tailLength + end) throw new ZipBad('the directory is outside the file')
      if (count > ZIP_MAX_ENTRIES) throw new ZipBad('too many entries')
      /* Asked before a byte is set aside for it: the end record is the
         file's own word, and a directory it says is gigabytes long is not
         one any entry count could need. */
      if (dirSize > count * (46 + NAME_MAX + 2 * EXTRA_MAX)) throw new ZipBad('a directory larger than its entries')
      const dir = Buffer.alloc(dirSize)
      await fh.read(dir, 0, dirSize, dirAt)
      const entries = new Map<string, ZipEntry>()
      let p = 0
      for (let i = 0; i < count; i++) {
        if (p + 46 > dir.length || dir.readUInt32LE(p) !== 0x02014b50) throw new ZipBad('a damaged directory')
        const flags = dir.readUInt16LE(p + 8)
        const method = dir.readUInt16LE(p + 10)
        const crc = dir.readUInt32LE(p + 16)
        const csize = dir.readUInt32LE(p + 20)
        const usize = dir.readUInt32LE(p + 24)
        const n = dir.readUInt16LE(p + 28)
        const m = dir.readUInt16LE(p + 30)
        const k = dir.readUInt16LE(p + 32)
        const offset = dir.readUInt32LE(p + 42)
        if (p + 46 + n + m + k > dir.length) throw new ZipBad('a damaged directory')
        if (n > NAME_MAX || m > EXTRA_MAX || k > EXTRA_MAX) throw new ZipBad('a damaged directory')
        const name = dir.subarray(p + 46, p + 46 + n).toString('utf8')
        p += 46 + n + m + k
        if (name.endsWith('/') && usize === 0) continue // a folder, made by a hand-zipped archive
        if (flags & 0x1) throw new ZipBad('encrypted entries are not read')
        if (method !== 0 && method !== 8) throw new ZipBad('an entry compressed in a way this does not read')
        if (!all.names.test(name)) throw new ZipBad(`an entry this format does not have: ${name.slice(0, 80)}`)
        if (entries.has(name)) throw new ZipBad('an entry twice')
        if (csize === 0xffff_ffff || usize === 0xffff_ffff || offset === 0xffff_ffff) throw new ZipBad('ZIP64 is not read')
        if (offset + 30 + csize > dirAt) throw new ZipBad('an entry outside the file')
        if (usize > all.entryMax) throw new ZipBad('an entry too large')
        if (method === 8 && usize > csize * all.ratio + 1024 * 1024) throw new ZipBad('an entry that inflates too far')
        if (method === 0 && usize !== csize) throw new ZipBad('a damaged entry')
        entries.set(name, { name, method: method as 0 | 8, crc, csize, usize, offset, nameLength: n, start: 0 })
      }
      /*
       * Every entry its own bytes, none inside another's: an archive of five
       * thousand names all pointing at one deflated run is a megabyte that
       * reads as millions of lines. In order of where they start, each one's
       * header, name and data end before the next begins.
       */
      const order = [...entries.values()].sort((x, y) => x.offset - y.offset)
      let total = 0
      /* Each entry's span from its own header, which is what reading it
         goes by: its name as long as the directory says, a sane extra field. */
      const head = Buffer.alloc(30)
      for (const e of order) {
        await fh.read(head, 0, 30, e.offset)
        if (head.readUInt32LE(0) !== 0x04034b50) throw new ZipBad('a damaged entry')
        const localName = head.readUInt16LE(26)
        const localExtra = head.readUInt16LE(28)
        if (localName !== e.nameLength || localExtra > EXTRA_MAX) throw new ZipBad('a damaged entry')
        e.start = e.offset + 30 + localName + localExtra
      }
      for (let i = 0; i < order.length; i++) {
        const e = order[i]!
        const end = e.start + e.csize
        const next = i + 1 < order.length ? order[i + 1]!.offset : dirAt
        if (end > next) throw new ZipBad('entries that overlap')
        total += e.usize
      }
      if (total > all.totalMax) throw new ZipBad('an archive that inflates too far')
      return new ZipReader(path, size, entries, all)
    } finally {
      await fh.close()
    }
  }

  has(name: string): boolean {
    return this.entries.has(name)
  }

  /** An entry's bytes as they inflate, held to what it declared. */
  async stream(name: string): Promise<Readable> {
    const e = this.entries.get(name)
    if (!e) throw new ZipBad(`no ${name}`)
    const start = e.start
    if (start + e.csize > this.size) throw new ZipBad('an entry outside the file')
    const raw = e.csize === 0 ? Readable.from([]) : createReadStream(this.path, { start, end: start + e.csize - 1 })
    const body: Readable = e.method === 8 ? raw.pipe(createInflateRaw()) : raw
    if (e.method === 8) raw.on('error', (err) => body.destroy(err))
    const want = e
    async function* kept(): AsyncGenerator<Buffer> {
      let got = 0
      let crc = 0
      try {
        for await (const chunk of body as AsyncIterable<Buffer>) {
          got += chunk.byteLength
          if (got > want.usize) {
            body.destroy()
            raw.destroy()
            throw new ZipBad('an entry larger than it said')
          }
          crc = crc32(chunk, crc)
          yield chunk
        }
      } catch (e) {
        /* Deflated bytes that do not inflate are a damaged entry, said as one. */
        if (String((e as { code?: unknown }).code ?? '').startsWith('Z_')) throw new ZipBad('a damaged entry')
        throw e
      }
      if (got !== want.usize || crc >>> 0 !== want.crc) throw new ZipBad('a damaged entry')
    }
    return Readable.from(kept(), { objectMode: false })
  }

  /** A small entry, whole — the manifest, the people, a project. */
  async read(name: string, max = 64 * 1024 * 1024): Promise<Buffer> {
    const e = this.entries.get(name)
    if (!e) throw new ZipBad(`no ${name}`)
    if (e.usize > max) throw new ZipBad(`${name} is too large`)
    const parts: Buffer[] = []
    for await (const chunk of await this.stream(name)) parts.push(chunk as Buffer)
    return Buffer.concat(parts)
  }

  async json<T = unknown>(name: string, max?: number): Promise<T> {
    try {
      return JSON.parse((await this.read(name, max)).toString('utf8')) as T
    } catch (e) {
      if (e instanceof ZipBad) throw e
      throw new ZipBad(`${name} is not JSON`)
    }
  }

  /**
   * An entry's records, one a line, numbered from one — an empty line is
   * a record with nothing in it. The first `skip` are passed over by
   * counting newlines in the bytes, never decoded or parsed: a turn taking
   * up a channel of a million lines where it stopped does not read them.
   */
  async *records(
    name: string,
    skip = 0,
    max = 16 * 1024 * 1024,
    /** Inflated bytes this may read, shared with the caller's other reads; it stops when they are spent. */
    budget?: { left: number },
  ): AsyncGenerator<{ at: number; value: unknown }> {
    const decoder = new StringDecoder('utf8')
    let held = ''
    let at = 0
    for await (const piece of await this.stream(name)) {
      if (budget) {
        budget.left -= (piece as Buffer).byteLength
        if (budget.left < 0) return
      }
      let chunk = piece as Buffer
      while (at < skip) {
        const nl = chunk.indexOf(10)
        if (nl < 0) break
        at++
        chunk = chunk.subarray(nl + 1)
      }
      if (at < skip) continue
      held += decoder.write(chunk)
      let nl = held.indexOf('\n')
      while (nl >= 0) {
        const line = held.slice(0, nl)
        held = held.slice(nl + 1)
        at++
        yield { at, value: line.trim() ? parse(name, line) : undefined }
        nl = held.indexOf('\n')
      }
      if (held.length > max) throw new ZipBad(`a line of ${name} is too long`)
    }
    held += decoder.end()
    if (held.trim()) yield { at: at + 1, value: parse(name, held) }
  }

  /** An entry of one JSON value a line, each line at most `max` long. */
  async *lines<T = unknown>(name: string, max = 16 * 1024 * 1024): AsyncGenerator<T> {
    const decoder = new StringDecoder('utf8')
    let held = ''
    for await (const chunk of await this.stream(name)) {
      held += decoder.write(chunk as Buffer)
      let nl = held.indexOf('\n')
      while (nl >= 0) {
        const line = held.slice(0, nl)
        held = held.slice(nl + 1)
        if (line.trim()) yield parse<T>(name, line)
        nl = held.indexOf('\n')
      }
      if (held.length > max) throw new ZipBad(`a line of ${name} is too long`)
    }
    held += decoder.end()
    if (held.trim()) yield parse<T>(name, held)
  }
}

function parse<T>(name: string, line: string): T {
  try {
    return JSON.parse(line) as T
  } catch {
    throw new ZipBad(`a line of ${name} is not JSON`)
  }
}
