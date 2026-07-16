import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getHabits, saveHabits, getCompletions, saveCompletions, todayStr } from '../utils/storage'
import Nav from '../components/Nav'
import StreakGrid from '../components/StreakGrid'
import { Icon, EMOJI_TO_ICON } from '../components/Icons'

const BG = { position:'fixed',inset:0,backgroundImage:'url(https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=1920&q=85)',backgroundSize:'cover',backgroundPosition:'center 30%' }
const OV = { position:'fixed',inset:0,background:'linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.35) 30%, rgba(0,0,0,0.72) 100%)' }

export default function HabitDetail() {
  const { id }   = useParams()
  const navigate = useNavigate()
  const [habit,       setHabit]       = useState(null)
  const [completions, setCompletions] = useState({})
  const [editDesc,    setEditDesc]    = useState(false)
  const [draftDesc,   setDraftDesc]   = useState('')
  const date = todayStr()

  useEffect(() => {
    const habits = getHabits()
    const h = habits.find(h => h.id === id)
    if (!h) { navigate('/today'); return }
    setHabit(h)
    setDraftDesc(h.description || '')
    setCompletions(getCompletions())
  }, [id])

  const saveDesc = () => {
    const habits  = getHabits()
    const updated = habits.map(h => h.id === id ? { ...h, description: draftDesc } : h)
    saveHabits(updated)
    setHabit(prev => ({ ...prev, description: draftDesc }))
    setEditDesc(false)
  }

  const isDoneToday = !!(completions[date]?.[id]?.done)

  const toggleToday = () => {
    const c = { ...completions }
    if (!c[date]) c[date] = {}
    if (c[date][id]?.done) delete c[date][id]
    else c[date][id] = { done: true, hours: habit?.targetHours || 0 }
    saveCompletions(c)
    setCompletions({ ...c })
  }

  const stats = (() => {
    if (!habit) return { streak: 0, total: 0, missed: 0, totalHours: 0 }
    const start = new Date('2026-07-01')
    const end   = new Date('2026-12-31')
    const today = new Date(date)
    const cap   = today < end ? today : end
    let total = 0, missed = 0, totalHours = 0
    const cur = new Date(start)
    while (cur <= cap) {
      const ds   = cur.toISOString().split('T')[0]
      const done = completions[ds]?.[id]?.done
      if (done) { total++; totalHours += completions[ds][id].hours || 0 }
      else if (ds < date) missed++
      cur.setDate(cur.getDate() + 1)
    }
    let streak = 0
    const check = new Date(today)
    while (check >= start) {
      const ds = check.toISOString().split('T')[0]
      if (completions[ds]?.[id]?.done) streak++
      else if (ds !== date) break
      check.setDate(check.getDate() - 1)
    }
    return { streak, total, missed, totalHours: +totalHours.toFixed(1) }
  })()

  if (!habit) return null

  const mot = (() => {
    if (stats.streak >= 14) return { emoji: '🏆', msg: 'Unstoppable! 2-week streak!' }
    if (stats.streak >= 7)  return { emoji: '🔥', msg: 'One full week! Keep the fire going.' }
    if (stats.streak >= 3)  return { emoji: '⚡', msg: "Great momentum! Don't break the chain." }
    if (stats.total === 0)  return { emoji: '🌱', msg: 'Every expert was once a beginner. Start today.' }
    return null
  })()

  const iconKey = EMOJI_TO_ICON[habit.icon] || habit.icon || 'target'

  const glassCard = {
    background: 'rgba(255,255,255,0.09)',
    border: '1px solid rgba(255,255,255,0.14)',
    backdropFilter: 'blur(12px)',
    borderRadius: 20,
  }

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      <div style={BG} /><div style={OV} />
      <div style={{ position: 'relative', zIndex: 2, paddingBottom: 100 }}>
        <div className="max-w-lg mx-auto px-4 pt-6">

          {/* Back */}
          <button onClick={() => navigate('/today')}
            className="flex items-center gap-1.5 text-sm mb-5 transition-colors"
            style={{ color: 'rgba(255,255,255,0.45)' }}>
            <Icon name="bolt" size={14} color="rgba(255,255,255,0.35)" />
            Back to today
          </button>

          {/* Header card */}
          <div style={{ ...glassCard, padding: '20px', marginBottom: 14 }}>
            <div className="flex items-start gap-4 mb-4">
              <div style={{ padding: 10, borderRadius: 14, background: 'rgba(22,163,74,0.2)', border: '1px solid rgba(74,222,128,0.25)', flexShrink: 0, marginTop: 2 }}>
                <Icon name={iconKey} size={28} color="#4ade80" strokeWidth={1.6} />
              </div>
              <div className="flex-1">
                <h1 className="text-xl font-bold text-white">{habit.name}</h1>
                <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>
                  🕐 {habit.targetTime} · {habit.targetHours > 0 ? `${habit.targetHours}h target` : 'No duration'}
                </p>
                {/* Editable description */}
                <div className="mt-3">
                  {editDesc ? (
                    <>
                      <textarea autoFocus value={draftDesc} onChange={e => setDraftDesc(e.target.value)}
                        rows={3} placeholder="Add a note about this habit..."
                        className="w-full rounded-xl px-3 py-2 text-sm outline-none resize-none"
                        style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(74,222,128,0.4)', color: '#fff', caretColor: '#4ade80' }}
                      />
                      <div className="flex gap-2 mt-2">
                        <button onClick={saveDesc} className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ background: '#16a34a' }}>Save</button>
                        <button onClick={() => setEditDesc(false)} className="px-3 py-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Cancel</button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-start gap-2">
                      <p className="text-sm flex-1 leading-relaxed" style={{ color: habit.description ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.2)' }}>
                        {habit.description || <em>No description — tap edit</em>}
                      </p>
                      <button onClick={() => setEditDesc(true)} className="text-xs transition-colors" style={{ color: 'rgba(255,255,255,0.25)', flexShrink: 0, marginTop: 2 }}>
                        edit
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Mark done btn */}
            <button onClick={toggleToday} className="w-full py-3 rounded-xl font-semibold text-sm transition-all"
              style={isDoneToday
                ? { background: 'rgba(22,163,74,0.2)', color: '#4ade80', border: '1.5px solid rgba(74,222,128,0.4)' }
                : { background: '#16a34a', color: '#fff', border: 'none', boxShadow: '0 4px 18px rgba(22,163,74,0.35)' }
              }>
              {isDoneToday ? '✓ Done today — tap to undo' : '✓ Mark done today'}
            </button>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-4 gap-2.5 mb-3">
            {[
              { value: stats.streak, label: 'streak', suffix: '🔥', green: true },
              { value: stats.total,  label: 'done',   green: true },
              { value: stats.missed, label: 'missed',  red: true },
              { value: `${stats.totalHours}h`, label: 'logged', green: true },
            ].map(({ value, label, suffix, green, red }) => (
              <div key={label} style={{ ...glassCard, padding: '12px 8px', textAlign: 'center' }}>
                <div className="font-bold text-xl leading-none" style={{ color: red ? '#f87171' : green ? '#4ade80' : '#fff' }}>
                  {value}{suffix || ''}
                </div>
                <div className="text-xs mt-1.5" style={{ color: 'rgba(255,255,255,0.35)' }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Motivation */}
          {mot && (
            <div className="flex items-center gap-3 px-5 py-3.5 rounded-2xl mb-3"
              style={{ background: 'rgba(22,163,74,0.18)', border: '1px solid rgba(74,222,128,0.25)' }}>
              <span className="text-2xl">{mot.emoji}</span>
              <p className="text-sm font-medium" style={{ color: '#4ade80' }}>{mot.msg}</p>
            </div>
          )}

          {/* Streak grid */}
          <div style={{ ...glassCard, padding: '20px', overflow: 'hidden' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-sm text-white">July – December 2026</h2>
              <span className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>{stats.total} / 184 days</span>
            </div>
            <StreakGrid habitId={id} completions={completions} />
            {/* Legend */}
            <div className="flex flex-wrap items-center gap-3 mt-4 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
              {[
                { color: '#16a34a', label: 'Done' },
                { color: '#f87171', label: 'Missed' },
                { color: '#dcfce7', label: 'Today', outline: '#f59e0b' },
                { color: 'rgba(255,255,255,0.1)', label: 'Future' },
              ].map(({ color, label, outline }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <div style={{ width: 11, height: 11, borderRadius: 2, background: color, flexShrink: 0,
                    outline: outline ? `1.5px solid ${outline}` : 'none', outlineOffset: 1 }} />
                  <span className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>{label}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
      <Nav />
    </div>
  )
}