import type { TimeEntry } from '@/types/time-entry'
import { formatMinutes } from '@/lib/utils'

const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Hours per day for the last `days` days, billable below and the rest on top. */
export default function HoursChart({ entries, days = 14 }: { entries: TimeEntry[]; days?: number }) {
  const bars = Array.from({ length: days }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (days - 1 - i))
    const own = entries.filter(e => e.workDate === key(date))
    const billable = own.filter(e => e.billable).reduce((s, e) => s + e.minutes, 0)
    return { date, billable, other: own.reduce((s, e) => s + e.minutes, 0) - billable }
  })
  const top = Math.max(480, ...bars.map(b => b.billable + b.other))

  return (
    <figure>
      <div className="ledger flex h-[216px] items-end gap-1.5 border-b border-edge sm:gap-2.5">
        {bars.map(b => (
          <div key={b.date.toISOString()} className="flex h-full flex-1 flex-col justify-end" title={`${b.date.toLocaleDateString('en-US')}: ${formatMinutes(b.billable + b.other)}`}>
            <div className="rounded-t bg-apricot" style={{ height: `${(b.other / top) * 100}%` }} />
            <div className={`bg-wine ${b.other ? '' : 'rounded-t'}`} style={{ height: `${(b.billable / top) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 text-center text-sm text-muted sm:gap-2.5" aria-hidden="true">
        {bars.map(b => <span key={b.date.toISOString()} className="flex-1">{b.date.toLocaleDateString('en-US', { weekday: 'narrow' })}<br />{b.date.getDate()}</span>)}
      </div>
      <figcaption className="mt-4 flex gap-5 text-soft">
        <span className="flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-wine" />Billable</span>
        <span className="flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-apricot" />Not billable</span>
      </figcaption>
    </figure>
  )
}
