import type { ComponentType, ReactNode } from 'react'
import type { RunnerPresence } from '@tracker/shared-schema'
import type { Route } from './data/route.js'

/*
 * What a web edition says.
 *
 * `edition.tsx` is the service's and draws what `cloud/` holds: the site
 * and its pages, the plans and every way up one, the operators' screen and
 * its door. The mirror copies `edition.community.tsx` over it, and that one
 * draws none of them: `/` is the app's own sign-in, nothing says a price or
 * a plan, and nobody runs the product but the server's owner. The core asks
 * this shape and never imports `cloud/` itself, so what only the service
 * says is absent from the edition's code rather than switched off in it.
 */

/** What of `/api/me` the edition reads to decide whether to offer a way up. */
export type AskedMe = {
  plan?: string
  can?: readonly string[]
  workspace?: { slug: string }
}

/**
 * The edition's front door — what `main.tsx` asks before anything else:
 * whether an address is one of the site's pages, and what the site keeps
 * as the page loads. Its own file (`edition.front.tsx`), apart from
 * `edition.tsx`, because `edition.tsx` carries the plans and the
 * operators' screen into whatever imports it, and the landing — read on
 * phones by people who have no account — was downloading all of that, and
 * the app with it, before it could answer a tap.
 */
export type WebFront = {
  /**
   * The page at an address before the app, or null for the app. `path` is
   * the address without its `/fr`; `signedIn` whether this browser holds a
   * session.
   */
  page(path: string, signedIn: boolean): ReactNode | null
  /** Once, as the page loads: what the site keeps or counts before the app. */
  boot(path: string, signedIn: boolean): void
  /**
   * Once, before the app is drawn at a screen's address: when this browser
   * chose to open Tuff's links in the Mac app, the address handed to it and
   * the page that says so, holding the app for a press that stays here.
   * Null to draw the app.
   * `warm` fetches the app's files ahead of that press.
   */
  away(at: Location, app: ReactNode, warm: () => void): ReactNode | null
}

