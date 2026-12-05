import { Hono } from 'hono'

// The Worker in front of the static site: a proxy for the read-only Pets
// Universe public API (same-origin only upstream), so the browser can fetch
// clan data through this site.
type Env = {
  ASSETS: Fetcher
}

const UPSTREAM = 'https://petsuniverse.org/api/public.php'
const ROUTES = new Set(['meta', 'clan', 'clans', 'warplayers', 'boards', 'player', 'players'])
const PARAMS = new Set(['r', 'id', 'q', 'sort'])
const MAX_PARAM_LENGTH = 64

const app = new Hono<{ Bindings: Env }>()

app.get('/api/public', async (c) => {
  const route = c.req.query('r') ?? ''
  if (!ROUTES.has(route)) return c.json({ ok: false, error: 'bad_route' }, 400)

  const url = new URL(UPSTREAM)
  for (const [key, value] of Object.entries(c.req.query())) {
    if (!PARAMS.has(key)) continue
    if (value.length > MAX_PARAM_LENGTH) return c.json({ ok: false, error: 'bad_param' }, 400)
    url.searchParams.set(key, value)
  }

  try {
    const upstream = await fetch(url, {
      headers: { accept: 'application/json' },
      cf: { cacheTtl: 30, cacheEverything: true },
    } as RequestInit)

    if (!upstream.ok) {
      return c.json({ ok: false, error: `upstream_${upstream.status}` }, 502)
    }

    return new Response(await upstream.text(), {
      status: 200,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'public, max-age=30',
      },
    })
  } catch {
    return c.json({ ok: false, error: 'upstream_unreachable' }, 502)
  }
})

app.all('/api/*', (c) => c.json({ error: 'Not found.' }, 404))

app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
