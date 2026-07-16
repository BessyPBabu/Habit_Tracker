import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getHabits, getCompletions, saveCompletions, todayStr } from '../utils/storage'
import Nav from '../components/Nav'
import { Icon, EMOJI_TO_ICON } from '../components/Icons'

const BG_STYLE = {
  position: 'fixed', inset: 0,
  backgroundImage: 'url(https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=1920&q=85)',
  backgroundSize: 'cover', backgroundPosition: 'center 30%',
}
const OVERLAY = {
  position: 'fixed', inset: 0,
  background: 'linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.35) 30%, rgba(0,0,0,0.65) 100%)',
}

export default function Today() {
  const navigate = useNavigate()
  const [habits,      setHabits]      = useState([])
  const [completions, setCompletions] = useState({})
  const [hours,       setHours]       = useState({})
  const date = todayStr()

  useEffect(() => {
    const h = getHabits()
    const c = getCompletions()
    setHabits(h); setCompletions(c)
    const saved = c[date] || {}
    const hMap  = {}
    h.forEach(habit => { hMap[habit.id] = saved[habit.id]?.hours ?? habit.targetHours })
    setHours(hMap)
  }, [])

  const isDone = id => !!(completions[date]?.[id]?.done)

  const toggle = id => {
    const c = { ...completions }
    if (!c[date]) c[date] = {}
    if (c[date][id]?.done) delete c[date][id]
    else c[date][id] = { done: true, hours: hours[id] || 0 }
    saveCompletions(c); setCompletions({ ...c })
  }

  const setHourVal = (id, val) => {
    const v = Math.max(0, parseFloat(val) || 0)
    setHours(h => ({ ...h, [id]: v }))
    const c = { ...completions }
    if (!c[date]) c[date] = {}
    if (c[date][id]?.done) { c[date][id].hours = v; saveCompletions(c); setCompletions({ ...c }) }
  }

  const todayData   = completions[date] || {}
  const doneCnt     = Object.values(todayData).filter(v => v.done).length
  const totalHours  = Object.values(todayData).reduce((s, v) => s + (v.hours || 0), 0)
  const targetHours = habits.reduce((s, h) => s + (h.targetHours || 0), 0)
  const allDone     = habits.length > 0 && doneCnt === habits.length
  const pct         = targetHours > 0 ? Math.min(100, Math.round((totalHours / targetHours) * 100)) : 0
  const dateLabel   = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      <div style={BG_STYLE} />
      <div style={OVERLAY} />
      <div style={{ position: 'relative', zIndex: 2, paddingBottom: 100 }}>
        <div className="max-w-lg mx-auto px-4 pt-8">

          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-white">Today</h1>
              {allDone && (
                <span className="text-sm font-semibold px-3 py-1 rounded-full" style={{ background: 'rgba(22,163,74,0.3)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.4)' }}>
                  🎉 All done!
                </span>
              )}
            </div>
            <p className="text-white/50 text-sm mt-0.5">{dateLabel}</p>
            <div className="flex items-center gap-2 mt-3">
              <div className="flex gap-1.5">
                {habits.map(h => (
                  <div key={h.id} className="w-2 h-2 rounded-full transition-all duration-300"
                    style={{ background: isDone(h.id) ? '#4ade80' : 'rgba(255,255,255,0.2)' }} />
                ))}
              </div>
              <span className="text-xs text-white/40">{doneCnt}/{habits.length} done</span>
            </div>
          </div>

          {/* Hours card */}
          <div className="rounded-2xl px-5 py-4 mb-5 flex items-center justify-between" style={{ background: 'rgba(22,163,74,0.15)', border: '1px solid rgba(74,222,128,0.25)', backdropFilter: 'blur(8px)' }}>
            <div className="flex-1">
              <p className="font-semibold text-sm" style={{ color: '#4ade80' }}>Productive hours today</p>
              <div className="rounded-full h-2 mt-2 overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)', width: 144 }}>
                <div className="h-2 rounded-full transition-all duration-500" style={{ background: '#16a34a', width: `${pct}%` }} />
              </div>
              <p className="text-xs mt-1" style={{ color: 'rgba(74,222,128,0.6)' }}>{pct}% of {targetHours}h target</p>
            </div>
            <div className="text-right pl-4">
              <div className="text-3xl font-bold leading-none font-mono" style={{ color: '#4ade80' }}>
                {totalHours % 1 === 0 ? totalHours : totalHours.toFixed(1)}<span className="text-lg font-normal">h</span>
              </div>
            </div>
          </div>

          {/* Empty */}
          {habits.length === 0 && (
            <div className="text-center py-14 rounded-2xl" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div className="flex justify-center mb-3"><Icon name="settings" size={44} color="rgba(255,255,255,0.3)" /></div>
              <p className="text-white/60 font-medium text-sm">No habits added yet</p>
              <p className="text-white/30 text-xs mt-1 mb-4">Set up your daily habits first</p>
              <button onClick={() => navigate('/habits')} className="text-white px-5 py-2 rounded-xl text-sm font-semibold" style={{ background: '#16a34a' }}>
                Add habits →
              </button>
            </div>
          )}

          {/* Habit rows */}
          <div className="flex flex-col gap-2.5">
            {habits.map(habit => {
              const done    = isDone(habit.id)
              const iconKey = EMOJI_TO_ICON[habit.icon] || habit.icon || 'target'
              return (
                <div key={habit.id} className="rounded-2xl px-4 py-4 transition-all"
                  style={{
                    background: done ? 'rgba(22,163,74,0.2)' : 'rgba(255,255,255,0.09)',
                    border: `1px solid ${done ? 'rgba(74,222,128,0.4)' : 'rgba(255,255,255,0.12)'}`,
                    backdropFilter: 'blur(8px)',
                  }}>
                  <div className="flex items-center gap-3">
                    {/* Tick */}
                    <button onClick={() => toggle(habit.id)}
                      className="flex items-center justify-center transition-all"
                      style={{
                        width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                        background: done ? '#16a34a' : 'transparent',
                        border: done ? 'none' : '2px solid rgba(255,255,255,0.25)',
                        boxShadow: done ? '0 2px 12px rgba(22,163,74,0.4)' : 'none',
                      }}>
                      {done && <svg viewBox="0 0 12 10" fill="none" width="14" height="14"><path d="M1 5l3.5 3.5L11 1" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                    </button>

                    {/* Name + icon */}
                    <button className="flex-1 text-left" onClick={() => navigate(`/habit/${habit.id}`)}>
                      <div className="flex items-center gap-2.5">
                        <Icon name={iconKey} size={18} color={done ? '#4ade80' : 'rgba(255,255,255,0.7)'} strokeWidth={1.8} />
                        <span className="font-semibold text-sm transition-all"
                          style={{ color: done ? '#4ade80' : '#fff', textDecoration: done ? 'line-through' : 'none', opacity: done ? 0.65 : 1 }}>
                          {habit.name}
                        </span>
                      </div>
                      {habit.description && <p className="text-xs mt-0.5 ml-7 truncate" style={{ color: 'rgba(255,255,255,0.35)', maxWidth: 180 }}>{habit.description}</p>}
                      {habit.targetTime && <p className="text-xs mt-0.5 ml-7" style={{ color: 'rgba(255,255,255,0.25)' }}>🕐 {habit.targetTime}</p>}
                    </button>

                    {/* Hours */}
                    {habit.targetHours > 0 ? (
                      <div className="flex items-center gap-1" style={{ flexShrink: 0 }}>
                        <input type="number" step="0.5" min="0" max="24"
                          value={hours[habit.id] ?? habit.targetHours}
                          onChange={e => setHourVal(habit.id, e.target.value)}
                          onClick={e => e.stopPropagation()}
                          className="text-center rounded-xl py-1.5 text-sm font-semibold font-mono outline-none"
                          style={{
                            width: 52,
                            border: `1.5px solid ${done ? 'rgba(74,222,128,0.5)' : 'rgba(255,255,255,0.2)'}`,
                            color: done ? '#4ade80' : '#fff',
                            background: done ? 'rgba(22,163,74,0.2)' : 'rgba(255,255,255,0.08)',
                          }}
                        />
                        <span className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>h</span>
                      </div>
                    ) : (
                      <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: 18 }}>›</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {habits.length > 0 && (
            <p className="text-center text-xs mt-6" style={{ color: 'rgba(255,255,255,0.2)' }}>
              Tap a habit name to see its streak →
            </p>
          )}
        </div>
      </div>
      <Nav />
    </div>
  )
}