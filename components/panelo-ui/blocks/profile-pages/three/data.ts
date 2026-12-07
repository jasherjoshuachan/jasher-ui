/* -------------------------------------------------------------------------- */
/*  Contact record data: one person at a customer company, their company,      */
/*  and everything logged against them (activity, tasks, calls, deals and      */
/*  email). The tab badges count these rows, so they stay true as you add.     */
/* -------------------------------------------------------------------------- */

export const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

/**
 * Tones: `accent` is the page's indigo, `rose` is risk (high priority) and the Payments industry, `magenta` marks notes,
 * `amber` follow-ups; the rest are theme tones and `neutral` is grey. Every one is mixed from theme tokens.
 */
export type Tone = 'accent' | 'rose' | 'magenta' | 'amber' | 'violet' | 'blue' | 'green' | 'orange' | 'neutral'

export type Contact = {
    name: string
    role: string
    company: string
    city: string
    email: string
    avatar: string
    phones: { number: string; kind: 'Work' | 'Mobile' }[]
    address: string
    stage: string
    status: string
    preferred: string
    timeZone: string
    languages: string
    bio: string
}

export const contact: Contact = {
    name: 'Michael Ekström',
    role: 'Co-Founder',
    company: 'Lumora',
    city: 'New York',
    email: 'michael@ekstrom.dev',
    avatar: 'https://www.paneloui.com/avatars/michael-ekstrom.webp',
    phones: [
        { number: '+1 (555) 234-5678', kind: 'Work' },
        { number: '+1 (555) 987-6543', kind: 'Mobile' },
    ],
    address: '123 Maple St, Springfield, IL',
    stage: 'Customer',
    status: 'Active',
    preferred: 'Email',
    timeZone: 'America/New_York',
    languages: 'English, Swedish',
    bio: 'Michael Ekström is the CEO and co-founder of Lumora. He is responsible for the company’s product strategy and its global payments infrastructure. A programmer by training, he remains a key decision-maker on the platform’s core ledger and signs off every enterprise deal over $100K, including the platform migration now in proposal.',
}

export const company = {
    name: 'Lumora, Inc',
    tagline: 'Financial infrastructure platform',
    about: 'Lumora, Inc. is a financial infrastructure platform founded in 2014 by brothers Michael and Erik Ekström. Headquartered in San Francisco, it powers online payments, billing and treasury for more than 40,000 businesses in 32 countries, from early-stage startups to public companies.',
    founded: '2014',
    employees: '8,500 employees',
    subsidiaries: '22 subsidiaries',
    sic: '7375',
    naics: '54151',
    industries: [
        { label: 'Financial infrastructure', tone: 'accent' },
        { label: 'Payments', tone: 'rose' },
        { label: 'Internet', tone: 'violet' },
        { label: 'Fintech', tone: 'blue' },
    ] satisfies { label: string; tone: Tone }[],
    keywords: ['Payments', 'Infrastructure', 'Credit cards', 'Internet', 'Cloud', 'Enterprise', 'Billing', 'Treasury', 'Fraud', 'APIs', 'Ledger', 'Invoicing', 'Tax', 'Payouts'],
    links: [
        { id: 'facebook', label: 'Facebook', href: '#facebook' },
        { id: 'x', label: 'X', href: '#x' },
        { id: 'linkedin', label: 'LinkedIn', href: '#linkedin' },
        { id: 'website', label: 'Website', href: '#website' },
    ] as const,
}

/* --------------------------------- Records -------------------------------- */

export type Kind = 'call' | 'meeting' | 'note' | 'follow-up'
export const KINDS: Record<Kind, { label: string; tone: Tone }> = {
    call: { label: 'Call', tone: 'accent' },
    meeting: { label: 'Meeting', tone: 'green' },
    note: { label: 'Note', tone: 'magenta' },
    'follow-up': { label: 'Follow-up', tone: 'amber' },
}

/** A logged touchpoint. Notes and follow-ups carry a subject (it reads as a title); calls and meetings a summary. */
export type Activity = { id: string; kind: Kind; at: string; text: string }
export const activity: Activity[] = [
    { id: 'a1', kind: 'call', at: 'Jul 4, 2025 at 12:00', text: 'Discussed pricing and timeline for the custom integration project' },
    { id: 'a2', kind: 'meeting', at: 'Jun 30, 2025 at 17:50', text: 'Met about the Annual Software License renewal' },
    { id: 'a3', kind: 'note', at: 'May 25, 2025 at 13:00', text: 'Note about Enterprise Platform Migration' },
    { id: 'a4', kind: 'follow-up', at: 'Apr 10, 2025 at 08:15', text: 'Follow-up with Consulting Services Package' },
]

