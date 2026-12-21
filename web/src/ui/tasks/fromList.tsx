import { useState } from 'react'
import { api } from '../../data/api.js'
import { onASharedBoard } from '../../data/sharedBoard.js'
import { TASKS as W } from '../../words/tasks.js'
import { LIST_BYTES, LIST_MOST, mayBeAList, readList, type ListItem, type ReadList } from '../../data/taskList.js'
import { carriesFiles } from '../DropFiles.jsx'
import { Button, Dialog } from '../kit.jsx'
import { Icon } from '../glyphs.jsx'
import { type List } from './model.jsx'

/** What a list needs to say for tasks to be put in it. */
type Where = Pick<List, 'id' | 'name' | 'finishes' | 'intake' | 'icon'>

/**
 * Where done items go: the finishing list that says done, or the first that
 * finishes at all — never Canceled when there is a Done.
 */
export function doneList<L extends Where>(lists: L[]): L | undefined {
  return lists.find((l) => l.finishes && l.icon === 'done') ?? lists.find((l) => l.finishes)
}

/** Where a new task goes when nothing says: the first open list, as the board's + chooses. */
export function firstOpen<L extends Where>(lists: L[]): L | undefined {
  return lists.find((l) => !l.intake && !l.finishes) ?? lists.find((l) => !l.intake) ?? lists[0]
}

/** What a drop on the tasks read: the list, or that the file was too large to read. */
export type Dropped = { read: ReadList; tooLarge: boolean }

/*
 * Whether what is held could be a list. While it is held a browser says
 * only each item's type — a `.md` is often none at all — so anything that
 * is text or says nothing may be one, and a picture or a PDF is not.
 */
const mayHoldAList = (data: DataTransfer) => [...data.items].some((i) => i.kind === 'file' && (i.type === '' || i.type.startsWith('text/')))

/**
 * A list file dropped anywhere on a project's tasks.
 * The ground lights while one is held; let go, the first
 * text file among those dropped is read and handed on, to be asked about.
 * Something that is not a list is refused like a miss anywhere else.
 */
export function useListDrop(maybe: boolean, onDropped: (d: Dropped) => void) {
  const [held, setHeld] = useState(false)
  /* Never on a board read by its link, whoever the screen thinks may make
     tasks there. */
  const on = maybe && !onASharedBoard()
  return {
    held,
    handlers: {
      onDragOver: (e: React.DragEvent) => {
        if (!on || !carriesFiles(e.dataTransfer) || !mayHoldAList(e.dataTransfer)) return
        e.preventDefault()
        e.dataTransfer.dropEffect = 'copy'
        setHeld(true)
      },
      onDragLeave: (e: React.DragEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false)
      },
      onDrop: (e: React.DragEvent) => {
        setHeld(false)
        if (e.defaultPrevented || !on || !carriesFiles(e.dataTransfer)) return
        const file = Array.from(e.dataTransfer.files).find(mayBeAList)
        if (!file) return
        e.preventDefault()
        if (file.size > LIST_BYTES) return onDropped({ read: readList(''), tooLarge: true })
        void file.text().then(
          (text) => onDropped({ read: readList(text), tooLarge: false }),
          () => {},
        )
      },
    },
  }
}

/* The whole line, in the description, when its title had to be cut. */
const bodyOf = (item: ListItem) =>
  item.whole ? { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: item.whole }] }] } : null

/**
 * A list read as tasks, asked about before anything is made.
 *
 * The window says how many, where they go and shows them as they will be
 * made; the press that makes them says so, "Make 7 tasks". Nothing is made
 * by the drop or the paste that opened it.
 *
 * Made one after another through the endpoints every client uses — two at
 * once in one project race for a number — tasks with
 * `POST /projects/:id/tasks` and their parts with `POST /tasks/:id/steps`.
 * Refused partway, it stops and says how far it got; what was made stays.
 */
