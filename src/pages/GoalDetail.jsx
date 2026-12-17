import { useState } from 'react'
import { useNavigate, useParams, Navigate } from 'react-router-dom'
import Screen, { Empty } from '../components/Screen'
import Ring from '../components/Ring'
import HabitRow from '../components/HabitRow'
import GoalForm from '../components/GoalForm'
import HabitForm from '../components/HabitForm'
import Confirm from '../components/Confirm'
import { Icon } from '../components/Icons'
import { useStore, habitsOfGoal, deleteGoal } from '../lib/store'
import { goalStats, pct } from '../lib/stats'
import { formatShort } from '../lib/dates'

export default function GoalDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const s = useStore()
  const [edit, setEdit] = useState(false)
  const [addHabit, setAddHabit] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const goal = s.goals.find((g) => g.id === id && !g.deleted)
  if (!goal) return <Navigate to="/" replace />
  const habits = habitsOfGoal(s, id)
  const st = goalStats(goal, habits, s.completions)

  return (
    <Screen>
      <div className="mb-5 flex items-center justify-between">
        <button className="btn-icon -ml-2" onClick={() => navigate(-1)} aria-label="Back"><Icon name="back" size={22} /></button>
        <div className="flex gap-1">
          <button className="btn-icon" onClick={() => setEdit(true)} aria-label="Edit goal"><Icon name="edit" size={18} /></button>
          <button className="btn-icon" onClick={() => setConfirm(true)} aria-label="Delete goal"><Icon name="trash" size={18} /></button>
        </div>
      </div>

      <section className="rise mb-6">
        <p className="eyebrow mb-2">{formatShort(goal.startDate)} → {formatShort(st.end)} · {goal.days} days</p>
        <h1 className="display text-[40px]">{goal.title}</h1>
        {goal.description && <p className="mt-3 text-[15px] leading-relaxed text-fg-2">{goal.description}</p>}
        {goal.routine && <p className="mt-2 font-display text-[18px] italic leading-snug text-jade/85">“{goal.routine}”</p>}
      </section>

      <section className="card rise mb-8 p-5" style={{ animationDelay: '60ms' }}>
        <div className="flex items-center gap-5">
          <Ring value={st.achieved} size={112} stroke={9}>
            <div className="text-center leading-none">
              <div className="num text-[28px] font-semibold">{pct(st.achieved)}<span className="text-base text-fg-2">%</span></div>
              <div className="mt-1 text-[10px] uppercase tracking-[0.12em] text-fg-3">achieved</div>
            </div>
          </Ring>
          <dl className="grid flex-1 grid-cols-2 gap-x-3 gap-y-4">
            <Stat label="On track" value={`${pct(st.consistency)}%`} accent />
            <Stat label={st.ended ? 'Ended' : 'Days left'} value={st.ended ? '—' : st.daysLeft} />
            <Stat label="Check-ins" value={st.done} />
            <Stat label="Needed" value={st.required} />
          </dl>
        </div>
        <p className="mt-4 border-t border-line pt-3 text-xs leading-relaxed text-fg-3">
          Achieved = check-ins done ÷ check-ins needed for the whole goal. On track = done ÷ due so far.
        </p>
      </section>

      <div className="mb-3 flex items-center justify-between">
        <h2 className="display text-[26px]">Habits</h2>
        <button className="btn btn-ghost px-3.5 py-2 text-sm" onClick={() => setAddHabit(true)}>
          <Icon name="plus" size={16} strokeWidth={2} /> Add habit
        </button>
      </div>

      {habits.length === 0 ? (
        <Empty icon={<Icon name="leaf" size={26} />} title="No habits in this goal yet"
          body="Add the daily habits that move this goal forward. Progress only grows when you do them."
          action={<button className="btn btn-primary" onClick={() => setAddHabit(true)}>Add a habit</button>} />
      ) : (
        <div className="flex flex-col gap-2.5">
          {habits.map((h, i) => <HabitRow key={h.id} habit={h} completions={s.completions} style={{ animationDelay: `${120 + i * 40}ms` }} />)}
        </div>
      )}

      <GoalForm open={edit} goal={goal} onClose={() => setEdit(false)} />
      <HabitForm open={addHabit} defaultGoalId={id} onClose={() => setAddHabit(false)} />
      <Confirm open={confirm} title="Delete goal?" onClose={() => setConfirm(false)}
        message={habits.length ? `This also deletes its ${habits.length} habit${habits.length === 1 ? '' : 's'} and their history.` : 'This goal will be removed.'}
        onConfirm={() => { deleteGoal(id); navigate('/', { replace: true }) }} />
    </Screen>
  )
}

function Stat({ label, value, accent }) {
  return (
    <div>
      <dt className="text-[11px] text-fg-3">{label}</dt>
      <dd className={`num mt-0.5 text-[20px] font-semibold ${accent ? 'text-jade' : ''}`}>{value}</dd>
    </div>
  )
}