export type Status = 'Todo' | 'In Progress' | 'Done'
export const STATUSES: Status[] = ['Todo', 'In Progress', 'Done']
export type Priority = 'High' | 'Medium' | 'Low'
export const PRIORITIES: Priority[] = ['High', 'Medium', 'Low']
export const priorityTone: Record<Priority, Tone> = { High: 'rose', Medium: 'neutral', Low: 'neutral' }

export type Task = { id: string; kind: Kind; title: string; at: string; text: string; status: Status; priority: Priority }
export const tasks: Task[] = [
    { id: 't1', kind: 'follow-up', title: 'Follow up with Sarah Johnson', at: 'Mar 5, 2025 at 16:30', text: 'Send a follow-up email to discuss the next steps for the Enterprise Platform Migration deal.', status: 'In Progress', priority: 'High' },
    { id: 't2', kind: 'note', title: 'Prepare compliance documentation', at: 'Feb 20, 2025 at 11:45', text: 'Compile SOC 2 and ISO 27001 compliance documentation for the CFO review.', status: 'Todo', priority: 'Medium' },
    { id: 't3', kind: 'meeting', title: 'Schedule Q1 business review', at: 'Jan 15, 2025 at 09:00', text: 'Book 45 minutes with Michael and finance to go through Q4 usage and the renewal.', status: 'Todo', priority: 'Medium' },
    { id: 't4', kind: 'call', title: 'Send the renewal quote', at: 'Jan 8, 2025 at 14:20', text: 'Quote three seats tiers and the annual prepay discount before the January board call.', status: 'Todo', priority: 'Low' },
]

export type Call = { id: string; direction: 'Outgoing' | 'Incoming' | 'Missed'; at: string; minutes: number; text: string }
export const calls: Call[] = [
    { id: 'c1', direction: 'Outgoing', at: 'Jul 4, 2025 at 12:00', minutes: 24, text: 'Pricing and timeline for the custom integration. Wants a fixed quote by Friday.' },
    { id: 'c2', direction: 'Incoming', at: 'Jun 12, 2025 at 10:30', minutes: 8, text: 'Asked whether the migration can run in two phases.' },
    { id: 'c3', direction: 'Missed', at: 'Jun 3, 2025 at 16:05', minutes: 0, text: 'No voicemail. Called back the next morning.' },
]

/** Pipeline stages in order; a deal's meter lights every stage up to its own. */
export const STAGES = ['Qualified', 'Discovery', 'Proposal', 'Negotiation', 'Closed'] as const
export type Deal = { id: string; name: string; value: number; stage: (typeof STAGES)[number]; closes: string; owner: string }
export const deals: Deal[] = [
    { id: 'd1', name: 'Enterprise Platform Migration', value: 184000, stage: 'Proposal', closes: 'Aug 29, 2025', owner: 'Sarah Johnson' },
    { id: 'd2', name: 'Annual Software License', value: 48000, stage: 'Negotiation', closes: 'Jul 31, 2025', owner: 'You' },
]

export type Email = { id: string; subject: string; snippet: string; at: string; from: 'them' | 'you'; unread?: boolean }
export const emails: Email[] = [
    { id: 'e1', subject: 'Re: Integration timeline', snippet: 'Thanks, the two-phase plan works for us. Can we move the kickoff to the 14th?', at: 'Jul 5, 2025', from: 'them', unread: true },
    { id: 'e2', subject: 'Proposal: Enterprise Platform Migration', snippet: 'Attached is the proposal with the phased rollout and the fixed integration quote.', at: 'Jun 28, 2025', from: 'you' },
    { id: 'e3', subject: 'SOC 2 report request', snippet: 'Our CFO would like the latest SOC 2 Type II report before the review.', at: 'Jun 20, 2025', from: 'them' },
]

export const LISTS = ['Enterprise accounts', 'Renewals Q3', 'Founders', 'Event invites'] as const

export const usd = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

/** "Dec 2, 2026 at 17:05", the format every logged row uses. */
export const stamp = (d: Date) => `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`
