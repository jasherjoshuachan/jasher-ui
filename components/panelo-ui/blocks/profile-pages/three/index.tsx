'use client'

import { useCallback, useEffect, useId, useState, type DragEvent, type KeyboardEvent, type ReactNode } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, ClipboardPlus, CopyCheck, Globe, GripVertical, Link, MailPlus, MoreVertical, Pen, Phone, Plus, Users, Video2 } from '@keyline-icons/react'

import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/panelo-ui/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/panelo-ui/ui/tooltip'
import { cn } from '@/components/panelo-ui/lib/utils'

import { activity as seedActivity, calls, company, contact as seedContact, type Contact, deals, emails, focusRing, KINDS, LISTS, stamp, type Status, type Task, tasks as seedTasks } from './data'
import { type Compose, ComposeDialog, type Composed, EditDialog } from './dialogs'
import { CompanyMark, CopyIcon, Field, ghost, More, outline, panel, primary, SocialMark, square, Tag, tray, useCopy, useToast } from './parts'
import { KIND_ICON, Records, type Tab } from './records'

/* -------------------------------------------------------------------------- */
/*  Contact record (profile-pages/three): one person in a CRM. A breadcrumb    */
/*  bar, the person with their actions, then three columns: contact and about */
/*  panels, the history (activity, tasks, calls, deals, email) and the         */
/*  company. Side panels reorder by drag or arrow keys. At 1280px and up the   */
/*  page is one screen tall and each column scrolls on its own. No app shell:  */
/*  drop it into a route.                                                      */
/* -------------------------------------------------------------------------- */

export { Records, KIND_ICON } from './records'
export type { Tab, RecordsProps } from './records'
export { ComposeDialog, EditDialog } from './dialogs'
export type { Compose, Composed } from './dialogs'
export { card, cardTitle, Field, ghost, More, outline, panel, primary, raise, square, Tag, Tile, tone, tray, useToast } from './parts'
export * from './data'

/**
 * The page's one accent, a periwinkle indigo mixed from the theme's blue and violet tones so it follows the theme. The filled button
 * takes it deepened in dark mode so white text keeps 4.5:1.
 */
const palette =
    '[--ct-accent:color-mix(in_oklab,color-mix(in_oklab,var(--tone-blue-solid),var(--tone-violet-solid))_70%,var(--tone-violet-fg))] [--ct-fill:var(--ct-accent)] [--ct-accent-soft:color-mix(in_oklab,var(--ct-accent)_55%,var(--background))] dark:[--ct-accent:color-mix(in_oklab,var(--tone-blue-solid)_70%,var(--tone-violet-solid))] dark:[--ct-fill:color-mix(in_oklab,var(--ct-accent)_76%,black)]'

type PanelId = 'contact' | 'about' | 'company'
type Column = 'start' | 'end'
type Layout = Record<Column, PanelId[]>
const TITLES: Record<PanelId, string> = { contact: 'Contact information', about: 'About', company: 'Company information' }

