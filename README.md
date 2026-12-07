# jasher-starter

Personal default for new sites and apps. Private: some sections come from registries whose licence is not confirmed.

## What's inside

- **Base:** shadcn/ui, Vega preset, all 63 components (`components/ui`).
- **Sections:** 105 free blocks, browsable at `/catalog`.
  - keyframeui (heroes, features, pricing, stats, CTAs, footers). Licence UNVERIFIED: no public repo. Keep this repo private.
  - shadcn-space free tier (MIT). The rest of shadcn-space is paid and not included.
  - panelo free parts (MIT): stats, tables, charts, profile, login, settings, sidebars.
- **Motion:** Magic UI pieces (MIT) in `components/ui` (marquee, blur-fade, number-ticker, globe, animated-beam, text-reveal, safari, border-beam, meteors, aurora-text and more).
- **Showcase:** `/showcase` combines picks plus the motion layer.

Defaults marked ★ in the catalog: pricing (jot-pricing, plan-fit-pricing, shadcn-space pricing-01) and footers (keyframeui echo-reel-footer, echo-reel-footer-demo, seam-footer-demo).

## Using it for a new project

1. Copy the repo (or use it as a GitHub template once pushed).
2. Open `/catalog`, pick the sections for the page.
3. Import them into your page from `components/...` (the catalog page for each section shows its import in `app/catalog/<slug>/page.tsx`).
4. Delete unused sections and the `app/catalog` and `app/showcase` routes before shipping.
5. Apply the brand: colours and fonts in `app/globals.css`.

## Checks

`scripts/verify.sh` runs the type check, lint and production build.

## Sources

Section research and sweep data: `ui-atlas-lab` repo, branch `preset-compare`.
