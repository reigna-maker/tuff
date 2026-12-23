/**
 * Compound: a workspace's colour, as Slack lets each workspace wear its own
 * theme — Night purple, Ocean blue, Forest green and the rest, drawn by
 * `compound/theme.css` from `data-palette` on the page's root.
 *
 * Chosen in Settings › Preferences, for the workspace that is open, and kept
 * on this device beside the light or dark choice (`data/theme.ts`), so each
 * workspace can look different and nobody else's screen changes. The page
 * puts it on before anything is drawn (`compound/brand.mjs` writes that
 * into index.html); this puts it on again when it is chosen.
 */
export type Palette = 'night' | 'ocean' | 'forest' | 'ember' | 'rose' | 'graphite'

export const PALETTES: { key: Palette; label: string; swatch: string; accent: string }[] = [
  { key: 'night', label: 'Night', swatch: '#1b1628', accent: '#c7b8ff' },
  { key: 'ocean', label: 'Ocean', swatch: '#141b2c', accent: '#8cbcff' },
  { key: 'forest', label: 'Forest', swatch: '#142019', accent: '#8edc9a' },
  { key: 'ember', label: 'Ember', swatch: '#221813', accent: '#ffb899' },
  { key: 'rose', label: 'Rose', swatch: '#22141d', accent: '#ff9fc6' },
  { key: 'graphite', label: 'Graphite', swatch: '#1f1f23', accent: '#c7b8ff' },
]

const KEY = 'compound-palette:'

/* The workspace open: the first part of the address, as the app writes it. */
const here = (): string => location.pathname.split('/')[1] ?? ''

export function readPalette(): Palette {
  try {
    const v = localStorage.getItem(KEY + here())
    return PALETTES.some((p) => p.key === v) ? (v as Palette) : 'night'
  } catch {
    return 'night'
  }
}

export function writePalette(p: Palette): void {
  try {
    if (p === 'night') localStorage.removeItem(KEY + here())
    else localStorage.setItem(KEY + here(), p)
  } catch {
    /* Kept for this visit only. */
  }
  applyPalette(p)
}

export function applyPalette(p: Palette = readPalette()): void {
  if (p === 'night') delete document.documentElement.dataset.palette
  else document.documentElement.dataset.palette = p
}
