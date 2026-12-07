'use client'

import { useCallback, useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { Check } from '@keyline-icons/react'

import { cn } from '@/components/panelo-ui/lib/utils'

import { focusRing, type Tone } from './data'

/* -------------------------------------------------------------------------- */
/*  The page kit. Surfaces follow one recipe: a white tray lifted by a         */
/*  shadow-as-border (three transparent layers, one white ring in dark), and   */
/*  inside it panels and cards whose radius is the tray's minus its padding    */
/*  (20 = 14 + 6), so every corner is concentric.                              */
/* -------------------------------------------------------------------------- */

/** Depth for trays, cards and outline buttons: a 1px ring, a touch of lift, ambient depth. Dark: one white ring. */
export const raise = 'shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_1px_2px_-1px_oklch(0_0_0/0.06),0_2px_4px_0_oklch(0_0_0/0.04)] dark:shadow-[0_0_0_1px_oklch(1_0_0/0.08)]'
const raiseHover = 'hover:shadow-[0_0_0_1px_oklch(0_0_0/0.08),0_1px_2px_-1px_oklch(0_0_0/0.08),0_2px_4px_0_oklch(0_0_0/0.06)] dark:hover:shadow-[0_0_0_1px_oklch(1_0_0/0.13)]'

/** A column or the header: a breath lighter than the page, lifted, 20px corners, 6px padding around what it holds. */
export const tray = cn('rounded-[20px] bg-[color-mix(in_oklab,var(--card)_55%,var(--background))] p-1.5', raise)
/** A section inside a tray: the page ground showing through, 14px corners. */
export const panel = 'rounded-[14px] bg-background p-5'
/** A list card inside a tray: white and lifted, 14px corners. */
export const card = cn('rounded-[14px] bg-card', raise)
export const cardTitle = 'text-[20px] leading-7 font-semibold tracking-[-0.01em]'

/** Press feedback, always 0.96. */
const press = 'active:not-disabled:scale-[0.96] motion-reduce:transition-none'

/** Outline button: white, shadow-as-border, 42px. The icon side gets 2px less padding so the pair sits optically centred. */
export const outline = cn(
    'inline-flex h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-card ps-3 pe-3.5 text-[16px] whitespace-nowrap text-foreground/90 transition-[box-shadow,scale] duration-150 ease-out aria-expanded:bg-foreground/[0.03] [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:stroke-[1.5] [&_svg]:text-foreground/75',
    raise,
    raiseHover,
    press,
    focusRing
)
export const square = cn(outline, 'w-[42px] px-0 ps-0 pe-0')

/** The page's one filled button: the accent, white text, a hairline of light on top. */
export const primary = cn(
    'inline-flex h-[38px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-(--ct-fill) ps-3 pe-3.5 text-[15px] font-medium whitespace-nowrap text-white shadow-[inset_0_1px_0_oklch(1_0_0/0.18),0_1px_2px_oklch(0_0_0/0.12)] transition-[background-color,scale] duration-150 ease-out hover:bg-[color-mix(in_oklab,var(--ct-fill)_90%,black)] disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
    press,
    focusRing
)

/** Small square icon button for chrome (back, grip, open). */
export const ghost = cn(
    'grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-[background-color,color,scale] duration-150 ease-out hover:bg-foreground/[0.05] hover:text-foreground disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent [&_svg]:size-4 [&_svg]:stroke-[1.5]',
    press,
    focusRing
)

/* ---------------------------------- Tones ---------------------------------- */

/**
 * A tone as four CSS variables: a wash, a line, an ink that clears 4.5:1 on the wash, and the solid mark colour.
 * `accent`, `rose`, `magenta` and `amber` are mixed from the page accent and theme tones; the rest are the theme's tone tokens.
 */
export function tone(t: Tone): CSSProperties {
    const mix = (c: string) => ({ '--t-bg': `color-mix(in oklab, ${c} 10%, var(--card))`, '--t-line': `color-mix(in oklab, ${c} 22%, var(--card))`, '--t-ink': `color-mix(in oklab, ${c} 74%, var(--foreground))`, '--t-solid': c })
    if (t === 'accent') return mix('var(--ct-accent)') as CSSProperties
    if (t === 'rose') return mix('color-mix(in oklab, var(--destructive) 72%, var(--tone-violet-solid))') as CSSProperties
    if (t === 'magenta') return mix('color-mix(in oklab, var(--tone-violet-solid) 62%, var(--destructive))') as CSSProperties
    if (t === 'amber') return mix('color-mix(in oklab, var(--tone-orange-solid) 55%, var(--tone-yellow-solid))') as CSSProperties
    if (t === 'neutral')
        return { '--t-bg': 'color-mix(in oklab, var(--foreground) 4.5%, var(--card))', '--t-line': 'color-mix(in oklab, var(--foreground) 11%, var(--card))', '--t-ink': 'color-mix(in oklab, var(--foreground) 86%, var(--card))', '--t-solid': 'var(--muted-foreground)' } as CSSProperties
    return { '--t-bg': `var(--tone-${t}-bg)`, '--t-line': `var(--tone-${t}-border)`, '--t-ink': `var(--tone-${t}-fg)`, '--t-solid': `var(--tone-${t}-solid)` } as CSSProperties
}

const tagSize = {
    sm: 'h-[26px] gap-1.5 rounded-[7px] px-2 text-[14px]',
    md: 'h-[30px] gap-1.5 rounded-[8px] px-2.5 text-[15px]',
}
export const tagClass = (size: keyof typeof tagSize = 'sm') => cn('inline-flex shrink-0 items-center whitespace-nowrap bg-(--t-bg) text-(--t-ink) ring-1 ring-(--t-line) ring-inset', tagSize[size])

/** A label pill: a wash of its tone, a hairline of it, ink that reads in light and dark. */
export function Tag({ tone: t = 'neutral', size = 'sm', dot, className, style, children, ...props }: ComponentProps<'span'> & { tone?: Tone; size?: keyof typeof tagSize; dot?: boolean }) {
    return (
        <span className={cn(tagClass(size), className)} style={{ ...tone(t), ...style }} {...props}>
            {dot ? <span aria-hidden className="size-1 rounded-full bg-(--t-ink)" /> : null}
            {children}
        </span>
    )
}

/** A record's kind as a 40px tile: a stronger wash of its tone and the filled glyph in a deepened tone. */
export function Tile({ tone: t, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
    return (
        <span aria-hidden className={cn('grid size-10 shrink-0 place-items-center rounded-[10px] bg-[color-mix(in_oklab,var(--t-solid)_17%,var(--card))] text-[color-mix(in_oklab,var(--t-solid)_78%,var(--foreground))] [&_svg]:size-5', className)} style={tone(t)}>
            {children}
        </span>
    )
}

/* --------------------------------- Fields ---------------------------------- */

/**
 * One fact: a label over its value. Key fields (the ones the team keeps up to date) get a stronger label; the rest
 * sit back in the muted tone, still at 4.5:1.
 */
export function Field({ label, strong, children }: { label: string; strong?: boolean; children: ReactNode }) {
    return (
        <div>
            <dt className={cn('text-[15px] leading-[22px]', strong ? 'font-medium text-foreground/85' : 'text-muted-foreground')}>{label}</dt>
            <dd className="mt-2 text-[15px] leading-[22px] text-foreground/60">{children}</dd>
        </div>
    )
}

/** Long text cut at a word near `limit`, with an inline Show more. */
export function More({ text, limit }: { text: string; limit: number }) {
    const [open, setOpen] = useState(false)
    if (text.length <= limit) return <>{text}</>
    const cut = text.slice(0, text.lastIndexOf(' ', limit))
    return (
        <>
            {open ? text : `${cut} …`}{' '}
            <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={cn('cursor-pointer rounded font-medium whitespace-nowrap text-foreground/75 underline-offset-2 transition-colors duration-150 hover:text-foreground hover:underline', focusRing)}>
                {open ? 'Show less' : 'Show more'}
            </button>
        </>
    )
}

/* ------------------------------- Copy button ------------------------------- */

/**
 * Copies `text` and cross-fades its icon to a check: both glyphs stay mounted, one scales from 0.25 with a 4px blur
 * as the other leaves, on cubic-bezier(0.2, 0, 0, 1) over 300ms.
 */
export function CopyIcon({ copied, children }: { copied: boolean; children: ReactNode }) {
    const swap = 'transition-[opacity,filter,scale] duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none'
    return (
        <span className="relative grid place-items-center">
            <span className={cn('absolute inset-0 grid place-items-center', swap, copied ? 'blur-0 scale-100 opacity-100' : 'scale-[0.25] opacity-0 blur-[4px]')}>
                <Check aria-hidden />
            </span>
            <span className={cn('grid place-items-center', swap, copied ? 'scale-[0.25] opacity-0 blur-[4px]' : 'blur-0 scale-100 opacity-100')}>{children}</span>
        </span>
    )
}

export function useCopy() {
    const [copied, setCopied] = useState<string | null>(null)
    const timer = useRef(0)
    useEffect(() => () => window.clearTimeout(timer.current), [])
    const copy = useCallback((key: string, text: string) => {
        void navigator.clipboard?.writeText(text).catch(() => {})
        setCopied(key)
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setCopied(null), 1600)
    }, [])
    return { copied, copy }
}

/* ---------------------------------- Toast ---------------------------------- */

type Toast = { id: number; message: string; undo?: () => void }

/** One toast at a time, bottom centre, with Undo when the action can be taken back. The region is always mounted. */
export function useToast() {
    const [toast, setToast] = useState<Toast | null>(null)
    const timer = useRef(0)
    useEffect(() => () => window.clearTimeout(timer.current), [])

    const notify = useCallback((message: string, undo?: () => void) => {
        window.clearTimeout(timer.current)
        setToast({ id: Date.now(), message, undo })
        timer.current = window.setTimeout(() => setToast(null), 4500)
    }, [])

    const element = (
        <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
            {toast ? (
                <div
                    key={toast.id}
                    className="pointer-events-auto flex h-11 items-center gap-3 rounded-xl bg-foreground ps-4 pe-1.5 text-[14px] text-background shadow-lg transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-3 starting:opacity-0 motion-reduce:transition-none">
                    <Check aria-hidden className="size-4 shrink-0 text-(--ct-accent-soft)" />
                    <span className="whitespace-nowrap">{toast.message}</span>
                    {toast.undo ? (
                        <button
                            type="button"
                            onClick={() => {
                                toast.undo?.()
                                setToast(null)
                            }}
                            className="h-8 cursor-pointer rounded-lg px-2.5 font-medium transition-[background-color,scale] duration-150 hover:bg-background/15 focus-visible:ring-2 focus-visible:ring-background/60 focus-visible:outline-none active:scale-[0.96]">
                            Undo
                        </button>
                    ) : (
                        <span className="w-1.5" />
                    )}
                </div>
            ) : null}
        </div>
    )
    return { notify, element }
}

/* ------------------------------- Brand marks ------------------------------- */

/** Monochrome brand marks for the company's links (Keyline has no logos). */
export function SocialMark({ id, className }: { id: 'facebook' | 'x' | 'linkedin'; className?: string }) {
    if (id === 'x')
        return (
            <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
                <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2Z" />
            </svg>
        )
    if (id === 'linkedin')
        return (
            <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
                <path d="M5.5 3h13A2.5 2.5 0 0 1 21 5.5v13a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-13A2.5 2.5 0 0 1 5.5 3Zm1.25 7v7.5h2.5V10h-2.5ZM8 6.2a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm3.25 3.8v7.5h2.5v-3.9c0-1 .4-1.8 1.5-1.8s1.3.9 1.3 1.8v3.9h2.5v-4.4c0-2.1-.8-3.3-2.9-3.3-1.3 0-2 .6-2.4 1.2V10h-2.5Z" />
            </svg>
        )
    return (
        <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
            <path d="M12 2a10 10 0 0 0-1.56 19.88v-7H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.45 2.88h-2.33v7A10 10 0 0 0 12 2Z" />
        </svg>
    )
}

/** Lumora's mark: a white tile tilted on the accent disc. */
export function CompanyMark({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 40 40" aria-hidden className={className}>
            <circle cx="20" cy="20" r="20" fill="var(--ct-accent)" />
            <rect x="12" y="14" width="16" height="12" rx="2.5" fill="white" transform="rotate(-10 20 20)" />
        </svg>
    )
}
