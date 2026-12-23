import { useEffect, useState } from 'react'
import { api } from '../../data/api.js'
import { type ViewKey, type Views, setViews, viewsIn } from '../../data/compoundViews.js'
import { SectionHead, Panel, Select } from '../kit.jsx'
import { Field } from '../kit/controls.jsx'

/* The views' own names, before a project renames them. */
const OWN: Record<ViewKey, string> = { list: 'List', board: 'Board', timeline: 'Timeline' }
const KEYS: ViewKey[] = ['list', 'board', 'timeline']

/**
 * Compound: the view a project opens on, for everybody, and what each of
 * its views is called — as Asana lets a project set its default view and
 * rename a tab. In the project's Settings beside its week; each change is
 * written at once and shown before the server answers.
 */
export function ViewSettings({
  projectId,
  views: was,
  may,
  onChanged,
}: {
  projectId: string
  views: unknown
  may: boolean
  onChanged: () => Promise<void> | void
}) {
  const [views, setLocal] = useState<Views>(() => viewsIn({ views: was }))
  const [drafts, setDrafts] = useState<Partial<Record<ViewKey, string>>>({})
  const [busy, setBusy] = useState(false)
  /* The project's answer wins whenever no change of ours is on its way. */
  useEffect(() => {
    if (busy) return
    setLocal(viewsIn({ views: was }))
  }, [was, busy])

  const name = (k: ViewKey) => views.names?.[k] ?? OWN[k]

  const save = async (next: Views) => {
    const before = views
    setLocal(next)
    setViews(projectId, next)
    setBusy(true)
    try {
      await api(`/projects/${projectId}`, {
        method: 'PATCH',
        body: JSON.stringify({ views: { default: next.default ?? null, names: next.names ?? {} } }),
      }).catch(() => {
        setLocal(before)
        setViews(projectId, before)
      })
      await onChanged()
    } finally {
      setBusy(false)
    }
  }

  /* A name is kept when the field is left or Enter is pressed; empty is the
     view's own name again. */
  const keepName = (k: ViewKey) => {
    const typed = drafts[k]
    if (typed === undefined) return
    setDrafts(({ [k]: _done, ...rest }) => rest)
    const clean = typed.trim().slice(0, 30)
    if (clean === (views.names?.[k] ?? '')) return
    const names = { ...(views.names ?? {}) }
    if (clean && clean !== OWN[k]) names[k] = clean
    else delete names[k]
    void save({ ...views, names })
  }

  return (
    <section className="flex flex-col gap-3" data-testid="view-settings">
      <SectionHead>Views</SectionHead>
      <Panel>
        <div className="flex min-h-[56px] items-center gap-4 px-4 py-3">
          <span className="flex min-w-px flex-1 flex-col gap-1">
            <span className="text-base text-ink">Opens on</span>
            <span className="text-sm text-ink-3">The view everybody sees first when they open this project.</span>
          </span>
          {may ? (
            <Select
              testId="view-default"
              label="Opens on"
              value={views.default ?? 'list'}
              onPick={(v) => void save({ ...views, default: v === 'list' ? null : (v as ViewKey) })}
              options={KEYS.map((k) => ({ id: k, label: name(k) }))}
            />
          ) : (
            <span className="text-base text-ink-2">{name(views.default ?? 'list')}</span>
          )}
        </div>
        {KEYS.map((k) => (
          <div key={k} className="flex min-h-[56px] items-center gap-4 px-4 py-3">
            <span className="min-w-px flex-1 text-base text-ink">{OWN[k]} is called</span>
            {may ? (
              <Field
                data-testid={`view-name-${k}`}
                aria-label={`${OWN[k]} is called`}
                placeholder={OWN[k]}
                maxLength={30}
                value={drafts[k] ?? views.names?.[k] ?? ''}
                disabled={busy}
                onChange={(e) => {
                  const v = e.currentTarget.value
                  setDrafts((d) => ({ ...d, [k]: v }))
                }}
                onBlur={() => keepName(k)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.currentTarget.blur()
                }}
              />
            ) : (
              <span className="text-base text-ink-2">{name(k)}</span>
            )}
          </div>
        ))}
      </Panel>
    </section>
  )
}
