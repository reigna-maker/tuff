import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { deflateRawSync } from 'node:zlib'
import { ZipBad, ZipReader, ZipWriter } from '../src/zip.js'

/* The archive's own zip. No database. */

const NAMES = /^(tuff-export\.json|projects\/x\/tasks\.ndjson|files\/y)$/

test('what is written is read back, line by line and byte for byte', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'zip-'))
  try {
    const w = new ZipWriter(join(dir, 'a.zip'))
    await w.add('tuff-export.json', JSON.stringify({ format: 'tuff-export', é: 'ü' }))
    async function* lines() {
      for (let i = 0; i < 20_000; i++) yield `${JSON.stringify({ i, t: 'x'.repeat(i % 50) })}\n`
    }
    await w.add('projects/x/tasks.ndjson', lines())
    const bytes = new Uint8Array(100_000).map((_, i) => (i * 31) % 251)
    await w.add('files/y', bytes, 1)
    await w.close()

    const r = await ZipReader.open(join(dir, 'a.zip'), { names: NAMES })
    assert.deepEqual(await r.json('tuff-export.json'), { format: 'tuff-export', é: 'ü' })
    let n = 0
    for await (const l of r.lines<{ i: number }>('projects/x/tasks.ndjson')) {
      assert.equal(l.i, n)
      n++
    }
    assert.equal(n, 20_000)
    assert.deepEqual(new Uint8Array(await r.read('files/y')), bytes)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('the system’s own unzip opens it', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'zip-'))
  try {
    const w = new ZipWriter(join(dir, 'a.zip'))
    await w.add('tuff-export.json', '{"a":1}')
    await w.close()
    const { spawnSync } = await import('node:child_process')
    const r = spawnSync('unzip', ['-t', join(dir, 'a.zip')], { encoding: 'utf8' })
    if (r.error) return // no unzip on this machine
    assert.match(r.stdout, /No errors detected/)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

/* A zip by hand, one stored or deflated entry, saying what it likes about its sizes. */
function handMade(name: string, data: Buffer, opts: { method?: 0 | 8; usize?: number; crc?: number } = {}): Buffer {
  const method = opts.method ?? 8
  const body = method === 8 ? deflateRawSync(data) : data
  const fileName = Buffer.from(name)
  const head = Buffer.alloc(30)
  head.writeUInt32LE(0x04034b50, 0)
  head.writeUInt16LE(20, 4)
  head.writeUInt16LE(method, 8)
  head.writeUInt16LE(fileName.length, 26)
  const cd = Buffer.alloc(46)
  cd.writeUInt32LE(0x02014b50, 0)
  cd.writeUInt16LE(20, 6)
  cd.writeUInt16LE(method, 10)
  cd.writeUInt32LE(opts.crc ?? 0, 16)
  cd.writeUInt32LE(body.length, 20)
  cd.writeUInt32LE(opts.usize ?? data.length, 24)
  cd.writeUInt16LE(fileName.length, 28)
  cd.writeUInt32LE(0, 42)
  const local = Buffer.concat([head, fileName, body])
  const dir = Buffer.concat([cd, fileName])
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(1, 8)
  end.writeUInt16LE(1, 10)
  end.writeUInt32LE(dir.length, 12)
  end.writeUInt32LE(local.length, 16)
  return Buffer.concat([local, dir, end])
}

test('a name the format does not have is refused before anything is read', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'zip-'))
  try {
    await writeFile(join(dir, 'b.zip'), handMade('../../etc/passwd', Buffer.from('x')))
    await assert.rejects(ZipReader.open(join(dir, 'b.zip'), { names: NAMES }), ZipBad)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('an entry that inflates past what it declared is refused', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'zip-'))
  try {
    /* A megabyte of zeros saying it is ten bytes. */
    await writeFile(join(dir, 'c.zip'), handMade('files/y', Buffer.alloc(1024 * 1024), { usize: 10 }))
    const r = await ZipReader.open(join(dir, 'c.zip'), { names: NAMES })
    await assert.rejects(r.read('files/y'), ZipBad)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('a bomb is refused from its directory alone', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'zip-'))
  try {
    /* Two hundred megabytes of zeros deflate to a couple of hundred kilobytes. */
    await writeFile(join(dir, 'd.zip'), handMade('files/y', Buffer.alloc(200 * 1024 * 1024)))
    await assert.rejects(ZipReader.open(join(dir, 'd.zip'), { names: NAMES, ratio: 100 }), /inflates too far/)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('a CRC that does not match is refused', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'zip-'))
  try {
    await writeFile(join(dir, 'e.zip'), handMade('files/y', Buffer.from('hello'), { crc: 12345 }))
    const r = await ZipReader.open(join(dir, 'e.zip'), { names: NAMES })
    await assert.rejects(r.read('files/y'), /damaged/)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('something that is not a zip is said to be not a zip', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'zip-'))
  try {
    await writeFile(join(dir, 'f.zip'), 'just some words, not an archive at all')
    await assert.rejects(ZipReader.open(join(dir, 'f.zip'), { names: NAMES }), /not a zip/)
    void readFile
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('a directory larger than its entries could need is refused before it is read', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'zip-'))
  try {
    /* Two megabytes of nothing, and an end record saying one entry has a directory of 1.5 MB. */
    const end = Buffer.alloc(22)
    end.writeUInt32LE(0x06054b50, 0)
    end.writeUInt16LE(1, 8)
    end.writeUInt16LE(1, 10)
    end.writeUInt32LE(1_500_000, 12)
    end.writeUInt32LE(0, 16)
    await writeFile(join(dir, 'g.zip'), Buffer.concat([Buffer.alloc(2 * 1024 * 1024), end]))
    await assert.rejects(ZipReader.open(join(dir, 'g.zip'), { names: NAMES }), /directory larger than its entries/)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('two entries sharing bytes are refused', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'zip-'))
  try {
    const one = handMade('files/y', Buffer.from('the same bytes, twice'))
    /* Its directory entry again under another name, at the same offset. */
    const at = one.readUInt32LE(one.length - 6)
    const size = one.readUInt32LE(one.length - 10)
    const entry = one.subarray(at, at + size)
    const name = Buffer.from('files/z')
    const renamed = Buffer.concat([entry.subarray(0, 28), Buffer.from([name.length, 0]), entry.subarray(30, 46), name])
    const end = Buffer.alloc(22)
    end.writeUInt32LE(0x06054b50, 0)
    end.writeUInt16LE(2, 8)
    end.writeUInt16LE(2, 10)
    end.writeUInt32LE(entry.length + renamed.length, 12)
    end.writeUInt32LE(at, 16)
    await writeFile(join(dir, 'h.zip'), Buffer.concat([one.subarray(0, at), entry, renamed, end]))
    await assert.rejects(ZipReader.open(join(dir, 'h.zip'), { names: /^files\/[yz]$/ }), /overlap/)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('an entry whose own header names it otherwise than the directory is refused', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'zip-'))
  try {
    const one = handMade('files/y', Buffer.from('words'))
    /* The local header says its name is longer, so its data would start elsewhere. */
    one.writeUInt16LE(one.readUInt16LE(26) + 5, 26)
    await writeFile(join(dir, 'i.zip'), one)
    await assert.rejects(ZipReader.open(join(dir, 'i.zip'), { names: NAMES }), /damaged entry/)
    /* And an extra field past what any honest zip writes. */
    const two = handMade('files/y', Buffer.from('words'))
    two.writeUInt16LE(5000, 28)
    await writeFile(join(dir, 'j.zip'), two)
    await assert.rejects(ZipReader.open(join(dir, 'j.zip'), { names: NAMES }), /damaged entry/)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('records are counted past without being read, and numbered from one', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'zip-'))
  try {
    const w = new ZipWriter(join(dir, 'k.zip'))
    await w.add('projects/x/tasks.ndjson', `${Array.from({ length: 10 }, (_, i) => JSON.stringify({ i })).join('\n')}\n`)
    await w.close()
    const r = await ZipReader.open(join(dir, 'k.zip'), { names: NAMES })
    const seen: { at: number; value: unknown }[] = []
    for await (const x of r.records('projects/x/tasks.ndjson', 7)) seen.push(x)
    assert.deepEqual(seen, [
      { at: 8, value: { i: 7 } },
      { at: 9, value: { i: 8 } },
      { at: 10, value: { i: 9 } },
    ])
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