export type WebEdition = {
  /** Once signed in, before the app is drawn: true when the browser is leaving (to pay). */
  beforeApp(can: readonly string[]): Promise<boolean>
  /** Where to go after signing in, when the edition kept somewhere: a board to save, a code to apply. */
  returnTo(): string | null
  /**
   * What a new workspace holds before it is upgraded, for inviting into it:
   * how many, the line past that with the way up, and what a refused
   * invitation may have met. Null for no ceiling.
   */
  newWorkspaceCeiling: { people: number; Over: ComponentType<{ slug: string; left: number }>; refused: string } | null
  /** A workspace's plan by the name a person reads, from its row in the switcher; null where it says none. */
  planOf: ((w: { id: string }) => string | null) | null
  /** The bar's way up a plan, for whoever pays; drawn on a wide screen only. */
  BarUpgrade: ComponentType<{ me: AskedMe }> | null
  /** The way up beside an invitation the workspace was full for, to its owner. */
  InviteFull: ComponentType | null
  /** The plus's agents tab where the plan holds agents back: whether it does for this person, and what it says instead. */
  agentsLocked: { when(me: AskedMe): { to?: string } | null; Body: ComponentType<{ to?: string }> } | null
  /** A project's feedback page where the plan does not have one. */
  FeedbackLocked: ComponentType<{ owner: boolean }> | null
  /** The account's tokens where the plan holds agents back; `onSettings` for whoever may change it. */
  TokensLocked: ComponentType<{ onSettings?: () => void }> | null
  /** The workspace's plan, in its settings. */
  Plan: ComponentType | null
  /** The workspace's own domain, in its settings, for its owner. */
  Domain: ComponentType<{
    look: { id: string; brand?: import('@tracker/shared-schema').Brand | null | undefined }
    /** What it shows changed what `/api/me` says — a domain that stopped,
        connected again or removed — so the dot on Settings is asked again. */
    onChanged?: () => void
  }> | null
  /** The settings' lines that say more where there are plans: what a new owner takes on, and that deleting cancels what is paid for. */
  settingsSays: { newOwnerTakes: string; paidCancelled: string } | null
  /** What a provider's sign-in came back saying that only the service says, or null. */
  trouble(said: string): string | null
  /** An audit log line only the service writes, by its kind and who did it, or null. */
  auditLine(kind: string, who: string): string | null
  /**
   * The people who run the product: their door's
   * name, who may open it, the screen at `/admin` (the rest of its address
   * as `path`), and what deleting an account is refused for when they are
   * one. Null where nobody runs it but the server's owner.
   */
  admin: {
    label: string
    may(can: readonly string[]): boolean
    Screen: ComponentType<{ path?: string; onGo: (to: Route) => void }>
    refusal(why: string): string | null
  } | null
  /** What the workspace's settings read ahead, beside the core's. */
  settingsReads(can: readonly string[]): string[]
  /**
   * The service's own names — where people write for help, and the domain
   * its letters come from. Null on your own server, which is nobody's but
   * its owner's: a screen says to ask the owner, and an inbox is opened
   * without looking for the service's letters.
   */
  vendor: { support: string; mailDomain: string } | null
  /**
   * The Mac app, which speaks to usetuff.com
   * alone. Its pieces of the page: each does nothing, and draws nothing,
   * where the page is not inside the app. Null on your own server.
   */
  desktop: {
    /** Whether this page is inside the Mac app. */
    here(): boolean
    /** Once the app is drawn: its doors wired — a notification pressed, the new-task key, the sidebar button — and this Mac a device. Answers how to undo it. */
    start(app: { open(path: string): void; newTask(): void; toggleSidebar(typed: boolean): void }): () => void
    /** The number on the Dock icon. */
    badge(count: number): void
    /** A provider's sign-in, done in the person's own browser; the session the app traded, or why not. */
    signIn(provider: 'google' | 'apple' | 'github'): Promise<{ ok: true; session: unknown } | { ok: false; reason: string }>
    /** The second factor for the sign-in the app is holding. */
    signInCode(code: string): Promise<{ ok: true; session: unknown } | { ok: false; reason: string }>
    /** Waiting for the browser given up. */
    cancelSignIn(): void
    /** The sign-in screen while the browser has it. */
    Waiting: ComponentType<{ onCancel: () => void }>
    /** `/signin?app_client=desktop` in a browser: the way back to the app once the person types the code it shows, never a trade. */
    BackToApp: ComponentType<{ handoff: string }>
    /** Run on this Mac, beside a runner agent's token. */
    RunHere: ComponentType<{
      agentId: string
      name: string
      token: string
      /** The CLI the agent is set to run, which the card picks again once it runs here. */
      cli?: string | null | undefined
      /** The agent's CLI was changed from the card. */
      onCliChanged?: (() => void) | undefined
    }>
    /**
     * Running on this Mac, and the press that stops it. Given the server's
     * line (`status`) and what it is about (`runner`), it draws the line
     * too — above the card only when the two disagree, alone when the
     * agent is not on this Mac.
     */
    RunningHere: ComponentType<{
      agentId: string
      /** The CLI the agent is set to run, which the card names. */
      cli?: string | null | undefined
      onStopped?: () => void
      runner?: RunnerPresence | null | undefined
      status?: ReactNode
    }>
    /** A runner agent's folders on this Mac, under Runtime. Kept by the app, never sent to the server. */
    Folders: ComponentType<{ agentId: string }>
    /**
     * Whether this agent runs commands without asking on this Mac, as the
     * app says (`runners.trusted`): null in a browser, for an agent with no
     * runner here, or before the app has said. A hook.
     */
    useTrusted(agentId: string): boolean | null
    /** Account → Notifications in the app, in place of the browser's push. */
    ThisMac: ComponentType<{ unread: () => Promise<number> }>
    /** Account in the app: the see-through frame, on this Mac. */
    MacLook: ComponentType
    /** Account, in a browser on a Mac: whether links to Tuff open in the app. Draws nothing anywhere else. */
    OpenLinks: ComponentType
    /** What the sign-in says only in the app. */
    say: { busy: string; cancel: string }
  } | null
  /** Whether help (`/help`) and the legal pages (`/terms`, `/privacy`) are here to link to. */
  help: boolean
  legal: boolean
  /**
   * Whether the sidebar asks, once, for a star on GitHub — the open-source
   * edition only, never the service:
   */
  star: boolean
}
