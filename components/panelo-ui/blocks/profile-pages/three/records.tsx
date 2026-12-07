'use client'

import type { ComponentType, ReactNode, SVGProps } from 'react'
import { CopyPlus, Mail, MailOpen, Notebook, Phone, PhoneIncoming, PhoneMissed, PhoneOutgoing, Video2 } from '@keyline-icons/react/fill'

import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/panelo-ui/ui/dropdown-menu'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/panelo-ui/ui/tabs'
import { cn } from '@/components/panelo-ui/lib/utils'

import { type Activity, type Call, type Deal, type Email, focusRing, type Kind, KINDS, priorityTone, STAGES, type Status, STATUSES, type Task, usd } from './data'
import { card, cardTitle, Tag, tagClass, Tile, tone, tray } from './parts'

/* -------------------------------------------------------------------------- */
/*  The record's history: a segmented tab bar over cards of rows. Activity is  */
/*  the overview (latest activity and the tasks); the other tabs each hold one */
/*  kind of row. Badges count real rows. Panels switch instantly.              */
/* -------------------------------------------------------------------------- */

export type Tab = 'activity' | 'tasks' | 'calls' | 'deals' | 'email'

type Icon = ComponentType<SVGProps<SVGSVGElement>>
export const KIND_ICON: Record<Kind, Icon> = { call: Phone, meeting: Video2, note: Notebook, 'follow-up': CopyPlus }

/**
 * Segmented tabs: a faint track, the selected tab a lifted white pill. Hairlines split the unselected tabs and drop
 * away beside the selected one. The tabs share the track's spare width, so they keep their place as counts change.
 */
const tabClass = cn(
    'group/tab relative h-10 min-w-max flex-auto gap-2 rounded-[10px] border-0 px-4 text-[15px] font-normal text-foreground/60 shadow-none transition-[color,background-color,box-shadow] duration-150 ease-out hover:text-foreground',
    'data-selected:bg-card data-selected:text-foreground data-selected:shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_1px_2px_-1px_oklch(0_0_0/0.08),0_2px_4px_0_oklch(0_0_0/0.05)]',
    'dark:text-foreground/60 dark:data-selected:border-transparent dark:data-selected:bg-card dark:data-selected:shadow-[0_0_0_1px_oklch(1_0_0/0.1)]',
    'before:absolute before:start-0 before:top-1/2 before:h-4 before:w-px before:-translate-y-1/2 before:bg-border first:before:hidden data-selected:before:hidden [[data-selected]+&]:before:hidden'
)

function Count({ children }: { children: ReactNode }) {
    return <span className="grid h-6 min-w-6 place-items-center rounded-md bg-foreground/[0.08] px-1.5 text-[13px] font-medium text-foreground/75 tabular-nums transition-colors duration-150 group-data-selected/tab:bg-foreground/[0.055]">{children}</span>
}

export type RecordsProps = {
    tab: Tab
    onTab: (tab: Tab) => void
    log: Activity[]
    tasks: Task[]
    calls: Call[]
    deals: Deal[]
    emails: Email[]
    flash: string | null
    onStatus: (id: string, status: Status) => void
    className?: string
}

export function Records({ tab, onTab, log, tasks, calls, deals, emails, flash, onStatus, className }: RecordsProps) {
    const all = log.length + tasks.length + calls.length + deals.length + emails.length
    const open = tasks.filter((t) => t.status !== 'Done').length
    const tabs: { id: Tab; label: string; count?: number }[] = [
        { id: 'activity', label: 'Activity', count: all },
        { id: 'tasks', label: 'Tasks', count: open },
        { id: 'calls', label: 'Call' },
        { id: 'deals', label: 'Deals', count: deals.length },
        { id: 'email', label: 'Email' },
    ]
    // At xl the column is a fixed height: the last card fills it and scrolls its own rows.
    const fill = 'xl:min-h-[240px] xl:flex-1'

    return (
        <section aria-label="History" className={cn(tray, 'flex min-w-0 flex-col', className)}>
            <Tabs value={tab} onValueChange={(v) => onTab(v as Tab)} className="flex min-h-0 flex-1 flex-col gap-1.5">
                <TabsList className="h-12 w-full shrink-0 justify-start gap-0 overflow-x-auto rounded-[14px] bg-foreground/[0.03] p-1 [scrollbar-width:none]">
                    {tabs.map((t) => (
                        <TabsTrigger key={t.id} value={t.id} className={tabClass}>
                            {t.label}
                            {t.count !== undefined ? <Count>{t.count}</Count> : null}
                        </TabsTrigger>
                    ))}
                </TabsList>

                <TabsContent value="activity" className="relative flex min-h-0 flex-col gap-1.5 xl:overflow-y-auto">
                    <ActivityCard log={log} flash={flash} />
                    <TasksCard tasks={tasks} flash={flash} onStatus={onStatus} className={fill} />
                </TabsContent>
                <TabsContent value="tasks" className="flex min-h-0 flex-col">
                    <TasksCard tasks={tasks} flash={flash} onStatus={onStatus} className={fill} />
                </TabsContent>
                <TabsContent value="calls" className="flex min-h-0 flex-col">
                    <CallsCard calls={calls} className={fill} />
                </TabsContent>
                <TabsContent value="deals" className="flex min-h-0 flex-col">
                    <DealsCard deals={deals} className={fill} />
                </TabsContent>
                <TabsContent value="email" className="flex min-h-0 flex-col">
                    <EmailCard emails={emails} className={fill} />
                </TabsContent>
            </Tabs>
        </section>
    )
}

