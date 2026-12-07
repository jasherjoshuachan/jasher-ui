# jasher-ui

A curated shadcn/ui kit and registry: base components, landing-page sections, dashboard parts and motion, picked by Jasher. Browse it at `/catalog`, see it combined at `/showcase`.

## What's inside

| Source | What | Licence | How it's included |
|---|---|---|---|
| shadcn/ui | 63 base components (Vega style) | MIT | Copied |
| Magic UI | 30 motion components | MIT | Copied |
| panelo | 23 dashboard parts (stats, tables, charts, profile, login, settings, sidebars) | MIT | Copied |
| shadcn-space | 25 free sections | MIT | Copied |
| keyframeui | 57 animated sections | No published licence | **Linked**, installed from keyframeui's own registry |

Credits and licence texts: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Use the registry in any project

Add to your project's `components.json`:

```json
{
  "registries": {
    "@jasher": "https://raw.githubusercontent.com/jasherjoshuachan/jasher-ui/main/public/r/{name}.json"
  }
}
```

Then add any section by name:

```bash
npx shadcn@latest add @jasher/jot-pricing @jasher/pricing-01 @jasher/number-ticker
```

keyframeui items are pointers: adding `@jasher/jot-pricing` installs it from keyframeui directly.

## Work on this repo

```bash
npm ci
./scripts/fetch-linked.sh   # pulls the linked keyframeui sections (not committed)
npm run dev                 # /catalog and /showcase
./scripts/verify.sh         # type check, lint, build (runs fetch-linked if needed)
npx shadcn@latest build     # rebuilds public/r from registry.json
```

Defaults marked ★ in the catalog: pricing (jot-pricing, plan-fit-pricing, pricing-01) and footers (echo-reel-footer, echo-reel-footer-demo, seam-footer-demo).
