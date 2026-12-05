import { fmtCompact, fmtDate, fmtInt, fmtPct, initials, roleName, share, type Clan, type ClanSummary } from '../lib/pets'
import type { Snapshot } from './types'
import { cx } from '../lib/cx'
import { Bar, Card, EmptyState, SectionHeading, Sparkline } from './ui'

const rankTone = (rank: number | null) => {
  if (rank === 1) return 'text-accent-2'
  if (rank === 2) return 'text-fg'
  if (rank === 3) return 'text-accent'
  return 'text-faint'
}

export function MembersPanel({ clan, warActive }: { clan: Clan; warActive: boolean }) {
  const members = [...(clan.members ?? [])].sort(
    (a, b) => (b.p ?? 0) - (a.p ?? 0) || (b.c ?? 0) - (a.c ?? 0),
  )
  const topRubies = members.reduce((max, member) => Math.max(max, member.c ?? 0), 0)

  return (
    <Card id="clenove">
      <SectionHeading
        eyebrow="Členové"
        title={`Kdo co poslal (${clan.mc} členů)`}
        hint="Rubies, které každý člen daroval klanu, a jeho war body v aktuální válce."
        right={<span className="text-[12px] text-faint">{members.length} v seznamu</span>}
      />

      {members.length ? (
        <div className="-mx-1 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-[13px]">
            <thead>
              <tr className="text-left text-[11px] font-medium tracking-wide text-faint uppercase">
                <th className="px-1 py-2">#</th>
                <th className="px-1 py-2">Hráč</th>
                <th className="px-1 py-2">Role</th>
                <th className="px-1 py-2 text-right">Rubies darováno</th>
                <th className="px-1 py-2 text-right">War body</th>
                <th className="px-1 py-2 pl-4">Podíl na darech</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member, index) => (
                <tr key={member.u} className="border-t border-line">
                  <td className={cx('px-1 py-2.5 tabular-nums', rankTone(index + 1))}>{index + 1}</td>
                  <td className="max-w-[220px] truncate px-1 py-2.5 font-medium">{member.d}</td>
                  <td className="px-1 py-2.5 text-muted">{roleName(member.r)}</td>
                  <td className="px-1 py-2.5 text-right tabular-nums" title={fmtInt(member.c)}>
                    {fmtCompact(member.c)}
                  </td>
                  <td className="px-1 py-2.5 text-right tabular-nums" title={fmtInt(member.p)}>
                    {fmtCompact(member.p)}
                  </td>
                  <td className="w-[140px] px-1 py-2.5 pl-4">
                    <Bar value={share(member.c, topRubies)} max={1} />
                    <span className="mt-1 block text-[10.5px] text-faint">
                      {fmtPct(share(member.c, clan.rubies))} z klanu
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-line-strong text-[12px]">
                <td />
                <td className="px-1 py-2.5 text-muted">Celkem</td>
                <td />
                <td className="px-1 py-2.5 text-right font-semibold tabular-nums">{fmtCompact(clan.rubies)}</td>
                <td className="px-1 py-2.5 text-right font-semibold tabular-nums">{fmtCompact(clan.points)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <EmptyState title="API teď neposílá seznam členů">
          Veřejné API vrací u klanu prázdné pole <code>members</code> — stejně se to dnes chová i na
          petsuniverse.org/clan. Jakmile klan vstoupí do aktivní války, seznam se naplní a tabulka se
          ukáže sama. {warActive ? 'Válka právě běží, zkus obnovit za chvíli.' : 'Nejbližší válka začne podle API později.'}
        </EmptyState>
      )}
    </Card>
  )
}

export function ClansTable({ clan, clans }: { clan: Clan; clans: ClanSummary[] }) {
  const season = clans
    .filter((entry) => entry.rank_season != null)
    .sort((a, b) => (a.rank_season ?? 0) - (b.rank_season ?? 0))

  const ownIndex = season.findIndex((entry) => entry.id === clan.id)
  const visible = new Set<number>()
  for (let i = 0; i < Math.min(10, season.length); i += 1) visible.add(i)
  if (ownIndex >= 0) {
    for (let i = ownIndex - 2; i <= ownIndex + 2; i += 1) {
      if (i >= 0 && i < season.length) visible.add(i)
    }
  }
  const rows = [...visible].sort((a, b) => a - b).map((index) => season[index])

  return (
    <Card id="zebricek">
      <SectionHeading
        eyebrow="Žebříček"
        title="Klanová válka"
        hint="Top 10 klanů a okolí HAHA podle war bodů za aktuální sezónu."
        right={<span className="text-[12px] text-faint">top {season.length}</span>}
      />
      {rows.length ? (
        <div className="-mx-1 overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-[13px]">
            <thead>
              <tr className="text-left text-[11px] font-medium tracking-wide text-faint uppercase">
                <th className="px-1 py-2">#</th>
                <th className="px-1 py-2">Klan</th>
                <th className="px-1 py-2 text-right">War body</th>
                <th className="px-1 py-2 text-right">Rubies</th>
                <th className="px-1 py-2 text-right">Členů</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((entry) => {
                const own = entry.id === clan.id
                return (
                  <tr
                    key={entry.id}
                    className={cx('border-t border-line', own && 'bg-accent/[0.07]')}
                  >
                    <td className={cx('px-1 py-2.5 tabular-nums', rankTone(entry.rank_season))}>
                      {entry.rank_season}
                    </td>
                    <td className="px-1 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="round grid size-7 shrink-0 place-items-center text-[10px] font-bold"
                          style={{ backgroundColor: `${entry.color}26`, color: entry.color }}
                          aria-hidden="true"
                        >
                          {initials(entry.name)}
                        </span>
                        <span className={cx('truncate font-medium', own && 'text-accent')}>{entry.name}</span>
                        <span className="shrink-0 text-[10.5px] text-faint">[{entry.tag}]</span>
                      </div>
                    </td>
                    <td className="px-1 py-2.5 text-right tabular-nums" title={fmtInt(entry.points)}>
                      {fmtCompact(entry.points)}
                    </td>
                    <td className="px-1 py-2.5 text-right tabular-nums text-muted" title={fmtInt(entry.rubies)}>
                      {fmtCompact(entry.rubies)}
                    </td>
                    <td className="px-1 py-2.5 text-right tabular-nums text-muted">{entry.mc}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="Žebříček není dostupný">API teď neposílá seznam klanů.</EmptyState>
      )}
    </Card>
  )
}

export function HistoryPanel({ snapshots, clan }: { snapshots: Snapshot[]; clan: Clan }) {
  const first = snapshots[0]
  const last = snapshots[snapshots.length - 1]
  const points = snapshots.map((snapshot) => snapshot.points)
  const pointsDelta = last && first ? last.points - first.points : 0
  const rubiesDelta = last && first ? last.rubies - first.rubies : 0
  const currentRank = last?.rankSeason ?? null

  return (
    <Card id="historic">
      <SectionHeading
        eyebrow="Tracking"
        title="Vývoj v čase"
        hint="Snapshoty se ukládají do tohoto prohlížeče každých 5 minut, dokud máš stránku otevřenou."
        right={<span className="text-[12px] text-faint">{snapshots.length} záznamů</span>}
      />

      {snapshots.length >= 2 ? (
        <>
          <Sparkline values={points} />
          <div className="mt-3 grid grid-cols-2 gap-3 text-[12px]">
            <div>
              <div className="text-faint">War body od {first ? fmtDate(first.t) : '—'}</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-[18px] font-semibold tabular-nums">{fmtCompact(clan.points)}</span>
                <span
                  className={cx(
                    'text-[12px] font-medium tabular-nums',
                    pointsDelta >= 0 ? 'text-emerald-300' : 'text-accent-3',
                  )}
                >
                  {pointsDelta >= 0 ? '+' : '−'}
                  {fmtCompact(Math.abs(pointsDelta))}
                </span>
              </div>
            </div>
            <div>
              <div className="text-faint">Rubies od {first ? fmtDate(first.t) : '—'}</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-[18px] font-semibold tabular-nums">{fmtCompact(clan.rubies)}</span>
                <span
                  className={cx(
                    'text-[12px] font-medium tabular-nums',
                    rubiesDelta >= 0 ? 'text-emerald-300' : 'text-accent-3',
                  )}
                >
                  {rubiesDelta >= 0 ? '+' : '−'}
                  {fmtCompact(Math.abs(rubiesDelta))}
                </span>
              </div>
            </div>
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4 text-[12px]">
            <div>
              <dt className="text-faint">První záznam</dt>
              <dd className="mt-0.5 text-[13px] font-medium">{first ? fmtDate(first.t) : '—'}</dd>
            </div>
            <div>
              <dt className="text-faint">War rank</dt>
              <dd className="mt-0.5 text-[13px] font-medium tabular-nums">
                {currentRank ? `#${currentRank}` : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-faint">Poslední</dt>
              <dd className="mt-0.5 text-[13px] font-medium">{last ? fmtDate(last.t) : '—'}</dd>
            </div>
          </dl>
        </>
      ) : (
        <EmptyState title="Historie se právě začala ukládat">
          První snapshot je uložený. Grafy a rozdíly se objeví po dalším obnovení (nejdřív za 5 minut),
          takže sleduj body a rubies, jak přibývají.
        </EmptyState>
      )}
    </Card>
  )
}
