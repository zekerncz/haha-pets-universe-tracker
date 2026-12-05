import { useCallback, useEffect, useState } from 'react'
import { ExternalLink, RefreshCw } from 'lucide-react'

import { Button } from '../components/Button'
import { Container } from '../components/Container'
import {
  CLAN_ID,
  CLAN_URL,
  fmtRelative,
  publicApi,
  type ClanResponse,
  type ClansResponse,
  type Meta,
  type WarResponse,
} from '../lib/pets'
import { cx } from '../lib/cx'
import { ClanHero, RankPanel, StatsGrid, WarPanel } from './panels'
import { ClansTable, HistoryPanel, MembersPanel } from './tables'
import type { DashboardData, Snapshot } from './types'
import { Card } from './ui'

const STORAGE_KEY = 'petsuniverse.haha.history.v1'
const REFRESH_MS = 60_000
const SNAPSHOT_MS = 5 * 60
const MAX_SNAPSHOTS = 400

function readSnapshots(): Snapshot[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (entry): entry is Snapshot =>
        !!entry &&
        typeof entry === 'object' &&
        typeof (entry as Snapshot).t === 'number' &&
        typeof (entry as Snapshot).points === 'number',
    )
  } catch {
    return []
  }
}

function writeSnapshots(snapshots: Snapshot[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshots))
  } catch {
    // Soukromý režim / plné úložiště: historie prostě zůstane jen v paměti.
  }
}

function appendSnapshot(snapshots: Snapshot[], next: Snapshot): Snapshot[] {
  const last = snapshots[snapshots.length - 1]
  if (last && next.t - last.t < SNAPSHOT_MS) {
    return [snapshots.slice(0, -1), { ...next, t: last.t }].flat()
  }
  return [...snapshots, next].slice(-MAX_SNAPSHOTS)
}

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: DashboardData }

