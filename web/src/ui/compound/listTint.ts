import { markColor } from '../kit/marks.jsx'

/*
 * Compound: a list nobody gave a colour takes one by its place in the
 * project, so sections and board columns tell apart at a glance. The same
 * place gives the same colour in the list and on the board. Lilac, Peach,
 * Lime, sky, mint, rose, teal, coral, iris: grey is left out, as it is the
 * colour of nothing chosen. A colour somebody picked is always kept.
 */
const AUTO = [7, 1, 2, 5, 3, 8, 4, 0, 6]

export function listTint(l: { icon: string | null; color?: string | null | undefined }, at: number): string {
  const chosen = markColor(l.icon, l.color)
  if (chosen !== 'var(--n-6)' || at < 0) return chosen
  return `var(--tint-${AUTO[at % AUTO.length]})`
}
