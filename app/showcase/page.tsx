"use client"

import { AgentSessionHero } from "@/components/agent-session-hero"
import { RerouteFeatures } from "@/components/reroute-features"
import { ThroughlineFeature } from "@/components/throughline-feature"
import Bento from "@/components/shadcn-space/blocks/bento-grid-01/bentogrid"
import { JotPricing } from "@/components/jot-pricing"
import Testimonials from "@/components/shadcn-space/blocks/testimonial-01/testimonial"
import Faq from "@/components/shadcn-space/blocks/faq-01/faq"
import Footer from "@/components/shadcn-space/blocks/footer-01/footer"
import { ScrollProgress, BlurFade, BorderBeam, HeroParticles, Velocity, Stats, Integrations, GlobalAndLive, Orbit, Reveal, ProductShot, FinalCta } from "./magic"

const F = ({ children }: { children: React.ReactNode }) => <BlurFade inView delay={0.08}>{children}</BlurFade>

export default function Showcase() {
  return (
    <main className="overflow-x-hidden">
      <ScrollProgress className="top-0 z-50" />
      <div className="relative"><HeroParticles /><div className="relative z-10"><AgentSessionHero /></div></div>
      <Velocity />
      <F><Stats /></F>
      <F><RerouteFeatures /></F>
      <F><Integrations /></F>
      <F><GlobalAndLive /></F>
      <F><ThroughlineFeature /></F>
      <Reveal />
      <F><ProductShot /></F>
      <F><Bento /></F>
      <F><Orbit /></F>
      <F><Testimonials /></F>
      <F><JotPricing /></F>
      <F><Faq /></F>
      <FinalCta />
      <Footer />
    </main>
  )
}