export default function ContactPage() {
    const [person, setPerson] = useState<Contact>(seedContact)
    const [log, setLog] = useState(seedActivity)
    const [taskList, setTasks] = useState<Task[]>(seedTasks)
    const [tab, setTab] = useState<Tab>('activity')
    const [flash, setFlash] = useState<string | null>(null)
    const [compose, setCompose] = useState<Compose | null>(null)
    const [editing, setEditing] = useState(false)
    const [lists, setLists] = useState<string[]>([])
    const [archived, setArchived] = useState(false)
    const [layout, setLayout] = useState<Layout>({ start: ['contact', 'about'], end: ['company'] })
    const [drag, setDrag] = useState<PanelId | null>(null)
    const [announce, setAnnounce] = useState('')
    const { notify, element: toaster } = useToast()
    const first = person.name.split(' ')[0]

    useEffect(() => {
        if (!flash) return
        const t = window.setTimeout(() => setFlash(null), 1400)
        return () => window.clearTimeout(t)
    }, [flash])

    const composed = (item: Composed) => {
        const id = `n${Date.now()}`
        if (item.mode === 'task') {
            setTasks((list) => [{ id, kind: item.kind, title: item.title, at: stamp(item.due), text: item.text, status: 'Todo', priority: item.priority }, ...list])
            if (tab !== 'activity') setTab('tasks')
            notify(`Task added for ${first}`, () => setTasks((list) => list.filter((t) => t.id !== id)))
        } else {
            setLog((list) => [{ id, kind: item.kind, at: stamp(item.due), text: item.text }, ...list])
            setTab('activity')
            notify(`${KINDS[item.kind].label} logged`, () => setLog((list) => list.filter((a) => a.id !== id)))
        }
        setFlash(id)
    }

    const setStatus = (id: string, status: Status) => {
        const before = taskList.find((t) => t.id === id)
        if (!before || before.status === status) return
        setTasks((list) => list.map((t) => (t.id === id ? { ...t, status } : t)))
        notify(`${before.title} · ${status}`, () => setTasks((list) => list.map((t) => (t.id === id ? before : t))))
    }

    /** Move a panel to `index` in `column` (index counts the column without the panel). */
    const move = useCallback((id: PanelId, column: Column, index: number) => {
        setLayout((l) => {
            const next: Layout = { start: l.start.filter((p) => p !== id), end: l.end.filter((p) => p !== id) }
            const at = Math.max(0, Math.min(index, next[column].length))
            next[column] = [...next[column].slice(0, at), id, ...next[column].slice(at)]
            setAnnounce(`${TITLES[id]} moved to the ${column === 'start' ? 'first' : 'last'} column, position ${at + 1} of ${next[column].length}.`)
            return next
        })
    }, [])

    const body: Record<PanelId, { body: ReactNode; action?: ReactNode }> = {
        contact: { body: <ContactFields person={person} /> },
        about: { body: <AboutFields person={person} /> },
        company: {
            body: <CompanyFields notify={notify} />,
            action: (
                <a href="#company" aria-label={`Open ${company.name}`} className={cn(ghost, 'ms-auto -me-1 [&_svg]:size-[18px]')}>
                    <ArrowUpRight aria-hidden className="rtl:-scale-x-100" />
                </a>
            ),
        },
    }

    return (
        <div className={cn('relative flex min-h-svh flex-col bg-background font-sans text-foreground antialiased xl:h-svh xl:overflow-hidden', palette)}>
            <TopBar onCompose={setCompose} />

            <main className="flex min-h-0 flex-1 flex-col gap-5 px-4 pt-5 pb-7 sm:px-6">
                <PersonHeader
                    person={person}
                    archived={archived}
                    lists={lists}
                    onCompose={setCompose}
                    onEdit={() => setEditing(true)}
                    onLists={(name, on) => {
                        setLists((l) => (on ? [...l, name] : l.filter((x) => x !== name)))
                        notify(on ? `Added to ${name}` : `Removed from ${name}`)
                    }}
                    onArchive={() => {
                        setArchived(true)
                        notify(`${first} archived`, () => setArchived(false))
                    }}
                    notify={notify}
                />

                <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] xl:grid-cols-[minmax(0,376fr)_minmax(0,628fr)_minmax(0,376fr)] xl:grid-rows-1">
                    <PanelColumn column="start" layout={layout} drag={drag} onDrag={setDrag} move={move} body={body} />
                    <Records tab={tab} onTab={setTab} log={log} tasks={taskList} calls={calls} deals={deals} emails={emails} flash={flash} onStatus={setStatus} className="lg:row-span-2 xl:row-span-1" />
                    <PanelColumn column="end" layout={layout} drag={drag} onDrag={setDrag} move={move} body={body} />
                </div>
            </main>

            <ComposeDialog compose={compose} first={first} onOpenChange={(open) => !open && setCompose(null)} onDone={composed} />
            <EditDialog
                open={editing}
                contact={person}
                onOpenChange={setEditing}
                onSave={(next) => {
                    const before = person
                    setPerson((p) => ({ ...p, ...next }))
                    notify('Contact saved', () => setPerson(before))
                }}
            />
            <p aria-live="polite" className="sr-only">
                {announce}
            </p>
            {toaster}
        </div>
    )
}

