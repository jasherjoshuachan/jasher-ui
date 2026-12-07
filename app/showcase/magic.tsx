"use client"

import * as React from "react"
import { ScrollProgress } from "@/components/ui/scroll-progress"
import { Particles } from "@/components/ui/particles"
import { ScrollVelocityContainer, ScrollVelocityRow } from "@/components/ui/scroll-based-velocity"
import { NumberTicker } from "@/components/ui/number-ticker"
import { FlickeringGrid } from "@/components/ui/flickering-grid"
import { Globe } from "@/components/ui/globe"
import { AnimatedBeam } from "@/components/ui/animated-beam"
import { AnimatedList } from "@/components/ui/animated-list"
import { TextReveal } from "@/components/ui/text-reveal"
import { Safari } from "@/components/ui/safari"
import { BorderBeam } from "@/components/ui/border-beam"
import { Meteors } from "@/components/ui/meteors"
import { AuroraText } from "@/components/ui/aurora-text"
import { ShimmerButton } from "@/components/ui/shimmer-button"
import { BlurFade } from "@/components/ui/blur-fade"
import { OrbitingCircles } from "@/components/ui/orbiting-circles"

export { ScrollProgress, BlurFade, BorderBeam }

export function HeroParticles() {
  return <Particles className="pointer-events-none absolute inset-0 z-0" quantity={120} color="#6366f1" ease={60} />
}

export function Velocity() {
  return (
    <section className="py-10">
      <ScrollVelocityContainer className="text-4xl font-semibold tracking-tight text-muted-foreground/60 md:text-6xl">
        <ScrollVelocityRow baseVelocity={3} direction={1}>Ship faster · Sleep better · Automate the boring parts · </ScrollVelocityRow>
        <ScrollVelocityRow baseVelocity={3} direction={-1}>Northwind · Acme · Globex · Initech · Hooli · Vandelay · Stark · </ScrollVelocityRow>
      </ScrollVelocityContainer>
    </section>
  )
}

export function Stats() {
  const items: [number, string, number][] = [[12000, "teams onboarded", 0], [99.98, "uptime %", 2], [42, "countries", 0], [3.4, "hours saved a day", 1]]
  return (
    <section className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border px-6 py-20">
      <FlickeringGrid className="absolute inset-0 -z-0 [mask-image:radial-gradient(500px_circle_at_center,white,transparent)]" squareSize={4} gridGap={6} color="#6366f1" maxOpacity={0.25} flickerChance={0.1} />
      <div className="relative grid grid-cols-2 gap-10 text-center md:grid-cols-4">
        {items.map(([v, l, d]) => (
          <div key={l}><div className="text-5xl font-semibold tracking-tight"><NumberTicker value={v} decimalPlaces={d} /></div><div className="mt-2 text-sm text-muted-foreground">{l}</div></div>
        ))}
      </div>
    </section>
  )
}

const Dot = React.forwardRef<HTMLDivElement, { label: string }>(({ label }, ref) => (
  <div ref={ref} className="z-10 flex size-14 items-center justify-center rounded-full border bg-background text-xs font-semibold shadow-sm">{label}</div>
))
Dot.displayName = "Dot"

