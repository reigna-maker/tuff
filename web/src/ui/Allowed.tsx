/**
 * One yes-or-no about a person: what it is, what it means now, and the
 * switch — a row of a panel.
 *
 * The person's page draws what the owner says about somebody with it
 * (`docs/specs/member-rights.md`), and the invitation draws the same words,
 * and the project rights it carries, with it too: one row, so the two
 * places that say what somebody may do read alike.
 */
export function Allowed({
  testId,
  label,
  hint,
  on,
  onChange,
  disabled = false,
}: {
  testId: string
  label: string
  hint: string
  on: boolean
  onChange: (on: boolean) => void
  /** Shown and not for this reader to change: dimmed, and the switch does nothing. */
  disabled?: boolean
}) {
  return (
    <label className={`flex items-center gap-4 px-4 py-3 ${disabled ? 'cursor-default opacity-40' : 'cursor-pointer'}`}>
      <span className="flex min-w-px flex-1 flex-col gap-1">
        <span className="text-base font-medium text-ink">{label}</span>
        <span className="text-sm text-ink-3">{hint}</span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-pressed={on}
        aria-label={label}
        data-testid={testId}
        disabled={disabled}
        onClick={() => onChange(!on)}
        className="relative h-6 w-10 shrink-0 rounded-full transition-colors"
        /* Off is a track you can see and a white knob, as the account's
           switches are: the surface's own grey for both read as switched
           off and greyed out at once, which is "not allowed to touch". */
        style={{ background: on ? 'var(--accent)' : 'color-mix(in oklch, var(--ink) 18%, transparent)' }}
      >
        <span
          className="absolute top-1 left-1 size-4 rounded-full transition-transform"
          style={{
            background: '#fff',
            boxShadow: '0 1px 2px rgb(0 0 0 / 0.2)',
            transform: on ? 'translateX(16px)' : 'none',
          }}
        />
      </button>
    </label>
  )
}