/* --------------------------------- Top bar --------------------------------- */

const COMPOSE: { label: string; compose: Compose }[] = [
    { label: 'Task', compose: { mode: 'task', kind: 'follow-up' } },
    { label: 'Call log', compose: { mode: 'log', kind: 'call' } },
    { label: 'Meeting', compose: { mode: 'log', kind: 'meeting' } },
    { label: 'Note', compose: { mode: 'log', kind: 'note' } },
]

function TopBar({ onCompose }: { onCompose: (c: Compose) => void }) {
    return (
        <header className="mx-4 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border/70 sm:mx-6 sm:h-20 sm:pb-2">
            <div className="flex min-w-0 items-center">
                <a href="#contacts" aria-label="Back to contacts" className={ghost}>
                    <ChevronLeft aria-hidden className="rtl:-scale-x-100" />
                </a>
                <button type="button" disabled aria-label="Forward" className={ghost}>
                    <ChevronRight aria-hidden className="rtl:-scale-x-100" />
                </button>
                <nav aria-label="Breadcrumb" className="ms-3 min-w-0 text-[16px]">
                    <ol className="flex items-center gap-3">
                        <li className="max-sm:hidden">
                            <a href="#contacts" className={cn('flex items-center gap-1.5 rounded text-muted-foreground transition-colors duration-150 hover:text-foreground', focusRing)}>
                                <Users aria-hidden className="size-5 stroke-[1.5]" />
                                Contacts
                            </a>
                        </li>
                        <li aria-hidden className="text-muted-foreground/60 max-sm:hidden">
                            /
                        </li>
                        <li aria-current="page" className="truncate text-foreground/90">
                            Contact Details
                        </li>
                    </ol>
                </nav>
            </div>
            <DropdownMenu>
                <DropdownMenuTrigger className={cn(primary, 'max-sm:w-[38px] max-sm:px-0')}>
                    <Plus aria-hidden className="stroke-[2]" />
                    <span className="max-sm:sr-only">Create</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuLabel className="text-[12px] text-muted-foreground">Add to this contact</DropdownMenuLabel>
                    {COMPOSE.map((c) => {
                        const Glyph = KIND_ICON[c.compose.kind]
                        return (
                            <DropdownMenuItem key={c.label} onClick={() => onCompose(c.compose)}>
                                <Glyph aria-hidden className="size-4 text-muted-foreground" />
                                {c.label}
                            </DropdownMenuItem>
                        )
                    })}
                </DropdownMenuContent>
            </DropdownMenu>
        </header>
    )
}

/* --------------------------------- Header ---------------------------------- */

function Tip({ label, children }: { label: string; children: ReactNode }) {
    return (
        <Tooltip>
            <TooltipTrigger asChild>{children}</TooltipTrigger>
            <TooltipContent className="px-2 py-1 text-[12px]">{label}</TooltipContent>
        </Tooltip>
    )
}

