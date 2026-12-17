import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Screen, { Header, Empty } from '../components/Screen'
import Ring from '../components/Ring'
import GoalCard from '../components/GoalCard'
import GoalForm from '../components/GoalForm'
import { Icon } from '../components/Icons'
import { useStore, liveGoals, liveHabits, habitsOfGoal, isDone } from '../lib/store'
import { currentStreak } from '../lib/stats'
import { todayKey, formatLong } from '../lib/dates'

const greeting = () => {
  const h = new Date().getHours()
  return h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export default function Home() {
  const navigate = useNavigate()
  const s = useStore()
  const [form, setForm] = useState(false)
  const goals = liveGoals(s)
  const habits = liveHabits(s)
  const today = todayKey()
  const doneToday = habits.filter((h) => isDone(s.completions, today, h.id)).length
  const streaks = habits.map((h) => ({ h, n: currentStreak(h.id, s.completions, today) })).sort((a, b) => b.n - a.n)
  const top = streaks[0]

  return (
    <Screen>
      <Header eyebrow={formatLong(today)} title={<>{greeting()}<span className="text-jade">.</span></>} />

      {habits.length > 0 && (
        <button onClick={() => navigate('/today')} className="card rise mb-8 flex w-full items-center gap-5 p-5 text-left" style={{ animationDelay: '60ms' }}>
          <Ring value={habits.length ? doneToday / habits.length : 0} size={84} stroke={7}>
            <div className="text-center leading-none">
              <div className="num text-[22px] font-semibold">{doneToday}<span className="text-[13px] text-fg-3">/{habits.length}</span></div>
            </div>
          </Ring>
          <div className="min-w-0 flex-1">
            <p className="eyebrow mb-1">Today</p>
            <p className="text-[17px] font-semibold leading-snug">
              {doneToday === habits.length ? 'Everything done. Beautiful.' : `${habits.length - doneToday} habit${habits.length - doneToday === 1 ? '' : 's'} to go`}
            </p>
            {top && top.n > 0 && (
              <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-fg-2">
                <span className="font-semibold text-ember">{top.n}-day streak</span> on {top.h.name}
              </p>
            )}
          </div>
          <Icon name="chevron" size={18} color="var(--color-fg-3)" />
        </button>
      )}

      <div className="mb-4 flex items-center justify-between">
        <h2 className="display text-[28px]">Goals</h2>
        <button className="btn btn-ghost px-3.5 py-2 text-sm" onClick={() => setForm(true)}>
          <Icon name="plus" size={16} strokeWidth={2} /> New goal
        </button>
      </div>

      {goals.length === 0 ? (
        <Empty icon={<Icon name="target" size={26} />} title="Start with a goal"
          body="A goal is what you're working towards. Habits are the daily steps that get you there."
          action={<button className="btn btn-primary" onClick={() => setForm(true)}>Create your first goal</button>} />
      ) : (
        <div className="flex flex-col gap-3">
          {goals.map((g, i) => (
            <GoalCard key={g.id} goal={g} habits={habitsOfGoal(s, g.id)} completions={s.completions} style={{ animationDelay: `${100 + i * 50}ms` }} />
          ))}
        </div>
      )}

      <GoalForm open={form} onClose={() => setForm(false)} onSaved={(g) => navigate(`/goal/${g.id}`)} />
    </Screen>
  )
}
