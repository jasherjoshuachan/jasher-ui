#!/usr/bin/env bash
# Repo checks: pinned Node, type check, lint, production build.
set -euo pipefail
cd "$(dirname "$0")/.."
if command -v fnm >/dev/null 2>&1 && [ -f .node-version ]; then eval "$(fnm env)"; fnm use --install-if-missing "$(cat .node-version)" >/dev/null; fi
[ -f components/agent-session-hero.tsx ] || ./scripts/fetch-linked.sh
npx tsc --noEmit
npx eslint app lib --quiet
npx next build