export function FromList({
  read,
  projectId,
  lists,
  into,
  quiet,
  tooLarge = false,
  onClose,
  onMade,
}: {
  read: ReadList
  /** A file too large to be read, said rather than ignored. */
  tooLarge?: boolean
  projectId: string
  lists: Where[]
  /** The list the tasks go in, or null for the first open one. */
  into: string | null
  /** The quiet button: Cancel, or what the paste offers instead. */
  quiet?: { said: string; testId: string; onPress: () => void }
  onClose: () => void
  /** Once every one is made: the first task's id, for whoever wants to say where. */
  onMade: (first: string | null) => void
}) {
  const [made, setMade] = useState<number | null>(null)
  const [stopped, setStopped] = useState(false)
  const total = read.tasks + read.parts
  const over = total > LIST_MOST
  const target = (into ? lists.find((l) => l.id === into) : undefined) ?? firstOpen(lists)
  const finished = doneList(lists)
  const busy = made !== null && !stopped

  const go = async () => {
    if (busy || over || total === 0) return
    setStopped(false)
    let n = 0
    let first: string | null = null
    setMade(0)
    try {
      for (const item of read.items) {
        const t = await api<{ id: string }>(`/projects/${projectId}/tasks`, {
          method: 'POST',
          body: JSON.stringify({
            title: item.title,
            list_id: item.done && finished ? finished.id : (target?.id ?? null),
            body: bodyOf(item),
          }),
        })
        first ??= t.id
        setMade(++n)
        for (const part of item.parts) {
          await api(`/tasks/${t.id}/steps`, {
            method: 'POST',
            body: JSON.stringify({
              title: part.title,
              ...(part.done && finished ? { list_id: finished.id } : {}),
              ...(part.whole ? { body: bodyOf(part) } : {}),
            }),
          })
          setMade(++n)
        }
      }
    } catch {
      setStopped(true)
      return
    }
    onMade(first)
    onClose()
  }

  return (
    <Dialog
      title={total === 0 ? W.fromAList : W.makeTasksAsk(read.tasks)}
      testId="from-list"
      onClose={onClose}
      footer={
        <div className="flex flex-1 items-center justify-end gap-2">
          {/* In the footer, whose height is fixed, so the count and a
              refusal do not grow the window. The button keeps its words
              while it works: a control does not change size with its state. */}
          <p
            data-from-list-said
            role={stopped ? 'alert' : undefined}
            className={`mr-auto min-w-px truncate text-sm tabular-nums ${stopped ? 'text-danger' : 'text-ink-3'}`}
          >
            {stopped && made !== null ? W.listStopped(made, total) : busy ? W.makingTasks(made, total) : null}
          </p>
          <Button data-testid={quiet?.testId ?? 'from-list-cancel'} disabled={busy} onClick={quiet?.onPress ?? onClose}>
            {quiet?.said ?? W.cancel}
          </Button>
          {/* Nothing to make, no button that offers to. */}
          {total > 0 && (
            <Button tone="primary" data-testid="from-list-make" disabled={busy || over || stopped} onClick={() => void go()}>
              {W.makeTasks(read.tasks)}
            </Button>
          )}
        </div>
      }
    >
      <div className="flex min-h-0 flex-col gap-2 px-4 pt-2 pb-4">
        <p data-from-list-sum className="text-base leading-5 text-ink-2">
          {tooLarge
            ? W.listTooLarge
            : total === 0
              ? W.listEmpty
              : over
                ? W.listTooLong(total, LIST_MOST)
                : W.listSays(read.tasks, read.parts, target?.name ?? '')}
          {!over && read.done > 0 && finished ? ` ${W.tickedGo(finished.name)}` : ''}
        </p>
        {/* The items as they will be made: flat and dense, the way a list
            is drawn — no glass on what is read. */}
        <ul data-from-list-items className="max-h-[320px] overflow-y-auto py-1">
          {read.items.map((item, i) => (
            <li key={i}>
              <Item item={item} />
              {item.parts.length > 0 && (
                <ul className="pl-6">
                  {item.parts.map((part, j) => (
                    <li key={j}>
                      <Item item={part} part />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Dialog>
  )
}

function Item({ item, part = false }: { item: ListItem; part?: boolean }) {
  return (
    <div
      data-from-list-item={part ? 'part' : 'task'}
      data-done={item.done || undefined}
      className="flex min-h-8 items-center gap-2 text-base"
    >
      <span aria-hidden className="flex size-4 shrink-0 items-center justify-center">
        {item.done ? (
          <Icon name="check" size={16} className="text-accent" />
        ) : (
          <span className="block size-3 rounded-full" style={{ boxShadow: 'inset 0 0 0 1px var(--ink-3)' }} />
        )}
      </span>
      <span className={`min-w-px flex-1 truncate ${item.done ? 'text-ink-3' : 'text-ink'}`}>{item.title}</span>
    </div>
  )
}
