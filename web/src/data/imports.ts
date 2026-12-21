/**
 * The person's imports, as `GET /api/import/linear` answers them.
 */
export type Source = 'linear' | 'jira' | 'asana' | 'plane' | 'clickup' | 'trello' | 'notion' | 'confluence' | 'tuff'

export const NAME: Record<Source, string> = {
  linear: 'Linear',
  jira: 'Jira',
  asana: 'Asana',
  plane: 'Plane',
  clickup: 'ClickUp',
  trello: 'Trello',
  notion: 'Notion',
  confluence: 'Confluence',
  tuff: 'Tuff',
}

/** Read in this browser from an export the person chose: no key, no worker. */
export const fromFile = (s: Source): boolean => s === 'trello' || s === 'notion'

export type Team = { id: string; key: string; name: string; issues: number }

export type Import = {
  id: string
  source: Source
  teams: Team[]
  progress: Record<string, { project_id?: string; issues?: number; reading?: number; done?: boolean }>
  state: 'running' | 'done' | 'failed'
  error: string | null
  report?: Record<string, number>
  options?: { attachments?: boolean; archived?: boolean }
  paused?: boolean
  /** Numbers a task here already had, so those tasks stayed behind. */
  taken?: number[]
  /** Who's who, for going on with the same file. */
  people?: Record<string, string>
  /** Started by this person; an owner also sees another's running one, to stop it. */
  mine?: boolean
}

/** Every source's, from its own door: `/import/linear` keeps the three the apps decode. */
export const IMPORTS = '/import'
