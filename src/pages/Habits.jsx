import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Screen, { Header, Empty } from '../components/Screen'
import HabitForm from '../components/HabitForm'
import GoalForm from '../components/GoalForm'
import Confirm from '../components/Confirm'
import Streak from '../components/Streak'
import { Icon, iconOf } from '../components/Icons'
import { useStore, liveGoals, habitsOfGoal, liveHabits, deleteHabit, moveHabit } from '../lib/store'
import { currentStreak } from '../lib/stats'
import { formatTime } from '../lib/dates'

export default function Habits() {
  const navigate = useNavigate()
  const s = useStore()
  const [form, setForm] = useState(null) // null | { habit?, goalId? }
  const [goalForm, setGoalForm] = useState(false)
  const [toDelete, setToDelete] = useState(null)
  const all = liveHabits(s)
  const goals = liveGoals(s)

  return (
    <Screen>
      <Header eyebrow={`${all.length} habit${all.length === 1 ? '' : 's'} · ${goals.length} goal${goals.length === 1 ? '' : 's'}`} title="Habits"
        right={<button className="btn btn-primary mb-1 px-4 py-2.5 text-sm" onClick={() => setForm({})}><Icon name="plus" size={16} strokeWidth={2.2} /> Add</button>} />

      {all.length === 0 && (
        <Empty icon={<Icon name="leaf" size={26} />} title="No habits yet"
          body={goals.length ? 'Add your first daily habit and pick the goal it belongs to.' : 'Create a goal first. Every habit belongs to one.'}
          action={goals.length
            ? <button className="btn btn-primary" onClick={() => setForm({})}>Add a habit</button>
            : <button className="btn btn-primary" onClick={() => setGoalForm(true)}>Create a goal</button>} />
      )}

      <div className="flex flex-col gap-7">
        {goals.map((g) => {
          const hs = habitsOfGoal(s, g.id)
          return (
            <section key={g.id} className="rise">
              <div className="mb-2.5 flex items-center gap-2">
                <button className="eyebrow truncate text-left" onClick={() => navigate(`/goal/${g.id}`)}>{g.title}</button>
                <span className="h-px flex-1 bg-line" />
                <button className="text-xs font-semibold text-jade" onClick={() => setForm({ goalId: g.id })}>+ Habit</button>
              </div>
              {hs.length === 0 && <p className="px-1 text-sm text-fg-3">No habits in this goal.</p>}
              <div className="card divide-y divide-line overflow-hidden">
                {hs.map((h) => {
                  const idx = all.findIndex((x) => x.id === h.id)
                  return (
                    <div key={h.id} className="flex items-center gap-3 px-3.5 py-3">
                      <div className="flex flex-col">
                        <button className="text-fg-3 disabled:opacity-20" disabled={idx === 0} onClick={() => moveHabit(h.id, -1)} aria-label={`Move ${h.name} up`}><Icon name="up" size={16} /></button>
                        <button className="text-fg-3 disabled:opacity-20" disabled={idx === all.length - 1} onClick={() => moveHabit(h.id, 1)} aria-label={`Move ${h.name} down`}><Icon name="down" size={16} /></button>
                      </div>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-jade/10 text-jade"><Icon name={iconOf(h)} size={19} /></span>
                      <button className="min-w-0 flex-1 text-left" onClick={() => navigate(`/habit/${h.id}`)}>
                        <div className="truncate text-[15px] font-semibold">{h.name}</div>
                        <div className="mt-1 flex items-center gap-2 text-xs text-fg-3">
                          <Streak value={currentStreak(h.id, s.completions)} />
                          {h.targetTime && <span>{formatTime(h.targetTime)}</span>}
                          {h.targetHours > 0 && <span>{h.targetHours}h</span>}
                        </div>
                      </button>
                      <button className="btn-icon" onClick={() => setForm({ habit: h })} aria-label={`Edit ${h.name}`}><Icon name="edit" size={17} /></button>
                      <button className="btn-icon" onClick={() => setToDelete(h)} aria-label={`Delete ${h.name}`}><Icon name="trash" size={17} /></button>
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      <HabitForm open={!!form} habit={form?.habit} defaultGoalId={form?.goalId} onClose={() => setForm(null)} onNewGoal={() => setGoalForm(true)} />
      <GoalForm open={goalForm} onClose={() => setGoalForm(false)} />
      <Confirm open={!!toDelete} title="Delete habit?" onClose={() => setToDelete(null)}
        message={`“${toDelete?.name}” and its streak history will be removed.`}
        onConfirm={() => deleteHabit(toDelete.id)} />
    </Screen>
  )
}
