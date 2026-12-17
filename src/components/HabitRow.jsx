import { useNavigate } from 'react-router-dom'
import HabitCheck from './HabitCheck'
import Streak from './Streak'
import { Icon, iconOf } from './Icons'
import { isDone, setHours } from '../lib/store'
import { currentStreak } from '../lib/stats'
import { todayKey, formatTime } from '../lib/dates'

// One habit on Today / goal pages: tick, name, streak, optional hours.
export default function HabitRow({ habit, completions, showHours = true, style }) {
  const navigate = useNavigate()
  const today = todayKey()
  const done = isDone(completions, today, habit.id)
  const streak = currentStreak(habit.id, completions, today)
  const entry = completions[today]?.[habit.id]
  const hours = entry?.hours ?? habit.targetHours
  return (
    <div className={`card rise flex items-center gap-3.5 p-3.5 pr-3 transition-colors ${done ? 'border-jade/25' : ''}`} style={style}>
      <HabitCheck habitId={habit.id} done={done} />
      <button className="min-w-0 flex-1 text-left" onClick={() => navigate(`/habit/${habit.id}`)}>
        <div className="flex items-center gap-2">
          <Icon name={iconOf(habit)} size={16} color={done ? 'var(--color-jade)' : 'var(--color-fg-2)'} />
          <span className={`truncate text-[15px] font-semibold transition-colors ${done ? 'text-fg-2' : 'text-fg'}`}>{habit.name}</span>
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <Streak value={streak} />
          {habit.targetTime && <span className="text-xs text-fg-3">{formatTime(habit.targetTime)}</span>}
        </div>
      </button>
      {showHours && habit.targetHours > 0 && (
        <label className="flex items-center gap-1 text-xs text-fg-3">
          <input type="number" inputMode="decimal" step="0.5" min="0" max="24" aria-label={`Hours for ${habit.name}`}
            value={hours} onChange={(e) => setHours(habit.id, e.target.value)}
            className={`num w-12 rounded-xl border bg-ink-3 py-1.5 text-center text-sm font-semibold outline-none ${done ? 'border-jade/30 text-jade' : 'border-line text-fg'}`} />
          h
        </label>
      )}
    </div>
  )
}
