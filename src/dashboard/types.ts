import type { Battle, Clan, ClanSummary, Meta, WarPlayer } from '../lib/pets'

export type Snapshot = {
  t: number
  points: number
  rubies: number
  mc: number
  rankGlobal: number | null
  rankSeason: number | null
  rep: number | null
}

export type DashboardData = {
  clan: Clan
  meta: Meta
  clans: ClanSummary[]
  warPlayers: WarPlayer[]
  battle: Battle | undefined
}