function PersonHeader({
    person,
    archived,
    lists,
    onCompose,
    onEdit,
    onLists,
    onArchive,
    notify,
}: {
    person: Contact
    archived: boolean
    lists: string[]
    onCompose: (c: Compose) => void
    onEdit: () => void
    onLists: (name: string, on: boolean) => void
    onArchive: () => void
    notify: (message: string) => void
}) {
    const first = person.name.split(' ')[0]
    const { copied, copy } = useCopy()
    const label = 'max-sm:sr-only'
    const narrow = 'max-sm:px-0'

    return (
        <section aria-label={person.name} className={cn(tray, 'flex shrink-0 flex-wrap items-end justify-between gap-x-6 gap-y-5 p-6 max-sm:p-5')}>
            <div className="flex min-w-0 flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-4.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={person.avatar} alt="" className="size-16 shrink-0 rounded-[12px] bg-muted object-cover outline-1 -outline-offset-1 outline-black/10 sm:size-20 dark:outline-white/10" />
                <div className="min-w-0">
                    <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[26px] leading-9 font-medium tracking-[-0.02em] sm:text-[30px]">
                        <span className="min-w-0 break-words">{person.name}</span>
                        {archived ? <Tag tone="neutral">Archived</Tag> : null}
                    </h1>
                    <p className="mt-1.5 text-[15px] leading-[22px] text-foreground/70">
                        {person.role} at {person.company},<span className="ms-3">{person.city}</span>
                    </p>
                </div>
            </div>

            {/* Phones: the seven actions share one row as equal squares. */}
            <div className="flex items-center gap-2 max-sm:grid max-sm:w-full max-sm:grid-cols-7 max-sm:gap-1.5 max-sm:[&>*]:w-full max-sm:[&>*]:min-w-0">
                <Tip label={`Email ${first}`}>
                    <a href={`mailto:${person.email}`} aria-label={`Email ${first}`} className={square}>
                        <MailPlus aria-hidden />
                    </a>
                </Tip>
                <Tip label={`Call ${person.phones[0].number}`}>
                    <a href={`tel:${person.phones[0].number.replace(/[^\d+]/g, '')}`} aria-label={`Call ${first}`} className={square}>
                        <Phone aria-hidden />
                    </a>
                </Tip>
                <Tip label="Schedule a meeting">
                    <button type="button" aria-label="Schedule a meeting" aria-haspopup="dialog" onClick={() => onCompose({ mode: 'log', kind: 'meeting' })} className={square}>
                        <Video2 aria-hidden />
                    </button>
                </Tip>
                <button type="button" aria-haspopup="dialog" onClick={() => onCompose({ mode: 'task', kind: 'follow-up' })} className={cn(outline, narrow)}>
                    <CopyCheck aria-hidden />
                    <span className={label}>Create task</span>
                </button>
                <DropdownMenu>
                    <DropdownMenuTrigger className={cn(outline, narrow)}>
                        <ClipboardPlus aria-hidden />
                        <span className={label}>Add to list</span>
                        {lists.length ? <span className="grid h-5 min-w-5 place-items-center rounded-md bg-(--ct-accent)/12 px-1 text-[12px] font-medium text-(--ct-accent) tabular-nums max-sm:hidden">{lists.length}</span> : null}
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuLabel className="text-[12px] text-muted-foreground">Lists</DropdownMenuLabel>
                        {LISTS.map((name) => (
                            <DropdownMenuCheckboxItem key={name} checked={lists.includes(name)} onCheckedChange={(on) => onLists(name, !!on)}>
                                {name}
                            </DropdownMenuCheckboxItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
                <button type="button" aria-haspopup="dialog" onClick={onEdit} className={cn(outline, narrow)}>
                    <Pen aria-hidden />
                    <span className={label}>Edit</span>
                </button>
                <DropdownMenu>
                    <DropdownMenuTrigger aria-label="More actions" className={square}>
                        <MoreVertical aria-hidden />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-52">
                        <DropdownMenuItem
                            onClick={() => {
                                copy('email', person.email)
                                notify('Email copied')
                            }}>
                            Copy email
                            <span className="ms-auto text-[12px] text-muted-foreground">{copied === 'email' ? 'Copied' : ''}</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => {
                                copy('link', `https://crm.example.com/contacts/${person.name.toLowerCase().replace(/\W+/g, '-')}`)
                                notify('Link copied')
                            }}>
                            Copy link to contact
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" disabled={archived} onClick={onArchive}>
                            Archive contact
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </section>
    )
}

/* --------------------------------- Panels ---------------------------------- */

/**
 * A column of panels. Drag a panel by its grip to reorder it here or move it to the other side column; a 2px line
 * shows where it will land. The grip also takes ↑ ↓ (reorder) and ← → (switch column) from the keyboard.
 */
function PanelColumn({ column, layout, drag, onDrag, move, body }: { column: Column; layout: Layout; drag: PanelId | null; onDrag: (id: PanelId | null) => void; move: (id: PanelId, column: Column, index: number) => void; body: Record<PanelId, { body: ReactNode; action?: ReactNode }> }) {
    const [drop, setDrop] = useState<number | null>(null)
    const ids = layout[column]
    // Drop positions count the panels other than the one in flight.
    const others = ids.filter((p) => p !== drag)

    const over = (e: DragEvent<HTMLDivElement>) => {
        if (!drag) return
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
        const rects = [...e.currentTarget.querySelectorAll<HTMLElement>('[data-panel]')].filter((el) => el.dataset.panel !== drag).map((el) => el.getBoundingClientRect())
        setDrop(rects.filter((r) => e.clientY > r.top + r.height / 2).length)
    }
    const mark = (id: PanelId) => (drop === null ? undefined : others[drop] === id ? 'before' : drop === others.length && others.at(-1) === id ? 'after' : undefined)

    return (
        <div
            onDragOver={over}
            onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setDrop(null)}
            onDrop={(e) => {
                e.preventDefault()
                if (drag && drop !== null) move(drag, column, drop)
                setDrop(null)
                onDrag(null)
            }}
            className={cn(tray, 'relative flex min-w-0 flex-col gap-1.5 xl:overflow-y-auto xl:[scrollbar-width:none]')}>
            {ids.map((id, i) => (
                <Panel key={id} id={id} column={column} index={i} count={ids.length} move={move} onDrag={onDrag} dragging={drag === id} action={body[id].action} drop={mark(id)}>
                    {body[id].body}
                </Panel>
            ))}
            {ids.length === 0 ? (
                <div className={cn('grid min-h-28 flex-1 place-items-center rounded-[14px] border border-dashed text-[14px] text-muted-foreground transition-colors duration-150', drop !== null ? 'border-(--ct-accent) text-foreground/80' : 'border-border')}>Drop a section here</div>
            ) : null}
        </div>
    )
}

function Panel({ id, column, index, count, move, onDrag, dragging, action, drop, children }: { id: PanelId; column: Column; index: number; count: number; move: (id: PanelId, column: Column, index: number) => void; onDrag: (id: PanelId | null) => void; dragging: boolean; action?: ReactNode; drop?: 'before' | 'after'; children: ReactNode }) {
    // Only a press on the grip makes the panel draggable, so text inside stays selectable.
    const [armed, setArmed] = useState(false)
    const titleId = useId()
    const hint = useId()

    const keys = (e: KeyboardEvent<HTMLButtonElement>) => {
        const rtl = getComputedStyle(e.currentTarget).direction === 'rtl'
        const target: [Column, number] | null =
            e.key === 'ArrowUp' ? [column, index - 1] : e.key === 'ArrowDown' ? [column, index + 1] : e.key === (rtl ? 'ArrowRight' : 'ArrowLeft') ? ['start', index] : e.key === (rtl ? 'ArrowLeft' : 'ArrowRight') ? ['end', index] : null
        if (!target) return
        e.preventDefault()
        const [col, at] = target
        if (col === column && (at < 0 || at >= count)) return
        move(id, col, at)
        // Moving to the other column remounts the panel there: give its grip focus back.
        requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-grip="${id}"]`)?.focus())
    }

    return (
        <section
            aria-labelledby={titleId}
            data-panel={id}
            data-drop={drop}
            data-dragging={dragging || undefined}
            draggable={armed}
            onDragStart={(e) => {
                e.dataTransfer.setData('application/x-panel', id)
                e.dataTransfer.effectAllowed = 'move'
                onDrag(id)
            }}
            onDragEnd={() => {
                onDrag(null)
                setArmed(false)
            }}
            className={cn(
                panel,
                'relative shrink-0 transition-opacity duration-150 last:flex-1 data-dragging:opacity-40',
                'before:pointer-events-none before:absolute before:inset-x-3 before:h-0.5 before:rounded-full before:bg-(--ct-accent) before:opacity-0 data-[drop=after]:before:-bottom-1 data-[drop=after]:before:opacity-100 data-[drop=before]:before:-top-1 data-[drop=before]:before:opacity-100'
            )}>
            <header className="flex h-7 items-center gap-[7px]">
                <button
                    type="button"
                    data-grip={id}
                    aria-label={`Move ${TITLES[id]}`}
                    aria-describedby={hint}
                    onPointerDown={() => setArmed(true)}
                    onPointerUp={() => !dragging && setArmed(false)}
                    onKeyDown={keys}
                    className={cn(ghost, 'cursor-grab text-muted-foreground/80 active:cursor-grabbing [&_svg]:size-[18px]')}>
                    <GripVertical aria-hidden />
                </button>
                <span id={hint} className="sr-only">
                    Drag to move, or use the arrow keys: up and down reorder, left and right switch column.
                </span>
                <h2 id={titleId} className="text-[20px] leading-7 font-semibold tracking-[-0.01em]">
                    {TITLES[id]}
                </h2>
                {action}
            </header>
            <div className="mt-6">{children}</div>
        </section>
    )
}

/* --------------------------------- Fields ---------------------------------- */

const link = cn('rounded underline-offset-2 transition-colors duration-150 hover:text-foreground hover:underline', focusRing)

function ContactFields({ person }: { person: Contact }) {
    return (
        <dl className="flex flex-col gap-7">
            <Field label="Email" strong>
                <a href={`mailto:${person.email}`} className={link}>
                    {person.email}
                </a>
            </Field>
            <Field label="Phone" strong>
                <ul className="flex flex-col gap-[7px]">
                    {person.phones.map((p) => (
                        <li key={p.number} className="flex h-[26px] items-center gap-2.5">
                            <a href={`tel:${p.number.replace(/[^\d+]/g, '')}`} dir="ltr" className={cn(link, 'tabular-nums')}>
                                {p.number}
                            </a>
                            <Tag tone={p.kind === 'Work' ? 'accent' : 'neutral'}>{p.kind}</Tag>
                        </li>
                    ))}
                </ul>
            </Field>
            <Field label="Address">{person.address}</Field>
        </dl>
    )
}

function AboutFields({ person }: { person: Contact }) {
    return (
        <dl className="flex flex-col gap-7">
            <Field label="Lifecycle Stage" strong>
                {person.stage}
            </Field>
            <Field label="Status">
                <Tag tone="accent">{person.status}</Tag>
            </Field>
            <Field label="Preferred Contact Method">{person.preferred}</Field>
            <Field label="Local time">
                <LocalTime zone={person.timeZone} />
            </Field>
            <Field label="Languages">{person.languages}</Field>
            <Field label="Description" strong>
                <span className="leading-[23px]">
                    <More text={person.bio} limit={205} />
                </span>
            </Field>
        </dl>
    )
}

/** Their clock, live: time and zone on one line, the date under it. Server and browser may differ by a minute. */
function LocalTime({ zone }: { zone: string }) {
    const [now, setNow] = useState(() => new Date())
    useEffect(() => {
        setNow(new Date())
        const t = window.setInterval(() => setNow(new Date()), 15_000)
        return () => window.clearInterval(t)
    }, [])
    const time = now.toLocaleTimeString('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' })
    const abbr = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'short' }).formatToParts(now).find((p) => p.type === 'timeZoneName')?.value
    const date = now.toLocaleDateString('en-US', { timeZone: zone, month: 'long', day: 'numeric', year: 'numeric' })
    return (
        <>
            <span className="flex h-[26px] items-center gap-2.5">
                <time suppressHydrationWarning dir="ltr" className="tabular-nums">
                    {time}
                </time>
                <Tag tone="neutral" suppressHydrationWarning>
                    {abbr}
                </Tag>
            </span>
            <span suppressHydrationWarning className="mt-2 block">
                {date}
            </span>
        </>
    )
}

function CompanyFields({ notify }: { notify: (message: string) => void }) {
    const [allKeywords, setAllKeywords] = useState(false)
    const { copied, copy } = useCopy()
    const shown = allKeywords ? company.keywords : company.keywords.slice(0, 6)
    const hidden = company.keywords.length - 6
    const tile = cn('grid h-[30px] flex-1 cursor-pointer place-items-center rounded-lg bg-foreground/[0.045] text-foreground/75 transition-[background-color,color,scale] duration-150 ease-out hover:bg-foreground/[0.08] hover:text-foreground active:scale-[0.96] motion-reduce:transition-none [&_svg]:size-4', focusRing)

    return (
        <>
            <div className="mt-1.5 flex items-center gap-3.5">
                <CompanyMark className="size-10 shrink-0" />
                <div className="min-w-0">
                    <p className="truncate text-[17px] leading-6 font-medium">{company.name}</p>
                    <p className="truncate text-[15px] leading-[22px] text-muted-foreground">{company.tagline}</p>
                </div>
            </div>
            <dl className="mt-8 flex flex-col gap-7">
                <Field label="Description" strong>
                    <span className="leading-[23px]">
                        <More text={company.about} limit={150} />
                    </span>
                </Field>
                <Field label="Founded year" strong>
                    {company.founded}
                </Field>
                <Field label="Number of employees" strong>
                    {company.employees}
                </Field>
                <Field label="Subsidiaries">{company.subsidiaries}</Field>
                <Field label="SIC codes">
                    <span className="tabular-nums">{company.sic}</span>
                </Field>
                <Field label="NAICS codes">
                    <span className="tabular-nums">{company.naics}</span>
                </Field>
                <Field label="Industry">
                    <span className="flex flex-wrap gap-2">
                        {company.industries.map((t) => (
                            <Tag key={t.label} tone={t.tone} size="md">
                                {t.label}
                            </Tag>
                        ))}
                    </span>
                </Field>
                <Field label="Keywords">
                    <span className="flex flex-wrap gap-2">
                        {shown.map((k) => (
                            <Tag key={k} size="md">
                                {k}
                            </Tag>
                        ))}
                        <button
                            type="button"
                            aria-expanded={allKeywords}
                            aria-label={allKeywords ? 'Show fewer keywords' : `Show ${hidden} more keywords`}
                            onClick={() => setAllKeywords((a) => !a)}
                            className={cn('inline-flex h-[30px] cursor-pointer items-center rounded-[8px] bg-[color-mix(in_oklab,var(--foreground)_4.5%,var(--card))] px-2.5 text-[15px] text-foreground/85 ring-1 ring-[color-mix(in_oklab,var(--foreground)_11%,var(--card))] transition-[box-shadow,scale] duration-150 ring-inset hover:ring-foreground/25 active:scale-[0.96] motion-reduce:transition-none', focusRing)}>
                            {allKeywords ? 'Less' : `${hidden}+`}
                        </button>
                    </span>
                </Field>
                <Field label="Links">
                    <span className="flex gap-2">
                        {company.links.map((l) => (
                            <a key={l.id} href={l.href} aria-label={`${company.name} on ${l.label}`} className={tile}>
                                {l.id === 'website' ? <Globe aria-hidden /> : <SocialMark id={l.id} className="size-4" />}
                            </a>
                        ))}
                        <button
                            type="button"
                            aria-label={copied ? 'Link copied' : `Copy link to ${company.name}`}
                            onClick={() => {
                                copy('company', `https://crm.example.com/companies/${company.name.toLowerCase().replace(/\W+/g, '-')}`)
                                notify('Company link copied')
                            }}
                            className={tile}>
                            <CopyIcon copied={copied === 'company'}>
                                <Link aria-hidden />
                            </CopyIcon>
                        </button>
                    </span>
                </Field>
            </dl>
        </>
    )
}

export type { PanelId, Column, Layout }
