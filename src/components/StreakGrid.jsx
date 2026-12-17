import { addDays, fromKey, todayKey, formatShort } from '../lib/dates'
import { isDone } from '../lib/store'

const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', '']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Rolling heatmap of the last `weeks` weeks, ending with the current week.
// Never runs out of dates (the old grid was fixed to Jul–Dec 2026).
export function buildCells({ habitId, completions, startDate, today = todayKey(), weeks = 18 }) {
  const dow = fromKey(today).getDay()          // 0 = Sunday
  const first = addDays(today, -(dow + 7 * (weeks - 1)))
  const cols = []
  for (let w = 0; w < weeks; w++) {
    const col = []
    for (let d = 0; d < 7; d++) {
      const date = addDays(first, w * 7 + d)
      let type
      if (date > today) type = 'future'
      else if (isDone(completions, date, habitId)) type = 'done'
      else if (date === today) type = 'today'
      else if (startDate && date < startDate) type = 'before'
      else type = 'missed'
      col.push({ date, type })
    }
    cols.push(col)
  }
  return cols
}

const FILL = {
  done: 'var(--color-jade)',
  missed: 'rgb(242 139 130 / 0.28)',
  today: 'rgb(255 255 255 / 0.08)',
  before: 'rgb(255 255 255 / 0.035)',
  future: 'transparent',
}

// Show from the habit's first week (at least 12, at most 17 weeks) so new habits
// don't open on a wall of empty squares.
export const weeksFor = (startDate, today = todayKey()) => {
  if (!startDate) return 17
  const since = Math.floor((fromKey(today) - fromKey(startDate)) / (7 * 86400000)) + 2
  return Math.max(12, Math.min(17, since))
}

export default function StreakGrid({ habitId, completions, startDate, today = todayKey(), weeks = weeksFor(startDate, today) }) {
  const cols = buildCells({ habitId, completions, startDate, today, weeks })
  return (
    <div className="flex w-full gap-[3px]">
      <div className="flex w-6 shrink-0 flex-col gap-[3px] pr-1">
        <div className="h-[15px]" />
        {DAY_LABELS.map((l, i) => (
          <div key={i} className="flex flex-1 items-center justify-end text-[9px] text-fg-3" style={{ aspectRatio: '1 / 1' }}>{l}</div>
        ))}
      </div>
      {cols.map((col, wi) => {
        const firstOfMonth = col.find((c) => c.date.endsWith('-01'))
        const label = wi === 0 ? MONTHS[fromKey(col[0].date).getMonth()] : firstOfMonth ? MONTHS[fromKey(firstOfMonth.date).getMonth()] : ''
        return (
          <div key={wi} className="flex min-w-0 flex-1 flex-col gap-[3px]">
            <div className="h-[15px] overflow-visible whitespace-nowrap text-[9px] leading-[15px] text-fg-3">{label}</div>
            {col.map((c) => (
              <div key={c.date} data-date={c.date} data-type={c.type}
                title={`${formatShort(c.date)} · ${c.type}`}
                className="w-full rounded-[4px]"
                style={{
                  aspectRatio: '1 / 1',
                  background: FILL[c.type],
                  boxShadow: c.type === 'today' ? 'inset 0 0 0 1.5px var(--color-ember)' : c.type === 'future' ? 'inset 0 0 0 1px rgb(255 255 255 / 0.04)' : 'none',
                }} />
            ))}
          </div>
        )
      })}
    </div>
  )
}
