import { useState } from 'react'
import { useNavigate, useParams, Navigate, Link } from 'react-router-dom'
import Screen from '../components/Screen'
import StreakGrid, { weeksFor } from '../components/StreakGrid'
import HabitForm from '../components/HabitForm'
import Confirm from '../components/Confirm'
import Ring from '../components/Ring'
import { Icon, iconOf } from '../components/Icons'
import { useStore, isDone, toggleDone, deleteHabit } from '../lib/store'
import { habitStats, pct } from '../lib/stats'
import { todayKey, formatTime, formatShort } from '../lib/dates'
import { tap } from '../lib/native'

const message = (cur, best) => {
  if (cur === 0) return 'Today is a good day to start again.'
  if (cur >= best && cur >= 3) return 'Personal best. Keep the chain unbroken.'
  if (cur >= 21) return 'Three weeks. This is who you are now.'
  if (cur >= 7) return 'A full week. The habit is taking root.'
  if (cur >= 3) return 'Momentum is building.'
  return 'A streak begins. Show up again tomorrow.'
}

export default function HabitDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const s = useStore()
  const [edit, setEdit] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const habit = s.habits.find((h) => h.id === id && !h.deleted)
  if (!habit) return <Navigate to="/today" replace />
  const goal = s.goals.find((g) => g.id === habit.goalId)
  const today = todayKey()
  const done = isDone(s.completions, today, id)
  const st = habitStats(habit, s.completions, today)

  return (
    <Screen>
      <div className="mb-5 flex items-center justify-between">
        <button className="btn-icon -ml-2" onClick={() => navigate(-1)} aria-label="Back"><Icon name="back" size={22} /></button>
        <div className="flex gap-1">
          <button className="btn-icon" onClick={() => setEdit(true)} aria-label="Edit habit"><Icon name="edit" size={18} /></button>
          <button className="btn-icon" onClick={() => setConfirm(true)} aria-label="Delete habit"><Icon name="trash" size={18} /></button>
        </div>
      </div>

      <section className="rise mb-6 flex items-start gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-jade/20 bg-jade/10 text-jade">
          <Icon name={iconOf(habit)} size={26} />
        </span>
        <div className="min-w-0">
          {goal && <Link to={`/goal/${goal.id}`} className="eyebrow mb-1 block truncate text-jade/80">{goal.title}</Link>}
          <h1 className="display text-[36px]">{habit.name}</h1>
          <p className="mt-1 text-[13px] text-fg-3">
            {[habit.targetTime && formatTime(habit.targetTime), habit.targetHours > 0 && `${habit.targetHours}h a day`, `since ${formatShort(habit.startDate)}`].filter(Boolean).join(' · ')}
          </p>
          {habit.description && <p className="mt-3 text-[15px] leading-relaxed text-fg-2">{habit.description}</p>}
        </div>
      </section>

      <button onClick={() => { const v = toggleDone(id); tap(v) }}
        className={`btn mb-6 w-full py-4 ${done ? 'btn-ghost text-jade' : 'btn-primary'}`}>
        <Icon name="check" size={18} strokeWidth={2.4} /> {done ? 'Done today · tap to undo' : 'Mark done today'}
      </button>

      <section className="card rise mb-3 p-5" style={{ animationDelay: '60ms' }}>
        <div className="flex items-center gap-5">
          <div className="flex-1">
            <p className="eyebrow mb-1">Current streak</p>
            <p className="num display text-[64px] leading-none text-ember">{st.current}<span className="ml-1 font-sans text-base text-fg-3">days</span></p>
            <p className="mt-2 text-sm text-fg-2">{message(st.current, st.best)}</p>
          </div>
          <Ring value={st.rate} size={84} stroke={7}>
            <div className="text-center leading-none">
              <div className="num text-[18px] font-semibold">{pct(st.rate)}%</div>
              <div className="mt-1 text-[9px] uppercase tracking-[0.12em] text-fg-3">rate</div>
            </div>
          </Ring>
        </div>
      </section>

      <div className="rise mb-3 grid grid-cols-4 gap-2" style={{ animationDelay: '100ms' }}>
        {[
          { v: st.best, l: 'best' },
          { v: st.done, l: 'done' },
          { v: st.missed, l: 'missed', c: st.missed ? 'text-rose' : '' },
          { v: `${st.totalHours}h`, l: 'logged' },
        ].map(({ v, l, c }) => (
          <div key={l} className="card px-2 py-3.5 text-center">
            <div className={`num text-[19px] font-semibold ${c || ''}`}>{v}</div>
            <div className="mt-1 text-[11px] text-fg-3">{l}</div>
          </div>
        ))}
      </div>

      <section className="card rise p-5" style={{ animationDelay: '140ms' }}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Last {weeksFor(habit.startDate, today)} weeks</h2>
          <div className="flex items-center gap-3 text-[11px] text-fg-3">
            <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-[3px] bg-jade" />done</span>
            <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-[3px]" style={{ background: 'rgb(242 139 130 / 0.28)' }} />missed</span>
          </div>
        </div>
        <StreakGrid habitId={id} completions={s.completions} startDate={habit.startDate} />
      </section>

      <HabitForm open={edit} habit={habit} onClose={() => setEdit(false)} />
      <Confirm open={confirm} title="Delete habit?" onClose={() => setConfirm(false)}
        message={`“${habit.name}” and its streak history will be removed.`}
        onConfirm={() => { deleteHabit(id); navigate(-1) }} />
    </Screen>
  )
}
