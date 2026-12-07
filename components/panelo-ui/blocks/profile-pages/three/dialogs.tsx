'use client'

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'

import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/panelo-ui/ui/dialog'
import { cn } from '@/components/panelo-ui/lib/utils'

import { type Contact, type Kind, KINDS, type Priority, PRIORITIES } from './data'
import { outline, primary } from './parts'

/* -------------------------------------------------------------------------- */
/*  Two forms: one to plan a task or log what happened (call, meeting, note,   */
/*  follow-up), one to edit the contact. Labels sit above fields, Enter        */
/*  submits, the primary stays disabled until the form can succeed.            */
/* -------------------------------------------------------------------------- */

const shell = 'max-w-[min(480px,calc(100%-1.5rem))] gap-0 rounded-[18px] p-0 shadow-2xl transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:scale-[0.98] data-ending-style:duration-150 data-starting-style:scale-[0.96] sm:max-w-[480px]'
const dim = 'bg-black/25 supports-backdrop-filter:backdrop-blur-none dark:bg-black/55'
const field = 'w-full rounded-[10px] bg-transparent px-3 text-base shadow-xs ring-1 ring-border outline-none transition-[box-shadow] duration-150 placeholder:text-muted-foreground focus:ring-2 focus:ring-ring aria-invalid:ring-destructive sm:text-[15px]'
const label = 'text-[13px] font-medium text-foreground/70'

function Choice<T extends string>({ name, legend, value, onChange, options }: { name: string; legend: string; value: T; onChange: (v: T) => void; options: { id: T; label: string }[] }) {
    return (
        <fieldset>
            <legend className={label}>{legend}</legend>
            <div className="mt-2 flex flex-wrap gap-1.5">
                {options.map((o) => (
                    <label key={o.id} className="relative">
                        <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="peer sr-only" />
                        <span className="flex h-9 cursor-pointer items-center rounded-[10px] px-3 text-[14px] text-muted-foreground ring-1 ring-border transition-[background-color,color,box-shadow] duration-150 peer-checked:bg-foreground/[0.06] peer-checked:font-medium peer-checked:text-foreground peer-checked:ring-foreground/40 peer-focus-visible:ring-2 peer-focus-visible:ring-ring hover:text-foreground">
                            {o.label}
                        </span>
                    </label>
                ))}
            </div>
        </fieldset>
    )
}

function Shell({ open, onOpenChange, title, description, onSubmit, submit, ready, children }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; description: string; onSubmit: () => void; submit: string; ready: boolean; children: ReactNode }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent overlayClassName={dim} className={shell}>
                <form
                    noValidate
                    onSubmit={(e: FormEvent) => {
                        e.preventDefault()
                        if (!ready) return
                        onSubmit()
                        onOpenChange(false)
                    }}>
                    <div className="px-6 pt-6">
                        <DialogTitle className="text-[18px] font-medium tracking-[-0.01em]">{title}</DialogTitle>
                        <DialogDescription className="mt-1 text-[14px] text-muted-foreground">{description}</DialogDescription>
                    </div>
                    <div className="flex flex-col gap-4 px-6 pt-5 pb-6">{children}</div>
                    <div className="flex justify-end gap-2 border-t border-border/70 px-6 py-4">
                        <button type="button" onClick={() => onOpenChange(false)} className={cn(outline, 'h-[38px] px-3.5 ps-3.5 text-[15px]')}>
                            Cancel
                        </button>
                        <button type="submit" disabled={!ready} className={primary}>
                            {submit}
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}

/* -------------------------------- Compose ---------------------------------- */

export type Compose = { mode: 'task' | 'log'; kind: Kind }
export type Composed = { mode: 'task' | 'log'; kind: Kind; title: string; text: string; priority: Priority; due: Date }

