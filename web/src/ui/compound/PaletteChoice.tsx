import { useState } from 'react'
import { PALETTES, readPalette, writePalette, type Palette } from '../../data/compoundPalette.js'
import { Panel, SectionHead } from '../kit.jsx'
import { Line } from '../account/line.jsx'

/**
 * Compound: this workspace's colour, under Appearance — a row of swatches,
 * each the workspace's ground with its accent on it, as Slack shows its
 * themes. Changed at once, nothing to save (`data/compoundPalette.ts`).
 */
export function PaletteChoice() {
  const [palette, setPalette] = useState<Palette>(readPalette)
  return (
    <section className="mt-9 flex flex-col gap-3" data-testid="palette">
      <SectionHead>Workspace colour</SectionHead>
      <Panel>
        <Line label="Colour" hint="How this workspace looks on this device, in the dark theme. Each workspace keeps its own." wrap>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Workspace colour">
            {PALETTES.map((p) => {
              const on = p.key === palette
              return (
                <button
                  key={p.key}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  data-testid={`palette-${p.key}`}
                  onClick={() => {
                    setPalette(p.key)
                    writePalette(p.key)
                  }}
                  className="flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-sm font-medium transition-[box-shadow,transform] active:scale-[0.97]"
                  style={{
                    background: 'var(--sunken)',
                    color: on ? 'var(--ink)' : 'var(--ink-2)',
                    boxShadow: on ? `inset 0 0 0 2px ${p.accent}` : 'inset 0 0 0 1px var(--line)',
                  }}
                >
                  <span
                    aria-hidden
                    className="flex size-6 items-center justify-center rounded-full"
                    style={{ background: p.swatch, boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / 0.15)' }}
                  >
                    <span className="size-2.5 rounded-full" style={{ background: p.accent }} />
                  </span>
                  {p.label}
                </button>
              )
            })}
          </div>
        </Line>
      </Panel>
    </section>
  )
}
