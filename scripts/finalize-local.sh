#!/usr/bin/env bash
set -euo pipefail
npx supabase start > /tmp/casa-tahona-local-start.log 2>&1
npx supabase db reset --local --yes
node scripts/configure-local.mjs
node scripts/seed-local.mjs
docker compose up -d
