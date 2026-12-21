import type { ComponentType } from 'react'
import type { Source } from '../../data/imports.js'
import { IMPORT_FROM as W } from '../../words/importFrom.js'
import { IMPORT_PLANE } from '../../words/importPlane.js'
import { KeyImport, type PanelProps } from './KeyImport.jsx'
import { Plane } from './Plane.jsx'
import { ClickUp } from './ClickUp.jsx'
import { IMPORT_CLICKUP } from '../../words/importClickUp.js'
import { Trello } from './Trello.jsx'
import { IMPORT_TRELLO as T } from '../../words/importTrello.js'
import { Tuff } from './Tuff.jsx'
import { IMPORT_TUFF } from '../../words/workspaceMove.js'

/**
 * Where an import can come from, in the order the pill shows them, each
 * with the panel that starts it.
 * A source is a line here and a panel of its own; the list of imports,
 * how far each has got, its report, Stop and Go on are the screen's
 * (`ImportFrom.tsx`), the same for all.
 */
export type { PanelProps }

export const SOURCES: readonly { key: Source; label: string; panel: ComponentType<PanelProps>; hint: string }[] = [
  { key: 'linear', label: 'Linear', panel: KeyImport, hint: W.linearHint },
  { key: 'jira', label: 'Jira', panel: KeyImport, hint: W.jiraHint },
  { key: 'asana', label: 'Asana', panel: KeyImport, hint: W.asanaHint },
  { key: 'plane', label: 'Plane', panel: Plane, hint: IMPORT_PLANE.hint },
  { key: 'clickup', label: 'ClickUp', panel: ClickUp, hint: IMPORT_CLICKUP.hint },
  { key: 'trello', label: 'Trello', panel: Trello, hint: T.hint },
  /* Another Tuff's export, whole. */
  { key: 'tuff', label: 'Tuff', panel: Tuff, hint: IMPORT_TUFF.hint },
]
