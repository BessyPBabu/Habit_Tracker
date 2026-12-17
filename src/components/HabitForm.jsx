import { useState } from 'react'
import Sheet from './Sheet'
import { Icon, ICON_OPTIONS, iconOf } from './Icons'
import { addHabit, updateHabit, liveGoals, useStore } from '../lib/store'
import { to24h } from '../lib/dates'

export default function HabitForm({ open, habit, defaultGoalId, onClose, onNewGoal }) {
  return (
    <Sheet open={open} title={habit ? 'Edit habit' : 'New habit'} onClose={onClose}>
      {open && <HabitFormBody key={habit?.id || 'new'} habit={habit} defaultGoalId={defaultGoalId} onClose={onClose} onNewGoal={onNewGoal} />}
    </Sheet>
  )
}

function HabitFormBody({ habit, defaultGoalId, onClose, onNewGoal }) {
  const goals = liveGoals(useStore())
  const [f, setF] = useState(() => ({
    name: habit?.name || '',
    icon: habit ? iconOf(habit) : 'leaf',
    description: habit?.description || '',
    targetTime: to24h(habit?.targetTime) || '',
    targetHours: habit?.targetHours ?? 0,
    goalId: habit?.goalId || defaultGoalId || goals[0]?.id || '',
  }))
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))

  if (!goals.length) {
    return (
      <div className="pb-2">
        <p className="mb-5 text-[15px] leading-relaxed text-fg-2">Every habit belongs to a goal. Create your first goal, then add habits to it.</p>
        <button className="btn btn-primary w-full" onClick={() => { onClose(); onNewGoal?.() }}>Create a goal</button>
      </div>
    )
  }

  const valid = f.name.trim() && goals.some((g) => g.id === f.goalId)
  const save = () => {
    if (!valid) return
    const fields = { ...f, name: f.name.trim(), targetHours: Number(f.targetHours) || 0 }
    if (habit) updateHabit(habit.id, fields)
    else addHabit(fields)
    onClose()
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className="label" htmlFor="h-name">Habit</label>
        <input id="h-name" autoFocus className="field" placeholder="e.g. Code for an hour" value={f.name} onChange={set('name')} />
      </div>

      <div>
        <label className="label" htmlFor="h-goal">Goal</label>
        <select id="h-goal" className="field appearance-none" value={f.goalId} onChange={set('goalId')}>
          {goals.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
        </select>
      </div>

      <div>
        <span className="label">Icon</span>
        <div className="grid grid-cols-10 gap-1.5">
          {ICON_OPTIONS.map(({ key, label }) => (
            <button key={key} type="button" title={label} aria-label={label} aria-pressed={f.icon === key}
              onClick={() => setF((x) => ({ ...x, icon: key }))}
              className={`flex aspect-square items-center justify-center rounded-xl border transition-colors ${f.icon === key ? 'border-jade/50 bg-jade/12 text-jade' : 'border-transparent bg-white/[0.03] text-fg-3'}`}>
              <Icon name={key} size={17} />
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <div className="flex-1">
          <label className="label" htmlFor="h-time">Reminder time</label>
          <input id="h-time" type="time" className="field" value={f.targetTime} onChange={set('targetTime')} />
        </div>
        <div className="w-32">
          <label className="label" htmlFor="h-hours">Hours / day</label>
          <input id="h-hours" type="number" inputMode="decimal" min="0" max="24" step="0.5" className="field num text-center" value={f.targetHours} onChange={set('targetHours')} />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="h-why">Note</label>
        <textarea id="h-why" rows={2} className="field resize-none" placeholder="Why this habit matters (optional)" value={f.description} onChange={set('description')} />
      </div>

      <button className="btn btn-primary mt-1 w-full" onClick={save} disabled={!valid}>
        {habit ? 'Save changes' : 'Add habit'}
      </button>
    </div>
  )
}
