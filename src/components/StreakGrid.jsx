const GRID_START = '2026-07-01'
const START_DOW  = 3   // Wednesday (Jul 1, 2026)
const TOTAL_DAYS = 184 // Jul(31)+Aug(31)+Sep(30)+Oct(31)+Nov(30)+Dec(31)
const DAY_LABELS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

const fmt = d => d.toISOString().split('T')[0]

const COLORS = {
  done:   '#16a34a',
  missed: '#f87171',
  today:  'rgba(255,255,255,0.15)',
  future: 'rgba(255,255,255,0.06)',
  pad:    'transparent',
}

export default function StreakGrid({ habitId, completions }) {
  const todayDate  = fmt(new Date())
  const totalCells = Math.ceil((START_DOW + TOTAL_DAYS) / 7) * 7

  const cells = Array.from({ length: totalCells }, (_, i) => {
    const dayIdx = i - START_DOW
    if (dayIdx < 0 || dayIdx >= TOTAL_DAYS) return { type: 'pad', date: null }
    const d = new Date(GRID_START)
    d.setDate(d.getDate() + dayIdx)
    const date = fmt(d)
    const done = !!(completions[date]?.[habitId]?.done)
    let type
    if (date > todayDate)        type = 'future'
    else if (date === todayDate) type = done ? 'done' : 'today'
    else                         type = done ? 'done' : 'missed'
    return { type, date }
  })

  const WEEKS = []
  for (let w = 0; w < totalCells / 7; w++) WEEKS.push(cells.slice(w * 7, w * 7 + 7))

  // First week of each month inside the grid
  const augWeek = Math.floor((START_DOW + 31) / 7)   // Aug 1 = day 31
  const sepWeek = Math.floor((START_DOW + 62) / 7)   // Sep 1 = day 62
  const octWeek = Math.floor((START_DOW + 92) / 7)   // Oct 1 = day 92
  const novWeek = Math.floor((START_DOW + 123) / 7)  // Nov 1 = day 123
  const decWeek = Math.floor((START_DOW + 153) / 7)  // Dec 1 = day 153

  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ display: 'inline-flex', alignItems: 'flex-start' }}>
        {/* Day labels */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginRight: 5, paddingTop: 18 }}>
          {DAY_LABELS.map((lbl, i) => (
            <div key={i} style={{
              height: 11, lineHeight: '11px', fontSize: 9,
              color: 'rgba(255,255,255,0.25)', width: 24, textAlign: 'right',
              opacity: [1, 3, 5].includes(i) ? 1 : 0,
            }}>{lbl}</div>
          ))}
        </div>
        {/* Grid */}
        <div>
          {/* Month labels */}
          <div style={{ display: 'flex', gap: 2, height: 16, marginBottom: 2, alignItems: 'flex-end' }}>
            {WEEKS.map((_, wi) => (
              <div key={wi} style={{ width: 11, fontSize: 9, color: 'rgba(255,255,255,0.35)', textAlign: 'center' }}>
                {wi === 0 ? 'Jul' : wi === augWeek ? 'Aug' : wi === sepWeek ? 'Sep'
                  : wi === octWeek ? 'Oct' : wi === novWeek ? 'Nov' : wi === decWeek ? 'Dec' : ''}
              </div>
            ))}
          </div>
          {/* Cells */}
          <div style={{ display: 'flex', gap: 2 }}>
            {WEEKS.map((week, wi) => (
              <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {week.map((cell, di) => (
                  <div key={di}
                    className="streak-cell"
                    title={cell.date ? `${cell.date} · ${cell.type}` : ''}
                    style={{
                      background: COLORS[cell.type] || 'transparent',
                      visibility: cell.type === 'pad' ? 'hidden' : 'visible',
                      outline: cell.type === 'today' ? '1.5px solid #f59e0b' : 'none',
                      outlineOffset: 1,
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}