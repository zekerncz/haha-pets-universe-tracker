// Klient a typy pro veřejné API petsuniverse.org
// (GET https://petsuniverse.org/api/public.php?r=…, bez klíče, jen pro čtení).
// Prohlížeč volá vlastní Worker proxy na /api/public, protože upstream
// nepovoluje cross-origin požadavky.

export const CLAN_ID = 'c1ik6lc3cmzs'
export const CLAN_URL = 'https://petsuniverse.org/clan/c1ik6lc3cmzs'

export type ClanMember = {
  u: number
  d: string
  r: number
  c?: number | null
  p?: number | null
}

export type Clan = {
  id: string
  name: string
  tag: string
  icon: number
  color: string
  points: number
  rubies: number
  mc: number
  mode: string
  req: number
  rep: number | null
  level: number | null
  leader: string | null
  motd: string | null
  created: number | null
  rank_global: number | null
  rank_season: number | null
  members: ClanMember[]
  at: number
}

export type ClanSummary = Omit<Clan, 'members' | 'motd' | 'created' | 'req'>

export type Reward = {
  f: number
  t: number
  label: string
  kind: string
  key: string | null
  name: string
  amount: number
  icon: number
  tip: string
}

export type Boost = {
  f: number
  t: number
  pct: number
  days: number
  label: string
  rarity: string
  icon: number
}

export type Battle = {
  id: string
  name: string
  start: number
  end: number
  settled: boolean
  next: { name: string; start: number } | null
  src: string
  min: number
  top: number
  info: string[]
  rewards: Reward[]
  boosts: Boost[]
  bb: string[]
}

export type Meta = {
  ok: boolean
  players_off: boolean
  live: boolean
  now: number
  updated: number
  next: number
  items: number
  cap: number
  hatches24h: number
  clans: number
  players: number
  battle: Battle
}

export type WarPlayer = { uid: number; display: string; n: number }

export type ClansResponse = {
  ok: boolean
  list: ClanSummary[]
  battle: Battle
  stats: { clans: number; points: number; players: number; at: number }
}

export type ClanResponse = { ok: boolean; clan: Clan }
export type WarResponse = { ok: boolean; list: WarPlayer[]; battle: Battle }

export async function publicApi<T>(
  params: Record<string, string | number>,
  signal?: AbortSignal,
): Promise<T> {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) query.set(key, String(value))
  const response = await fetch(`/api/public?${query.toString()}`, {
    signal,
    headers: { accept: 'application/json' },
  })
  if (!response.ok) throw new Error(`Pets Universe API odpovědělo ${response.status}`)
  return (await response.json()) as T
}

const numberFormat = new Intl.NumberFormat('cs-CZ')

export function fmtInt(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return '—'
  return numberFormat.format(Math.round(value))
}

export function fmtCompact(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return '—'
  const units: Array<[number, string]> = [
    [1e15, 'Q'],
    [1e12, 'T'],
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'K'],
  ]
  for (const [size, suffix] of units) {
    if (Math.abs(value) >= size) {
      const scaled = value / size
      const digits = Math.abs(scaled) >= 100 ? 0 : Math.abs(scaled) >= 10 ? 1 : 2
      return `${scaled.toLocaleString('cs-CZ', { maximumFractionDigits: digits })}${suffix}`
    }
  }
  return numberFormat.format(value)
}

export function fmtPct(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return '—'
  return `${(value * 100).toLocaleString('cs-CZ', { maximumFractionDigits: digits })} %`
}

export function fmtDate(timestamp: number | null | undefined): string {
  if (!timestamp) return '—'
  return new Date(timestamp * 1000).toLocaleString('cs-CZ', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function fmtTime(timestamp: number | null | undefined): string {
  if (!timestamp) return '—'
  return new Date(timestamp * 1000).toLocaleString('cs-CZ', {
    day: 'numeric',
    month: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function fmtRelative(timestamp: number | null | undefined, nowSeconds = Date.now() / 1000): string {
  if (!timestamp) return '—'
  const diff = Math.max(0, Math.round(nowSeconds - timestamp))
  if (diff < 60) return `před ${diff} s`
  if (diff < 3600) return `před ${Math.round(diff / 60)} min`
  if (diff < 86_400) return `před ${Math.round(diff / 3600)} h`
  return fmtDate(timestamp)
}

export function fmtCountdown(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds))
  const days = Math.floor(total / 86_400)
  const hours = Math.floor((total % 86_400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  if (days > 0) return `${days} d ${hours} h`
  if (hours > 0) return `${hours} h ${minutes} min`
  if (minutes > 0) return `${minutes} min`
  return `${total} s`
}

export function roleName(role: number): string {
  if (role === 3) return 'Vůdce'
  if (role === 2) return 'Důstojník'
  return 'Člen'
}

export function share(part: number | null | undefined, total: number | null | undefined): number {
  if (!part || !total) return 0
  return Math.min(1, part / total)
}

export function rewardFor(battle: Battle | undefined, rank: number | null | undefined): Reward | null {
  if (!battle || !rank) return null
  return battle.rewards.find((reward) => rank >= reward.f && rank <= reward.t) ?? null
}

export function boostFor(battle: Battle | undefined, rank: number | null | undefined): Boost | null {
  if (!battle || !rank) return null
  return battle.boosts.find((boost) => rank >= boost.f && rank <= boost.t) ?? null
}

export function initials(name: string): string {
  const cleaned = name.trim()
  if (!cleaned) return '?'
  const parts = cleaned.split(/\s+/)
  if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase()
  return cleaned.slice(0, 2).toUpperCase()
}
