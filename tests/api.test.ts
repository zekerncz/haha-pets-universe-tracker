import { expect, test } from 'bun:test'
import app from '../src/worker/index'

test('the site is public and the proxy only forwards allowlisted routes', async () => {
  for (const query of ['', 'r=login', 'r=nope', 'r=clan&id=' + 'x'.repeat(80)]) {
    const response = await app.request(`https://example.test/api/public?${query}`)
    expect(response.status).toBe(400)
    expect((await response.json()).error).toBeString()
  }
})

test('unknown API routes never fall through to HTML', async () => {
  const missing = await app.request('https://example.test/api/missing')
  expect(missing.status).toBe(404)
  expect((await missing.json()).error).toBeString()
})