export function Tracker() {
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const [snapshots, setSnapshots] = useState<Snapshot[]>(() => readSnapshots())
  const [fetchedAt, setFetchedAt] = useState(() => Date.now())
  const [tick, setTick] = useState(() => Date.now())
  const [busy, setBusy] = useState(false)

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const [clanPayload, meta, clansPayload, warPayload] = await Promise.all([
        publicApi<ClanResponse>({ r: 'clan', id: CLAN_ID }, signal),
        publicApi<Meta>({ r: 'meta' }, signal),
        publicApi<ClansResponse>({ r: 'clans', sort: 'season' }, signal),
        publicApi<WarResponse>({ r: 'warplayers' }, signal).catch(() => null),
      ])
      if (!clanPayload.ok || !clanPayload.clan) throw new Error('Klan HAHA nebyl v API nalezen.')
      setState({
        status: 'ready',
        data: {
          clan: clanPayload.clan,
          meta,
          clans: clansPayload.list ?? [],
          warPlayers: warPayload?.list ?? [],
          battle: clansPayload.battle ?? meta.battle ?? warPayload?.battle,
        },
      })
      setFetchedAt(Date.now())
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      const message = error instanceof Error ? error.message : 'Neznámá chyba'
      setState((previous) =>
        previous.status === 'ready' ? previous : { status: 'error', message },
      )
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    void load(controller.signal)
    const poll = window.setInterval(() => void load(controller.signal), REFRESH_MS)
    const clock = window.setInterval(() => setTick(Date.now()), 1000)
    return () => {
      controller.abort()
      window.clearInterval(poll)
      window.clearInterval(clock)
    }
  }, [load])

  useEffect(() => {
    if (state.status !== 'ready') return
    const { clan } = state.data
    setSnapshots((previous) => {
      const next = appendSnapshot(previous, {
        t: Math.round(Date.now() / 1000),
        points: clan.points,
        rubies: clan.rubies,
        mc: clan.mc,
        rankGlobal: clan.rank_global,
        rankSeason: clan.rank_season,
        rep: clan.rep,
      })
      if (next !== previous) writeSnapshots(next)
      return next
    })
  }, [state])

  const serverNow =
    state.status === 'ready' ? state.data.meta.now + (tick - fetchedAt) / 1000 : tick / 1000
  const nextRefresh = Math.max(0, REFRESH_MS / 1000 - (tick - fetchedAt) / 1000)

  const refresh = useCallback(async () => {
    setBusy(true)
    await load()
    setBusy(false)
  }, [load])

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur-md">
        <Container className="flex h-16 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="round grid size-9 shrink-0 place-items-center bg-gradient-to-br from-accent to-accent-3 text-[12px] font-bold text-bg">
              HA
            </div>
            <div className="min-w-0">
              <div className="truncate text-[13px] font-semibold leading-none">Pets Universe tracker</div>
              <div className="mt-1 truncate text-[11px] text-faint">klan HAHA · neoficiální</div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden items-center gap-1.5 text-[11px] text-faint sm:flex">
              <span
                className={cx(
                  'size-1.5 rounded-full',
                  state.status === 'error' ? 'bg-accent-3' : 'bg-emerald-400',
                )}
              />
              {state.status === 'ready' ? `obnoveno ${fmtRelative(fetchedAt / 1000, tick / 1000)}` : 'připojuji…'}
            </span>
            <Button variant="secondary" onClick={refresh} disabled={busy} aria-label="Obnovit data">
              <RefreshCw className={cx(busy && 'animate-spin')} />
              <span className="hidden sm:inline">Obnovit</span>
            </Button>
            <Button href={CLAN_URL} target="_blank" rel="noreferrer">
              <span className="hidden sm:inline">Profil klanu</span>
              <ExternalLink />
            </Button>
          </div>
        </Container>
      </header>

      <main>
        <Container className="space-y-4 py-5 sm:space-y-6 sm:py-8">
          {state.status === 'loading' ? <Loading /> : null}

          {state.status === 'error' ? (
            <Card>
              <h2 className="text-[17px] font-semibold">Data se nepodařilo načíst</h2>
              <p className="mt-2 text-[13px] text-muted">{state.message}</p>
              <p className="mt-1 text-[12px] text-faint">
                API petsuniverse.org mohlo být dočasně nedostupné. Zkus to znovu za chvíli.
              </p>
              <Button className="mt-4" variant="secondary" onClick={refresh} disabled={busy}>
                <RefreshCw className={cx(busy && 'animate-spin')} /> Zkusit znovu
              </Button>
            </Card>
          ) : null}

          {state.status === 'ready' ? (
            <>
              <ClanHero clan={state.data.clan} meta={state.data.meta} serverNow={serverNow} />
              <StatsGrid clan={state.data.clan} meta={state.data.meta} />
              <div className="grid gap-4 sm:gap-6 lg:grid-cols-[1.35fr_1fr]">
                <RankPanel clan={state.data.clan} clans={state.data.clans} meta={state.data.meta} />
                <WarPanel
                  battle={state.data.battle}
                  clan={state.data.clan}
                  warPlayers={state.data.warPlayers}
                  meta={state.data.meta}
                  serverNow={serverNow}
                />
              </div>
              <div className="grid gap-4 sm:gap-6 lg:grid-cols-[1.35fr_1fr]">
                <ClansTable clan={state.data.clan} clans={state.data.clans} />
                <HistoryPanel snapshots={snapshots} clan={state.data.clan} />
              </div>
              <MembersPanel
                clan={state.data.clan}
                warActive={serverNow <= (state.data.battle?.end ?? 0)}
              />
              <p className="px-1 text-[11px] text-faint">
                Automatická obnova každých {REFRESH_MS / 1000} s · další za{' '}
                {Math.ceil(nextRefresh)} s · zdroj: veřejné API petsuniverse.org
              </p>
            </>
          ) : null}
        </Container>
      </main>

      <footer className="border-t border-line py-8">
        <Container className="flex flex-col gap-2 text-[12px] text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>
            Neoficiální fanouškový tracker klanu HAHA. Data z veřejného API petsuniverse.org, nejsme spojeni s Lip
            Builds.
          </p>
          <a className="inline-flex items-center gap-1.5 text-muted hover:text-fg" href={CLAN_URL} target="_blank" rel="noreferrer">
            petsuniverse.org/clan <ExternalLink className="size-3.5" />
          </a>
        </Container>
      </footer>
    </div>
  )
}

function Loading() {
  return (
    <div className="space-y-4 sm:space-y-6">
      <Card className="h-52 animate-pulse bg-surface-2/40" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <Card key={index} className="h-24 animate-pulse bg-surface-2/30 p-4" />
        ))}
      </div>
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-[1.35fr_1fr]">
        <Card className="h-72 animate-pulse bg-surface-2/30" />
        <Card className="h-72 animate-pulse bg-surface-2/30" />
      </div>
    </div>
  )
}
