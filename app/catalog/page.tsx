import Image from "next/image"
import Link from "next/link"

import catalog from "@/lib/catalog.json"

type Entry = { slug: string; registry: string; block: string; category: string; star: boolean; summary?: string; theme?: string; motion?: string; tone?: string[]; bestFor?: string[]; mobile?: "ok" | "minor" | "broken"; mobileNote?: string }

const PHONE: Record<string, string> = { ok: "bg-emerald-100 text-emerald-800", minor: "bg-amber-100 text-amber-800", broken: "bg-red-100 text-red-800" }

const ORDER = ["hero", "nav-logos", "features", "stats", "testimonials", "pricing", "cta", "footer", "dashboard parts", "other"]
const LABEL: Record<string, string> = { hero: "Heroes", "nav-logos": "Navigation and logos", features: "Features", stats: "Stats", testimonials: "Testimonials", pricing: "Pricing", cta: "Calls to action", footer: "Footers", "dashboard parts": "Dashboard parts (panelo)", other: "Other" }

export const metadata = { title: "Catalog · jasher-starter" }

export default function CatalogPage() {
  const entries = catalog as Entry[]
  const groups = ORDER.map((c) => [c, entries.filter((e) => e.category === c)] as const).filter(([, v]) => v.length)
  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Section catalog</h1>
      <p className="mt-2 text-muted-foreground">{entries.length} sections. ★ marks your defaults. Phone badge: ok, minor or broken at 390 px. Click any tile to open it live.</p>
      <nav className="mt-6 flex flex-wrap gap-2">
        {groups.map(([c, v]) => (
          <a key={c} href={`#${c}`} className="rounded-full border px-3 py-1 text-sm hover:bg-muted">{LABEL[c]} ({v.length})</a>
        ))}
        <Link href="/showcase" className="rounded-full bg-foreground px-3 py-1 text-sm text-background">Motion showcase →</Link>
      </nav>
      {groups.map(([c, v]) => (
        <section key={c} id={c} className="mt-14 scroll-mt-6">
          <h2 className="text-xl font-semibold">{LABEL[c]}</h2>
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {v.map((e) => (
              <Link key={e.slug} href={`/catalog/${e.slug}`} className="group overflow-hidden rounded-xl border transition hover:shadow-md">
                <Image src={`/catalog/${e.slug}.jpg`} alt={e.block} width={480} height={560} className="aspect-[6/7] w-full object-cover object-top" />
                <div className="flex flex-col gap-1.5 border-t px-3 py-2 text-sm" title={[e.summary, e.mobileNote].filter(Boolean).join(" · ")}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate">{e.star && <span className="mr-1 text-amber-500">★</span>}{e.block}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{e.registry}</span>
                  </div>
                  <div className="flex flex-wrap gap-1 text-[11px]">
                    {e.mobile && <span className={`rounded px-1.5 py-0.5 ${PHONE[e.mobile]}`}>phone {e.mobile}</span>}
                    {e.theme && <span className="rounded bg-muted px-1.5 py-0.5">{e.theme}</span>}
                    {e.motion && e.motion !== "none" && <span className="rounded bg-muted px-1.5 py-0.5">motion {e.motion}</span>}
                    {e.tone?.slice(0, 2).map((t) => <span key={t} className="rounded bg-muted px-1.5 py-0.5">{t}</span>)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </main>
  )
}
