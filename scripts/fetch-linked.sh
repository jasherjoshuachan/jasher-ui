#!/usr/bin/env bash
# Installs the keyframeui sections from keyframeui's own registry.
# keyframeui publishes no licence, so this repo links to it instead of re-hosting its code.
set -euo pipefail
cd "$(dirname "$0")/.."
items=()
while IFS= read -r n; do [ -n "$n" ] && items+=("@keyframeui/$n"); done < lib/linked-keyframeui.txt
npx --yes shadcn@latest add "${items[@]}" -y --overwrite
git checkout -- components.json package.json package-lock.json 2>/dev/null || true
