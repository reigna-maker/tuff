import type { EditorView } from '@tiptap/pm/view'

/*
 * Compound: Enter on an Android phone, taken before the browser acts on it.
 *
 * On Chrome for Android, ProseMirror lets the browser act on Enter and then
 * works out from the page what changed. Inside a numbered or bulleted list
 * that goes wrong: Enter after "1. First" left the list, put an empty line
 * under it, and the next words went in as plain text, not item 2 (reported
 * by a team member on a phone, December 2026). A computer and an iPhone
 * never had it.
 *
 * The browser says what Enter is about to do before it does it, as a
 * `beforeinput` of type `insertParagraph`. Here that is stopped and Enter is
 * run as the editor's own key, the same commands a computer's Enter runs:
 * a new item in a list, out of the list on an empty item, a new line
 * anywhere else. Words still being typed are read into the editor first,
 * so nothing typed is lost to the split.
 */
const android = typeof navigator !== 'undefined' && /Android \d/i.test(navigator.userAgent)

export function androidEnter(view: EditorView, event: Event): boolean {
  const input = event as InputEvent
  if (!android || input.inputType !== 'insertParagraph' || input.isComposing || !view.editable) return false
  /* What the keyboard has put on the page and ProseMirror has not read yet. */
  ;(view as unknown as { domObserver?: { flush?: () => void } }).domObserver?.flush?.()
  /* An Enter as ProseMirror makes one for itself (`keyEvent` in its input). */
  const enter = document.createEvent('Event') as KeyboardEvent & { keyCode: number; key: string; code: string }
  enter.initEvent('keydown', true, true)
  Object.assign(enter, { keyCode: 13, key: 'Enter', code: 'Enter' })
  const taken = view.someProp('handleKeyDown', (f) => f(view, enter))
  if (!taken) return false
  event.preventDefault()
  return true
}
