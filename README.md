# HAHA · Pets Universe clan tracker

Dashboard for the **HAHA** clan on [Pets Universe](https://petsuniverse.org/clan/c1ik6lc3cmzs).
It reads the game's public API and shows war points, donated rubies, members,
activity, rankings, war rewards and tracked progress over time.

## Run it

```sh
bun install
bun run dev        # http://localhost:5173 (Vite + the Worker in workerd)
bun run build      # dist/client (assets) + dist/haha_pets_universe_tracker/index.js (Worker)
bun run typecheck
bun test tests
```

## Data

All numbers come from the public, read-only API:

```
GET https://petsuniverse.org/api/public.php?r=clan&id=c1ik6lc3cmzs
GET https://petsuniverse.org/api/public.php?r=clans&sort=season
GET https://petsuniverse.org/api/public.php?r=meta
GET https://petsuniverse.org/api/public.php?r=warplayers
```

That API only answers same-origin requests, so the browser never calls it
directly. `src/worker/index.ts` proxies it at `/api/public`, forwarding only an
allowlist of routes (`clan`, `clans`, `meta`, `warplayers`, `boards`, `player`,
`players`) and parameters (`r`, `id`, `q`, `sort`) with a 30 s cache.

The member roster (`clan.members`) is only filled in while the clan is in an
active war; the UI shows an empty state when the API returns no members.

## Structure

- `src/lib/pets.ts` — API client, response types, Czech number/date formatting.
- `src/dashboard/Tracker.tsx` — data loading, 60 s auto-refresh, snapshot history.
- `src/dashboard/panels.tsx` — clan header, stat grid, ranking and war panels.
- `src/dashboard/tables.tsx` — members, clan leaderboard, history panels.
- `src/dashboard/ui.tsx` — cards, pills, bars, sparkline, empty states.
- `src/worker/index.ts` — Cloudflare Worker (API proxy + static assets).
- `src/styles.css` — design tokens (dark blue palette), squircle radii, `depth` edge.

Snapshot history (points, rubies, ranks) is stored in the visitor's browser via
`localStorage` under `petsuniverse.haha.history.v1`, one entry per 5 minutes.

## Deploy

`deploy.json` points at the build output. After `bun run build`, deploy
`dist/` with the Freebuff Sites `sites_deploy` tool (or any Workers-compatible
host). The API proxy is part of the Worker, so the hosting must run it — a
static host such as GitHub Pages can serve the files but not the `/api/public`
proxy, so the dashboard would have no data there.

```sh
bunx wrangler deploy   # or: npx wrangler deploy
```

Unofficial fan project. Data belongs to Pets Universe / Lip Builds; not affiliated.