/* ---------------------------------- Cards ---------------------------------- */

function Card({ title, total, className, children }: { title: string; total: string; className?: string; children: ReactNode }) {
    return (
        <section aria-label={title} className={cn(card, 'flex min-h-0 shrink-0 flex-col', className)}>
            <header className="flex shrink-0 items-baseline justify-between gap-3 px-5 pt-5 pb-[15px] sm:px-6">
                <h3 className={cardTitle}>{title}</h3>
                <p className="text-[15px] text-muted-foreground tabular-nums">{total}</p>
            </header>
            <ul className="relative mx-3.5 mb-1.5 sm:mx-[22px] min-h-0 flex-1 divide-y divide-border/70 overflow-y-auto pb-1 [scrollbar-width:thin]">{children}</ul>
        </section>
    )
}

/** A row: the tile, then a title line (title and when) and what happened. New rows tint in the accent, then fade. */
function Row({ id, flash, tile, title, at, children }: { id: string; flash: string | null; tile: ReactNode; title: ReactNode; at: ReactNode; children?: ReactNode }) {
    return (
        <li className={cn('flex gap-4 rounded-[10px] px-2 py-[18px] sm:gap-[21px] sm:px-2.5 transition-[background-color] duration-[1200ms] ease-out', flash === id ? 'bg-(--ct-accent)/[0.07] duration-150' : 'bg-transparent')}>
            {tile}
            <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <span className="text-[17px] leading-6 font-medium text-foreground/90">{title}</span>
                    <span className="text-[15px] leading-[22px] text-muted-foreground tabular-nums">{at}</span>
                </p>
                {children}
            </div>
        </li>
    )
}

const s = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

function ActivityCard({ log, flash }: { log: Activity[]; flash: string | null }) {
    return (
        <Card title="Activity" total={`${log.length} Total`}>
            {log.map((a) => {
                const Glyph = KIND_ICON[a.kind]
                const subject = a.kind === 'note' || a.kind === 'follow-up'
                return (
                    <Row key={a.id} id={a.id} flash={flash} tile={<Tile tone={KINDS[a.kind].tone}><Glyph /></Tile>} title={KINDS[a.kind].label} at={a.at}>
                        <p className={cn('mt-3', subject ? 'text-[16px] leading-6 text-foreground/75' : 'text-[15px] leading-[22px] text-foreground/60')}>{a.text}</p>
                    </Row>
                )
            })}
        </Card>
    )
}

const statusTone = { Todo: 'accent', 'In Progress': 'accent', Done: 'green' } as const

function TasksCard({ tasks, flash, onStatus, className }: { tasks: Task[]; flash: string | null; onStatus: RecordsProps['onStatus']; className?: string }) {
    return (
        <Card title="Tasks" total={s(tasks.length, 'Task')} className={className}>
            {tasks.map((t) => {
                const Glyph = KIND_ICON[t.kind]
                const done = t.status === 'Done'
                return (
                    <li key={t.id} className={cn('flex gap-4 rounded-[10px] px-2 py-[18px] sm:gap-[21px] sm:px-2.5 transition-[background-color] duration-[1200ms] ease-out', flash === t.id ? 'bg-(--ct-accent)/[0.07] duration-150' : 'bg-transparent')}>
                        <Tile tone={KINDS[t.kind].tone}>
                            <Glyph />
                        </Tile>
                        <div className="min-w-0 flex-1">
                            <p className={cn('text-[17px] leading-6 font-medium transition-colors duration-150', done ? 'text-muted-foreground line-through decoration-foreground/30' : 'text-foreground/90')}>{t.title}</p>
                            <p className="mt-1.5 text-[15px] leading-[22px] text-muted-foreground tabular-nums">{t.at}</p>
                            <p className="mt-2.5 text-[15px] leading-[23px] text-foreground/60">{t.text}</p>
                            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                                <DropdownMenu>
                                    <DropdownMenuTrigger aria-label={`Status: ${t.status}. Change status of ${t.title}`} className={cn(tagClass('sm'), 'cursor-pointer transition-[box-shadow,scale] duration-150 hover:ring-(--t-ink)/40 active:scale-[0.96] motion-reduce:transition-none', focusRing)} style={tone(statusTone[t.status])}>
                                        {t.status}
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="start" className="w-44">
                                        <DropdownMenuLabel className="text-[12px] text-muted-foreground">Status</DropdownMenuLabel>
                                        <DropdownMenuRadioGroup value={t.status} onValueChange={(v) => onStatus(t.id, v as Status)}>
                                            {STATUSES.map((st) => (
                                                <DropdownMenuRadioItem key={st} value={st} closeOnSelect>
                                                    {st}
                                                </DropdownMenuRadioItem>
                                            ))}
                                        </DropdownMenuRadioGroup>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                                <Tag tone={priorityTone[t.priority]} dot>
                                    <span className="sr-only">Priority: </span>
                                    {t.priority}
                                </Tag>
                            </div>
                        </div>
                    </li>
                )
            })}
            {tasks.length === 0 ? <Empty>No tasks on this contact yet.</Empty> : null}
        </Card>
    )
}

