import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Screen, { Header, Empty } from '../components/Screen'
import HabitRow from '../components/HabitRow'
import HabitForm from '../components/HabitForm'
import GoalForm from '../components/GoalForm'
import { Icon } from '../components/Icons'
import { useStore, liveGoals, habitsOfGoal, liveHabits, isDone } from '../lib/store'
import { todayKey, formatLong } from '../lib/dates'

export default function Today() {
  const navigate = useNavigate()
  const s = useStore()
  const [habitForm, setHabitForm] = useState(false)
  const [goalForm, setGoalForm] = useState(false)
  const today = todayKey()
  const habits = liveHabits(s)
  const groups = liveGoals(s).map((g) => ({ goal: g, habits: habitsOfGoal(s, g.id) })).filter((x) => x.habits.length)

  const doneCnt = habits.filter((h) => isDone(s.completions, today, h.id)).length
  const day = s.completions[today] || {}
  const loggedHours = habits.reduce((sum, h) => sum + (day[h.id]?.done ? day[h.id].hours || 0 : 0), 0)
  const targetHours = habits.reduce((sum, h) => sum + (h.targetHours || 0), 0)
  const progress = habits.length ? doneCnt / habits.length : 0

  return (
    <Screen>
      <Header eyebrow={formatLong(today)} title="Today"
        right={habits.length > 0 && <span className="num pb-2 text-sm text-fg-2">{doneCnt}/{habits.length}</span>} />

      {habits.length > 0 && (
        <div className="rise mb-7" style={{ animationDelay: '40ms' }}>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <div className="h-full rounded-full bg-jade transition-[width] duration-700" style={{ width: `${progress * 100}%` }} />
          </div>
          {targetHours > 0 && (
            <p className="num mt-2.5 text-xs text-fg-3">
              <span className="font-semibold text-fg-2">{+loggedHours.toFixed(1)}h</span> of {targetHours}h focused time logged
            </p>
          )}
        </div>
      )}

      {habits.length === 0 ? (
        <Empty icon={<Icon name="check" size={26} />} title="Nothing to track yet"
          body="Add a habit to one of your goals and it shows up here every day."
          action={<button className="btn btn-primary" onClick={() => setHabitForm(true)}>Add a habit</button>} />
      ) : (
        <div className="flex flex-col gap-7">
          {groups.map(({ goal, habits: hs }, gi) => (
            <section key={goal.id}>
              <button onClick={() => navigate(`/goal/${goal.id}`)} className="mb-2.5 flex w-full items-center gap-2 text-left">
                <span className="eyebrow truncate">{goal.title}</span>
                <span className="h-px flex-1 bg-line" />
                <span className="num text-[11px] text-fg-3">{hs.filter((h) => isDone(s.completions, today, h.id)).length}/{hs.length}</span>
              </button>
              <div className="flex flex-col gap-2.5">
                {hs.map((h, i) => <HabitRow key={h.id} habit={h} completions={s.completions} style={{ animationDelay: `${80 + gi * 60 + i * 35}ms` }} />)}
              </div>
            </section>
          ))}
        </div>
      )}

      <HabitForm open={habitForm} onClose={() => setHabitForm(false)} onNewGoal={() => setGoalForm(true)} />
      <GoalForm open={goalForm} onClose={() => setGoalForm(false)} />
    </Screen>
  )
}
