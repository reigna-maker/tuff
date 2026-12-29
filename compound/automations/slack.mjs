// Slack, for Automations: a line in a channel, a direct message to a person.
//
// With the Compound Slack app's own bot token (SLACK_BOT_TOKEN, the "Bot
// User OAuth Token" on the app's OAuth & Permissions page). The app needs
// chat:write and chat:write.public (a public channel without joining it),
// channels:read and groups:read (to find a channel by its name), users:read
// (to find a person by their name) and im:write (to open a direct message).
// A private channel needs the app added to it once: /invite @Compound.

/* Slack's address; another only for trying it against a stand-in. */
const API = (process.env.SLACK_API ?? 'https://slack.com/api').replace(/\/+$/, '')

export class Slack {
  constructor(token, { fetchImpl = fetch } = {}) {
    this.token = token
    this.fetch = fetchImpl
    this.channels = null // name → id, read once, then again when one is not found
    this.people = null // [{ id, names: [..] }]
  }

  async call(method, body) {
    const res = await this.fetch(`${API}/${method}`, {
      method: 'POST',
      headers: { authorization: `Bearer ${this.token}`, 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify(body ?? {}),
      signal: AbortSignal.timeout(20_000),
    })
    const data = await res.json().catch(() => ({}))
    if (!data.ok) {
      const err = new Error(`Slack ${method} → ${data.error ?? res.status}${data.needed ? ` (needs ${data.needed})` : ''}`)
      err.code = data.error
      throw err
    }
    return data
  }

  async readChannels() {
    const map = new Map()
    let cursor
    for (let page = 0; page < 20; page++) {
      const d = await this.call('conversations.list', {
        types: 'public_channel,private_channel',
        exclude_archived: true,
        limit: 200,
        ...(cursor ? { cursor } : {}),
      })
      for (const c of d.channels ?? []) map.set(String(c.name).toLowerCase(), c.id)
      cursor = d.response_metadata?.next_cursor
      if (!cursor) break
    }
    this.channels = map
  }

  /** A channel's id from its name, with or without the #. */
  async channelId(name) {
    const n = String(name).trim().replace(/^#/, '').toLowerCase()
    if (/^[CG][A-Z0-9]{6,}$/.test(String(name).trim())) return String(name).trim()
    if (!this.channels) await this.readChannels()
    if (!this.channels.has(n)) await this.readChannels() // made since the last look
    return this.channels.get(n) ?? null
  }

  async post(channel, text) {
    const id = await this.channelId(channel)
    if (!id) throw new Error(`no Slack channel called #${String(channel).replace(/^#/, '')} that the app can see`)
    try {
      return await this.call('chat.postMessage', { channel: id, text, unfurl_links: false, unfurl_media: false })
    } catch (e) {
      // A private channel the app is not in yet: say how, rather than fail quietly.
      if (e.code === 'not_in_channel') throw new Error(`the Compound app isn't in #${channel}: type /invite @Compound there once`)
      throw e
    }
  }

  async readPeople() {
    const out = []
    let cursor
    for (let page = 0; page < 20; page++) {
      const d = await this.call('users.list', { limit: 200, ...(cursor ? { cursor } : {}) })
      for (const m of d.members ?? []) {
        if (m.deleted || m.is_bot || m.id === 'USLACKBOT') continue
        const names = [m.real_name, m.profile?.real_name, m.profile?.display_name, m.name]
          .filter(Boolean)
          .map((x) => String(x).trim().toLowerCase())
        out.push({ id: m.id, names })
      }
      cursor = d.response_metadata?.next_cursor
      if (!cursor) break
    }
    this.people = out
  }

  /**
   * A Compound person's Slack id: from `known` (name → Slack id, from
   * rules.json's "slack_people") first, else the one Slack member whose
   * name is the same. Null when there is none, or more than one.
   */
  async personId(name, known = {}) {
    const n = String(name ?? '').trim().toLowerCase()
    if (!n) return null
    for (const [k, v] of Object.entries(known)) if (k.trim().toLowerCase() === n) return String(v)
    if (!this.people) await this.readPeople()
    const hits = this.people.filter((p) => p.names.includes(n))
    return hits.length === 1 ? hits[0].id : null
  }

  async dm(userId, text) {
    const open = await this.call('conversations.open', { users: userId })
    return this.call('chat.postMessage', { channel: open.channel.id, text, unfurl_links: false, unfurl_media: false })
  }
}