const CALL: Record<Call['direction'], { icon: Icon; tone: 'accent' | 'green' | 'rose' }> = {
    Outgoing: { icon: PhoneOutgoing, tone: 'accent' },
    Incoming: { icon: PhoneIncoming, tone: 'green' },
    Missed: { icon: PhoneMissed, tone: 'rose' },
}

function CallsCard({ calls, className }: { calls: Call[]; className?: string }) {
    const talked = calls.reduce((n, c) => n + c.minutes, 0)
    return (
        <Card title="Calls" total={`${talked} min talked`} className={className}>
            {calls.map((c) => {
                const { icon: Glyph, tone: t } = CALL[c.direction]
                return (
                    <Row key={c.id} id={c.id} flash={null} tile={<Tile tone={t}><Glyph /></Tile>} title={`${c.direction} call`} at={c.at}>
                        <p className="mt-3 text-[15px] leading-[22px] text-foreground/60">
                            {c.minutes ? <span className="me-2 font-medium text-foreground/75 tabular-nums">{c.minutes} min</span> : null}
                            {c.text}
                        </p>
                    </Row>
                )
            })}
        </Card>
    )
}

function DealsCard({ deals, className }: { deals: Deal[]; className?: string }) {
    const total = deals.reduce((n, d) => n + d.value, 0)
    return (
        <Card title="Deals" total={`${usd(total)} open`} className={className}>
            {deals.map((d) => {
                const reached = STAGES.indexOf(d.stage)
                return (
                    <li key={d.id} className="px-2.5 py-[18px]">
                        <div className="flex items-baseline justify-between gap-3">
                            <p className="text-[17px] leading-6 font-medium text-foreground/90">{d.name}</p>
                            <p className="text-[17px] leading-6 font-medium tabular-nums">{usd(d.value)}</p>
                        </div>
                        <p className="mt-1.5 text-[15px] leading-[22px] text-muted-foreground">
                            {d.stage} · closes {d.closes} · {d.owner}
                        </p>
                        <div role="meter" aria-label={`${d.name} stage`} aria-valuemin={1} aria-valuemax={STAGES.length} aria-valuenow={reached + 1} aria-valuetext={`${d.stage}, stage ${reached + 1} of ${STAGES.length}`} className="mt-3.5 grid grid-cols-5 gap-1">
                            {STAGES.map((stage, i) => (
                                <span key={stage} className={cn('h-1.5 rounded-full', i <= reached ? 'bg-(--ct-accent)' : 'bg-foreground/[0.08]')} />
                            ))}
                        </div>
                        <div aria-hidden className="mt-2 grid grid-cols-5 gap-1 text-[12.5px] text-muted-foreground">
                            {STAGES.map((stage, i) => (
                                <span key={stage} className={cn('truncate', i === reached && 'font-medium text-foreground/80')}>
                                    {stage}
                                </span>
                            ))}
                        </div>
                    </li>
                )
            })}
        </Card>
    )
}

function EmailCard({ emails, className }: { emails: Email[]; className?: string }) {
    const unread = emails.filter((e) => e.unread).length
    return (
        <Card title="Email" total={unread ? `${unread} unread` : s(emails.length, 'thread')} className={className}>
            {emails.map((e) => (
                <Row
                    key={e.id}
                    id={e.id}
                    flash={null}
                    tile={<Tile tone={e.from === 'them' ? 'accent' : 'neutral'}>{e.from === 'them' ? <Mail /> : <MailOpen />}</Tile>}
                    title={
                        <>
                            {e.unread ? <span aria-hidden className="me-2 inline-block size-2 -translate-y-0.5 rounded-full bg-(--ct-accent)" /> : null}
                            <span className={e.unread ? 'font-semibold' : undefined}>{e.subject}</span>
                            {e.unread ? <span className="sr-only"> (unread)</span> : null}
                        </>
                    }
                    at={e.from === 'you' ? `You · ${e.at}` : e.at}>
                    <p className="mt-3 text-[15px] leading-[22px] text-foreground/60">{e.snippet}</p>
                </Row>
            ))}
        </Card>
    )
}

function Empty({ children }: { children: ReactNode }) {
    return <li className="py-10 text-center text-[15px] text-muted-foreground">{children}</li>
}
