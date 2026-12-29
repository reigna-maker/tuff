// Compound's REST API, as the Automations agent.
//
// Every call goes through the same routes, rights and limits as a person's:
// the agent can only touch the projects it was added to, and everything it
// does shows in Activity under its name.

export class Api {
  constructor(base, token, { fetchImpl = fetch } = {}) {
    this.base = base.replace(/\/+$/, '')
    this.token = token
    this.fetch = fetchImpl
  }

  async call(path, { method = 'GET', body } = {}) {
    const res = await this.fetch(`${this.base}${path}`, {
      method,
      headers: {
        authorization: `Bearer ${this.token}`,
        'x-api-version': '1',
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(20_000),
    })
    const text = await res.text()
    let data = {}
    try {
      data = text ? JSON.parse(text) : {}
    } catch {
      data = { raw: text.slice(0, 200) }
    }
    if (!res.ok) {
      const code = data?.error?.code ?? res.status
      const err = new Error(`${method} ${path} → ${code}${data?.error?.message ? `: ${data.error.message}` : ''}`)
      err.status = res.status
      err.code = code
      throw err
    }
    return data
  }

  me() {
    return this.call('/api/me')
  }
  /** The workspace this token works in: its name and the slug its links use. */
  workspace() {
    return this.call('/api/workspaces').then((d) => {
      const all = d.workspaces ?? []
      return all.find((w) => w.id === d.current) ?? (all.length === 1 ? all[0] : null)
    })
  }
  /** Top-level tasks on some days (from a task's start to its due date), a page at a time. */
  tasksOnDays(projectId, from, to, cursor) {
    const q = new URLSearchParams({ from, to, limit: '200', ...(cursor ? { cursor } : {}) })
    return this.call(`/api/projects/${projectId}/tasks?${q}`)
  }
  projects() {
    return this.call('/api/projects').then((d) => d.projects ?? [])
  }
  lists(projectId) {
    return this.call(`/api/projects/${projectId}/lists`).then((d) => d.lists ?? [])
  }
  members(projectId) {
    return this.call(`/api/projects/${projectId}/members`).then((d) => d.members ?? [])
  }
  labels(projectId) {
    return this.call(`/api/projects/${projectId}/labels`).then((d) => d.labels ?? [])
  }
  activity(projectId, cursor) {
    const q = new URLSearchParams({ project: projectId, ...(cursor ? { cursor } : {}) })
    return this.call(`/api/activity?${q}`)
  }
  task(id) {
    return this.call(`/api/tasks/${id}`).then((d) => d.task)
  }
  /** The task with its subtasks (`steps`, each with `done_at`). */
  taskWithSteps(id) {
    return this.call(`/api/tasks/${id}`).then((d) => ({ ...d.task, steps: d.steps ?? [] }))
  }
  addSubtask(taskId, title) {
    return this.call(`/api/tasks/${taskId}/steps`, { method: 'POST', body: { title } })
  }
  changeTask(id, change) {
    return this.call(`/api/tasks/${id}`, { method: 'PATCH', body: change })
  }
  comment(taskId, doc) {
    return this.call(`/api/tasks/${taskId}/comments`, { method: 'POST', body: { body: doc } })
  }
  copyTask(taskId, projectId, listId) {
    return this.call(`/api/tasks/${taskId}/copy`, {
      method: 'POST',
      body: { project_id: projectId, ...(listId ? { list_id: listId } : {}) },
    })
  }
  conversations() {
    return this.call('/api/conversations').then((d) => d.conversations ?? [])
  }
  message(conversationId, doc) {
    return this.call(`/api/conversations/${conversationId}/messages`, { method: 'POST', body: { body: doc } })
  }
}
