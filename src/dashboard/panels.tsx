import { Clock, Crown, Flame, Gem, ShieldCheck, Trophy, Users } from 'lucide-react'

import {
  fmtCompact,
  fmtCountdown,
  fmtDate,
  fmtInt,
  fmtPct,
  fmtRelative,
  fmtTime,
  initials,
  rewardFor,
  share,
  type Battle,
  type Clan,
  type ClanSummary,
  type Meta,
  type WarPlayer,
} from '../lib/pets'
import { cx } from '../lib/cx'
import { Bar, Card, EmptyState, Metric, Pill, SectionHeading } from './ui'

const modeLabel: Record<string, string> = {
  invite: 'Jen na pozvání',
  request: 'Na žádost',
  open: 'Otevřený',
}

export function ClanHero({ clan, meta, serverNow }: { clan: Clan; meta: Meta; serverNow: number }) {
  return (
    <Card className="p-0">
      <div className="relative overflow-hidden p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: `radial-gradient(120% 140% at 0% 0%, ${clan.color}2e, transparent 62%)` }}
        />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <div
            className="round grid size-20 shrink-0 place-items-center text-[26px] font-bold"
            style={{ backgroundColor: `${clan.color}26`, color: clan.color }}
            aria-hidden="true"
          >
            {initials(clan.name)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[30px] leading-none font-semibold tracking-tight sm:text-[36px]">{clan.name}</h1>
              <span className="text-[13px] text-faint">[{clan.tag}]</span>
            </div>
            <p className="mt-2 text-[13px] text-muted">
              {clan.leader ? `Vůdce ${clan.leader} · ` : ''}
              {modeLabel[clan.mode] ?? clan.mode} · reputace {clan.rep ?? '—'}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Pill tone="accent">
                <Trophy className="size-3.5" /> #{clan.rank_global ?? '—'} globálně
              </Pill>
              <Pill tone="warn">
                <Flame className="size-3.5" /> #{clan.rank_season ?? '—'} klanová válka
              </Pill>
              <Pill>
                <Users className="size-3.5" /> {clan.mc}/25 členů
              </Pill>
              <Pill tone="good">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                {meta.live ? 'live data' : 'data pozastavena'}
              </Pill>
            </div>
          </div>
          <div className="shrink-0 text-[12px] leading-relaxed text-faint sm:text-right">
            <div>Aktualizováno {fmtRelative(meta.updated, serverNow)}</div>
            <div>Server čas {fmtTime(serverNow)}</div>
            <div>{fmtInt(meta.clans)} klanů · {fmtInt(meta.players)} hráčů</div>
          </div>
        </div>
      </div>
      <dl className="grid grid-cols-2 divide-x divide-line border-t border-line sm:grid-cols-4">
        {[
          ['War body', fmtInt(clan.points), fmtCompact(clan.points)],
          ['Rubies darováno', fmtInt(clan.rubies), fmtCompact(clan.rubies)],
          ['Členů', `${clan.mc}/25`, `${clan.mc} z 25 míst`],
          ['Založeno', clan.created ? fmtDate(clan.created) : '—', 'dle API'],
        ].map(([label, value, hint], index) => (
          <div key={label} className={cx('px-5 py-4', index > 1 && 'max-sm:border-t max-sm:border-line')}>
            <dt className="text-[11px] font-medium tracking-wide text-faint uppercase">{label}</dt>
            <dd className="mt-1 text-[15px] font-semibold tabular-nums" title={hint}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

export function StatsGrid({ clan, meta }: { clan: Clan; meta: Meta }) {
  const members = Math.max(1, clan.mc || 1)
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <Metric
        label="War body"
        value={fmtCompact(clan.points)}
        hint={`${fmtInt(clan.points)} bodů`}
        icon={<Flame />}
      />
      <Metric
        label="Rubies darováno"
        value={fmtCompact(clan.rubies)}
        hint={`${fmtInt(clan.rubies)} rubies`}
        icon={<Gem />}
      />
      <Metric
        label="Body na člena"
        value={fmtCompact(Math.round(clan.points / members))}
        hint={`při ${clan.mc} členech`}
        icon={<Trophy />}
      />
      <Metric
        label="Rubies na člena"
        value={fmtCompact(Math.round(clan.rubies / members))}
        hint={`při ${clan.mc} členech`}
        icon={<Gem />}
      />
      <Metric
        label="Globální rank"
        value={`#${clan.rank_global ?? '—'}`}
        hint={`z ${fmtInt(meta.clans)} klanů`}
        icon={<Crown />}
      />
      <Metric
        label="War rank"
        value={`#${clan.rank_season ?? '—'}`}
        hint="top 25 bere odměny"
        icon={<Flame />}
      />
      <Metric
        label="Reputace"
        value={`${clan.rep ?? '—'}/100`}
        hint={clan.req ? `vstup od ${fmtCompact(clan.req)}` : 'bez minimálního vkladu'}
        icon={<ShieldCheck />}
      />
      <Metric
        label="Poslední sync"
        value={fmtRelative(meta.updated, meta.now)}
        hint={`další ${fmtTime(meta.next)}`}
        icon={<Clock />}
      />
    </div>
  )
}

export function RankPanel({
  clan,
  clans,
  meta,
}: {
  clan: Clan
  clans: ClanSummary[]
  meta: Meta
}) {
  const season = clans
    .filter((entry) => entry.rank_season != null)
    .sort((a, b) => (a.rank_season ?? 0) - (b.rank_season ?? 0))
  const index = season.findIndex((entry) => entry.id === clan.id)
  const above = index > 0 ? season[index - 1] : null
  const leader = season[0] ?? null
  const totalClans = Math.max(meta.clans || 0, season.length || 0)
  const rank = clan.rank_season ?? (index >= 0 ? index + 1 : null)
  const percentile = rank && totalClans ? 1 - rank / totalClans : 0
  const vsLeader = leader ? share(clan.points, leader.points) : 0
  const gap = above ? Math.max(0, above.points - clan.points) : 0

  return (
    <Card id="vysledky">
      <SectionHeading
        eyebrow="Pozice"
        title="Kde HAHA stojí"
        hint="Srovnání s klany kolem sebe v aktuální klanové válce i v celkovém žebříčku."
      />
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-medium tracking-wide text-faint uppercase">War rank</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-[40px] leading-none font-semibold tracking-tight tabular-nums">
              #{rank ?? '—'}
            </span>
            <span className="text-[13px] text-muted">z {fmtInt(totalClans)} klanů</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[11px] font-medium tracking-wide text-faint uppercase">Top</div>
          <div className="mt-1 text-[20px] font-semibold tabular-nums">{fmtPct(percentile, 0)}</div>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <div>
          <div className="mb-2 flex items-baseline justify-between gap-3 text-[12px]">
            <span className="text-muted">Podíl na lídrovi ({leader?.name ?? '—'})</span>
            <span className="font-medium tabular-nums">{fmtPct(vsLeader)}</span>
          </div>
          <Bar value={clan.points} max={leader?.points ?? clan.points} />
        </div>
        {above ? (
          <div className="rounded-card-sm bg-surface-2/60 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="text-[13px]">
                <span className="text-muted">Klan před tebou</span>
                <div className="mt-0.5 font-medium">
                  #{above.rank_season} {above.name}{' '}
                  <span className="text-[11px] text-faint">[{above.tag}]</span>
                </div>
              </div>
              <div className="text-right text-[13px]">
                <span className="text-muted">Chybí</span>
                <div className="mt-0.5 font-medium tabular-nums">{fmtInt(gap)} bodů</div>
              </div>
            </div>
            <Bar className="mt-3" value={clan.points} max={above.points} tone="muted" />
            <div className="mt-2 text-[11px] text-faint">
              {fmtCompact(clan.points)} / {fmtCompact(above.points)} war bodů
            </div>
          </div>
        ) : null}
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-4 text-[12px]">
        {[
          ['Globálně', `#${clan.rank_global ?? '—'}`],
          ['War body', fmtCompact(clan.points)],
          ['Rubies', fmtCompact(clan.rubies)],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-faint">{label}</dt>
            <dd className="mt-0.5 text-[14px] font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

export function WarPanel({
  battle,
  clan,
  warPlayers,
  meta,
  serverNow,
}: {
  battle: Battle | undefined
  clan: Clan
  warPlayers: WarPlayer[]
  meta: Meta
  serverNow: number
}) {
  if (!battle) {
    return (
      <Card>
        <SectionHeading eyebrow="Klanová válka" title="Válka" />
        <EmptyState title="Data o válce nejsou dostupná">API teď neposílá informace o klanové válce.</EmptyState>
      </Card>
    )
  }

  const phase = serverNow < battle.start ? 'soon' : serverNow > battle.end ? 'over' : 'live'
  const progress =
    phase === 'live'
      ? Math.min(1, Math.max(0, (serverNow - battle.start) / Math.max(1, battle.end - battle.start)))
      : phase === 'over'
        ? 1
        : 0
  const reward = rewardFor(battle, clan.rank_season)
  const status =
    phase === 'live'
      ? `Probíhá · končí za ${fmtCountdown(battle.end - serverNow)}`
      : phase === 'soon'
        ? `Začíná za ${fmtCountdown(battle.start - serverNow)}`
        : `Skončila ${fmtRelative(battle.end, serverNow)}`

  return (
    <Card>
      <SectionHeading
        eyebrow="Klanová válka"
        title={battle.name}
        hint={battle.info?.[1]}
        right={<Pill tone={phase === 'live' ? 'good' : 'neutral'}>{status}</Pill>}
      />

      <div className="rounded-card-sm bg-surface-2/60 p-4">
        <div className="flex items-baseline justify-between text-[12px] text-muted">
          <span>{fmtTime(battle.start)}</span>
          <span>{fmtTime(battle.end)}</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent to-accent-2"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-[12px]">
          <div>
            <dt className="text-faint">Zdroj bodů</dt>
            <dd className="mt-0.5 font-medium">{battle.src}</dd>
          </div>
          <div>
            <dt className="text-faint">Minimum na body</dt>
            <dd className="mt-0.5 font-medium tabular-nums">{fmtInt(battle.min)}</dd>
          </div>
          <div>
            <dt className="text-faint">Odměny pro</dt>
            <dd className="mt-0.5 font-medium">top {battle.top} klanů</dd>
          </div>
          <div>
            <dt className="text-faint">Další válka</dt>
            <dd className="mt-0.5 font-medium">
              {battle.next ? `${battle.next.name} · ${fmtCountdown(battle.next.start - serverNow)}` : '—'}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-5">
        <div className="mb-2 text-[11px] font-medium tracking-wide text-faint uppercase">Odměny podle umístění</div>
        <ul className="space-y-1.5">
          {battle.rewards.map((tier) => {
            const active = reward?.f === tier.f && reward?.t === tier.t
            return (
              <li
                key={`${tier.f}-${tier.t}`}
                className={cx(
                  'flex items-center justify-between gap-3 rounded-control px-3 py-2 text-[12.5px]',
                  active ? 'bg-accent/10 text-fg' : 'text-muted',
                )}
              >
                <span className="flex items-center gap-2">
                  <span className={cx('w-16 shrink-0 tabular-nums', active && 'font-medium text-accent')}>
                    {tier.label}
                  </span>
                  <span className="truncate">{tier.name}</span>
                </span>
                <span className="shrink-0 text-[11px] text-faint">×{tier.amount}</span>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="mt-5 border-t border-line pt-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-medium tracking-wide text-faint uppercase">Top hráči války</span>
          <span className="text-[11px] text-faint">celý server</span>
        </div>
        {warPlayers.length ? (
          <ol className="space-y-1">
            {warPlayers.slice(0, 5).map((player, index) => (
              <li key={player.uid} className="flex items-center gap-3 text-[12.5px]">
                <span className="w-4 shrink-0 text-faint tabular-nums">{index + 1}.</span>
                <span className="min-w-0 flex-1 truncate">{player.display}</span>
                <span className="shrink-0 font-medium tabular-nums">{fmtCompact(player.n)}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-[12px] leading-relaxed text-faint">
            Žebříček hráčů války je prázdný. Naplní se, jakmile začne nová válka a hráči začnou sbírat body.
          </p>
        )}
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-faint">
        {fmtInt(meta.players)} hráčů · {fmtInt(meta.clans)} klanů · {fmtInt(meta.hatches24h)} hatchů za 24 h · data{' '}
        {fmtRelative(meta.updated, serverNow)}
      </p>
    </Card>
  )
}
