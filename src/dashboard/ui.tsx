import type { ReactNode } from 'react'

import { cx } from '../lib/cx'

export function Card({
  id,
  className,
  children,
}: {
  id?: string
  className?: string
  children?: ReactNode
}) {
  return (
    <section
      id={id}
      className={cx('depth relative overflow-hidden rounded-card bg-surface/80 p-5 sm:p-6', className)}
    >
      {children}
    </section>
  )
}

const pillTones = {
  neutral: 'bg-white/[0.05] text-muted',
  accent: 'bg-accent/12 text-accent',
  good: 'bg-emerald-400/12 text-emerald-300',
  warn: 'bg-accent-2/12 text-accent-2',
} as const

export function Pill({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: keyof typeof pillTones
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium tracking-wide',
        pillTones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  hint,
  right,
}: {
  eyebrow?: string
  title: string
  hint?: string
  right?: ReactNode
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div>
        {eyebrow ? (
          <div className="mb-1.5 text-[11px] font-medium tracking-[0.14em] text-faint uppercase">{eyebrow}</div>
        ) : null}
        <h2 className="text-[17px] font-semibold tracking-tight">{title}</h2>
        {hint ? <p className="mt-1 max-w-[52ch] text-[13px] leading-relaxed text-muted">{hint}</p> : null}
      </div>
      {right}
    </div>
  )
}

export function Metric({
  label,
  value,
  hint,
  icon,
  full,
}: {
  label: string
  value: string
  hint?: string
  icon?: ReactNode
  full?: string
}) {
  return (
    <div className="depth relative rounded-card-sm bg-surface-2/70 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium tracking-wide text-muted uppercase">{label}</span>
        {icon ? <span className="text-faint [&_svg]:size-4">{icon}</span> : null}
      </div>
      <div className="mt-2 text-[22px] leading-none font-semibold tracking-tight tabular-nums" title={full}>
        {value}
      </div>
      {hint ? <div className="mt-1.5 text-[12px] text-faint">{hint}</div> : null}
    </div>
  )
}

export function Bar({
  value,
  max,
  tone = 'accent',
  className,
}: {
  value: number
  max: number
  tone?: 'accent' | 'muted' | 'good'
  className?: string
}) {
  const ratio = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0
  const tones = {
    accent: 'bg-gradient-to-r from-accent to-accent-2',
    muted: 'bg-white/20',
    good: 'bg-emerald-400/70',
  }
  return (
    <div className={cx('h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]', className)}>
      <div className={cx('h-full rounded-full', tones[tone])} style={{ width: `${ratio * 100}%` }} />
    </div>
  )
}

export function Sparkline({
  values,
  className,
}: {
  values: number[]
  className?: string
}) {
  if (values.length < 2) {
    return <div className={cx('h-16 rounded-card-sm bg-white/[0.03]', className)} />
  }
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 100
      const y = 30 - ((value - min) / span) * 26 - 2
      return `${x.toFixed(2)},${y.toFixed(2)}`
    })
    .join(' ')
  return (
    <svg
      className={cx('h-16 w-full text-accent', className)}
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

export function EmptyState({
  title,
  children,
}: {
  title: string
  children?: ReactNode
}) {
  return (
    <div className="rounded-card-sm border border-dashed border-line-strong bg-white/[0.02] p-5">
      <div className="text-[13px] font-medium text-fg">{title}</div>
      {children ? <p className="mt-1.5 max-w-[60ch] text-[12.5px] leading-relaxed text-muted">{children}</p> : null}
    </div>
  )
}
