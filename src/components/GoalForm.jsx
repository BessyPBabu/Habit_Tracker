import { useState } from 'react'
import Sheet from './Sheet'
import { addGoal, updateGoal } from '../lib/store'
import { todayKey } from '../lib/dates'

const blank = () => ({ title: '', description: '', routine: '', days: 30, startDate: todayKey() })

export default function GoalForm({ open, goal, onClose, onSaved }) {
  return (
    <Sheet open={open} title={goal ? 'Edit goal' : 'New goal'} onClose={onClose}>
      {open && <GoalFormBody key={goal?.id || 'new'} goal={goal} onClose={onClose} onSaved={onSaved} />}
    </Sheet>
  )
}

function GoalFormBody({ goal, onClose, onSaved }) {
  const [f, setF] = useState(() => goal ? { ...blank(), ...goal } : blank())
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))
  const save = () => {
    if (!f.title.trim()) return
    const fields = { title: f.title.trim(), description: f.description, routine: f.routine, days: Number(f.days) || 30, startDate: f.startDate || todayKey() }
    const saved = goal ? (updateGoal(goal.id, fields), { ...goal, ...fields }) : addGoal(fields)
    onSaved?.(saved)
    onClose()
  }
  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className="label" htmlFor="g-title">What are you working towards?</label>
        <input id="g-title" autoFocus className="field" placeholder="e.g. Land a developer job" value={f.title} onChange={set('title')} />
      </div>
      <div className="flex gap-3">
        <div className="flex-1">
          <label className="label" htmlFor="g-start">Starts</label>
          <input id="g-start" type="date" className="field" value={f.startDate} onChange={set('startDate')} />
        </div>
        <div className="w-32">
          <label className="label" htmlFor="g-days">Days</label>
          <input id="g-days" type="number" inputMode="numeric" min="1" max="1000" className="field num text-center" value={f.days} onChange={set('days')} />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="g-why">Why it matters</label>
        <textarea id="g-why" rows={2} className="field resize-none" placeholder="Optional" value={f.description} onChange={set('description')} />
      </div>
      <div>
        <label className="label" htmlFor="g-routine">Daily routine</label>
        <textarea id="g-routine" rows={2} className="field resize-none" placeholder="Optional" value={f.routine} onChange={set('routine')} />
      </div>
      <button className="btn btn-primary mt-1 w-full" onClick={save} disabled={!f.title.trim()}>
        {goal ? 'Save changes' : 'Create goal'}
      </button>
    </div>
  )
}
