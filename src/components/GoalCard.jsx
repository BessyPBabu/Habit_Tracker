import { useNavigate } from 'react-router-dom'
import Ring from './Ring'
import { Icon, iconOf } from './Icons'
import { goalStats, pct } from '../lib/stats'
import { isDone } from '../lib/store'
import { todayKey, formatShort } from '../lib/dates'

export default function GoalCard({ goal, habits, completions, style }) {
  const navigate = useNavigate()
  const s = goalStats(goal, habits, completions)
  const today = todayKey()
  const doneToday = habits.filter((h) => isDone(completions, today, h.id)).length
  return (
    <button onClick={() => navigate(`/goal/${goal.id}`)} className="card rise block w-full p-5 text-left transition-transform active:scale-[0.99]" style={style}>
      <div className="flex items-start gap-4">
        <Ring value={s.achieved} size={68} stroke={6}>
          <span className="num text-[15px] font-semibold">{pct(s.achieved)}<span className="text-[10px] text-fg-2">%</span></span>
        </Ring>
        <div className="min-w-0 flex-1">
          <h3 className="text-[17px] font-semibold leading-snug">{goal.title}</h3>
          <p className="num mt-1 text-[13px] text-fg-2">
            {s.ended ? 'Finished' : !s.started ? `Starts ${formatShort(goal.startDate)}` : `${s.daysLeft} day${s.daysLeft === 1 ? '' : 's'} left`}
            <span className="text-fg-3"> · </span>
            <span className="whitespace-nowrap">{s.done}/{s.required} done</span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="chip num">{pct(s.consistency)}% on track</span>
            {habits.length > 0 && <span className="chip chip-jade num">{doneToday}/{habits.length} today</span>}
          </div>
        </div>
        <Icon name="chevron" size={18} color="var(--color-fg-3)" />
      </div>
      {habits.length > 0 && (
        <div className="mt-4 flex gap-1.5 border-t border-line pt-4">
          {habits.slice(0, 8).map((h) => (
            <span key={h.id} title={h.name}
              className={`flex h-8 w-8 items-center justify-center rounded-[10px] ${isDone(completions, today, h.id) ? 'bg-jade/15 text-jade' : 'bg-white/[0.04] text-fg-3'}`}>
              <Icon name={iconOf(h)} size={15} />
            </span>
          ))}
          {habits.length > 8 && <span className="flex h-8 items-center px-1 text-xs text-fg-3">+{habits.length - 8}</span>}
        </div>
      )}
    </button>
  )
}