/** `datetime-local` wants local time without a zone: the next whole hour. */
function nextHour() {
    const d = new Date()
    d.setHours(d.getHours() + 1, 0, 0, 0)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`
}

export function ComposeDialog({ compose, first, onOpenChange, onDone }: { compose: Compose | null; first: string; onOpenChange: (open: boolean) => void; onDone: (item: Composed) => void }) {
    const [kind, setKind] = useState<Kind>('follow-up')
    const [title, setTitle] = useState('')
    const [text, setText] = useState('')
    const [priority, setPriority] = useState<Priority>('Medium')
    const [due, setDue] = useState('')
    const firstField = useRef<HTMLInputElement & HTMLTextAreaElement>(null)
    const id = useId()
    const open = !!compose
    const task = compose?.mode === 'task'

    useEffect(() => {
        if (!compose) return
        setKind(compose.kind)
        setTitle('')
        setText('')
        setPriority('Medium')
        setDue(nextHour())
        requestAnimationFrame(() => firstField.current?.focus())
    }, [compose])

    const ready = task ? title.trim().length > 0 && !!due : text.trim().length > 0
    const kinds = (Object.keys(KINDS) as Kind[]).map((k) => ({ id: k, label: KINDS[k].label }))

    return (
        <Shell
            open={open}
            onOpenChange={onOpenChange}
            title={task ? 'Create task' : `Log a ${KINDS[kind].label.toLowerCase()}`}
            description={task ? `Lands on ${first}’s Tasks as Todo.` : `Added to ${first}’s activity, dated now.`}
            submit={task ? 'Create task' : 'Log it'}
            ready={ready}
            onSubmit={() => onDone({ mode: compose!.mode, kind, title: title.trim(), text: text.trim(), priority, due: task ? new Date(due) : new Date() })}>
            <Choice name={`${id}-kind`} legend={task ? 'Type of work' : 'What happened'} value={kind} onChange={setKind} options={kinds} />
            {task ? (
                <div className="flex flex-col gap-2">
                    <label htmlFor={`${id}-title`} className={label}>
                        Title
                    </label>
                    <input ref={firstField} id={`${id}-title`} value={title} onChange={(e) => setTitle(e.currentTarget.value)} placeholder="What needs doing?" autoComplete="off" className={cn(field, 'h-10')} />
                </div>
            ) : null}
            <div className="flex flex-col gap-2">
                <label htmlFor={`${id}-text`} className={label}>
                    {task ? 'Details' : 'Summary'}
                </label>
                <textarea
                    ref={task ? undefined : firstField}
                    id={`${id}-text`}
                    value={text}
                    onChange={(e) => setText(e.currentTarget.value)}
                    onKeyDown={(e) => {
                        // Enter submits; Shift+Enter starts a new line.
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault()
                            e.currentTarget.form?.requestSubmit()
                        }
                    }}
                    rows={3}
                    placeholder={task ? 'Optional' : 'What was said or decided?'}
                    className={cn(field, 'resize-none py-2.5 leading-[22px]')}
                />
            </div>
            {task ? (
                <>
                    <Choice name={`${id}-priority`} legend="Priority" value={priority} onChange={setPriority} options={PRIORITIES.map((p) => ({ id: p, label: p }))} />
                    <div className="flex flex-col gap-2">
                        <label htmlFor={`${id}-due`} className={label}>
                            Due
                        </label>
                        <input id={`${id}-due`} type="datetime-local" value={due} onChange={(e) => setDue(e.currentTarget.value)} className={cn(field, 'h-10 tabular-nums')} />
                    </div>
                </>
            ) : null}
        </Shell>
    )
}

/* ---------------------------------- Edit ----------------------------------- */

type Editable = Pick<Contact, 'name' | 'role' | 'company' | 'city' | 'email'>
const EDIT: { key: keyof Editable; label: string; type?: string; required?: boolean }[] = [
    { key: 'name', label: 'Name', required: true },
    { key: 'role', label: 'Role' },
    { key: 'company', label: 'Company' },
    { key: 'city', label: 'City' },
    { key: 'email', label: 'Email', type: 'email', required: true },
]
const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

export function EditDialog({ open, contact, onOpenChange, onSave }: { open: boolean; contact: Contact; onOpenChange: (open: boolean) => void; onSave: (next: Editable) => void }) {
    const [draft, setDraft] = useState<Editable>(contact)
    const [touched, setTouched] = useState(false)
    const firstField = useRef<HTMLInputElement>(null)
    const id = useId()

    useEffect(() => {
        if (!open) return
        setDraft({ name: contact.name, role: contact.role, company: contact.company, city: contact.city, email: contact.email })
        setTouched(false)
        requestAnimationFrame(() => firstField.current?.select())
    }, [open, contact])

    const emailBad = !validEmail(draft.email.trim())
    const changed = EDIT.some((f) => draft[f.key].trim() !== contact[f.key])
    const ready = draft.name.trim().length > 0 && !emailBad && changed

    return (
        <Shell open={open} onOpenChange={onOpenChange} title="Edit contact" description="Changes show on the record straight away." submit="Save" ready={ready} onSubmit={() => onSave(Object.fromEntries(EDIT.map((f) => [f.key, draft[f.key].trim()])) as Editable)}>
            <div className="grid gap-4 sm:grid-cols-2">
                {EDIT.map((f, i) => {
                    const invalid = f.key === 'email' && touched && emailBad
                    return (
                        <div key={f.key} className={cn('flex flex-col gap-2', (f.key === 'name' || f.key === 'email') && 'sm:col-span-2')}>
                            <label htmlFor={`${id}-${f.key}`} className={label}>
                                {f.label}
                            </label>
                            <input
                                ref={i === 0 ? firstField : undefined}
                                id={`${id}-${f.key}`}
                                type={f.type ?? 'text'}
                                required={f.required}
                                value={draft[f.key]}
                                onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.currentTarget.value }))}
                                onBlur={() => f.key === 'email' && setTouched(true)}
                                aria-invalid={invalid || undefined}
                                aria-describedby={invalid ? `${id}-email-error` : undefined}
                                autoComplete="off"
                                className={cn(field, 'h-10')}
                            />
                            {invalid ? (
                                <p id={`${id}-email-error`} className="text-[13px] text-destructive">
                                    Enter an email like name@company.com.
                                </p>
                            ) : null}
                        </div>
                    )
                })}
            </div>
        </Shell>
    )
}