export function Integrations() {
  const c = React.useRef<HTMLDivElement>(null)
  const hub = React.useRef<HTMLDivElement>(null)
  const r0 = React.useRef<HTMLDivElement>(null)
  const r1 = React.useRef<HTMLDivElement>(null)
  const r2 = React.useRef<HTMLDivElement>(null)
  const r3 = React.useRef<HTMLDivElement>(null)
  const r4 = React.useRef<HTMLDivElement>(null)
  const r5 = React.useRef<HTMLDivElement>(null)
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-24 md:grid-cols-2">
      <div>
        <p className="text-sm font-medium text-indigo-500">Integrations</p>
        <h2 className="mt-2 text-4xl font-semibold tracking-tight">Plugs into the tools you already use</h2>
        <p className="mt-4 text-muted-foreground">Every connection streams into one place. No glue code, no nightly exports.</p>
      </div>
      <div ref={c} className="relative flex h-80 items-center justify-between rounded-3xl border bg-muted/30 p-10">
        <div className="flex flex-col justify-between gap-6">
          <Dot ref={r0} label="Slack" />
          <Dot ref={r1} label="Gmail" />
          <Dot ref={r2} label="Notion" />
        </div>
        <div ref={hub} className="z-10 flex size-20 items-center justify-center rounded-2xl bg-foreground text-sm font-semibold text-background shadow-lg">Hub</div>
        <div className="flex flex-col justify-between gap-6">
          <Dot ref={r3} label="Stripe" />
          <Dot ref={r4} label="GitHub" />
          <Dot ref={r5} label="Linear" />
        </div>
        <AnimatedBeam containerRef={c} fromRef={r0} toRef={hub} curvature={-40} duration={4} />
        <AnimatedBeam containerRef={c} fromRef={r1} toRef={hub} duration={4} delay={0.3} />
        <AnimatedBeam containerRef={c} fromRef={r2} toRef={hub} curvature={40} duration={4} delay={0.6} />
        <AnimatedBeam containerRef={c} fromRef={r3} toRef={hub} curvature={-40} reverse duration={4} delay={0.9} />
        <AnimatedBeam containerRef={c} fromRef={r4} toRef={hub} reverse duration={4} delay={1.2} />
        <AnimatedBeam containerRef={c} fromRef={r5} toRef={hub} curvature={40} reverse duration={4} delay={1.5} />
      </div>
    </section>
  )
}

export function GlobalAndLive() {
  const events = ["Dana signed the pilot scope", "Invoice #4821 paid", "Deploy to prod finished", "Priya booked a demo", "New lead from LinkedIn", "Weekly report sent"]
  return (
    <section className="mx-auto grid max-w-6xl gap-6 px-6 py-12 md:grid-cols-2">
      <div className="relative h-[420px] overflow-hidden rounded-3xl border p-8">
        <h3 className="text-2xl font-semibold tracking-tight">Runs in 42 countries</h3>
        <p className="mt-2 text-muted-foreground">Edge regions close to every customer.</p>
        <Globe className="top-28" />
      </div>
      <div className="relative h-[420px] overflow-hidden rounded-3xl border p-8">
        <h3 className="text-2xl font-semibold tracking-tight">Live activity</h3>
        <p className="mt-2 mb-6 text-muted-foreground">What your agents did in the last minute.</p>
        <AnimatedList delay={1400}>
          {events.map((e) => <div key={e} className="w-full rounded-2xl border bg-background p-4 text-sm shadow-sm">{e}</div>)}
        </AnimatedList>
      </div>
    </section>
  )
}

export function Orbit() {
  return (
    <section className="relative mx-auto flex h-[460px] max-w-6xl items-center justify-center overflow-hidden">
      <div className="z-10 text-center"><h3 className="text-3xl font-semibold tracking-tight">One hub. Every app.</h3></div>
      <OrbitingCircles radius={140} iconSize={44}>{["S", "G", "N", "St"].map((x) => <div key={x} className="flex size-11 items-center justify-center rounded-full border bg-background text-xs font-semibold">{x}</div>)}</OrbitingCircles>
      <OrbitingCircles radius={210} reverse iconSize={36}>{["Gh", "Li", "Hb"].map((x) => <div key={x} className="flex size-9 items-center justify-center rounded-full border bg-background text-xs font-semibold">{x}</div>)}</OrbitingCircles>
    </section>
  )
}

export function Reveal() {
  return <TextReveal>Your team stops chasing updates. The work reports itself, and you get your evenings back.</TextReveal>
}

export function ProductShot() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <div className="relative overflow-hidden rounded-2xl">
        <Safari url="app.northwind.dev" imageSrc="/panelo.jpg" className="size-full" />
        <BorderBeam size={260} duration={10} />
      </div>
    </section>
  )
}

export function FinalCta() {
  return (
    <section className="relative mx-6 my-24 flex h-[420px] flex-col items-center justify-center gap-6 overflow-hidden rounded-3xl border bg-foreground text-background">
      <Meteors number={30} />
      <h2 className="z-10 text-center text-5xl font-semibold tracking-tight">Ready to <AuroraText>ship</AuroraText> it?</h2>
      <ShimmerButton className="z-10">Start free</ShimmerButton>
    </section>
  )
}
