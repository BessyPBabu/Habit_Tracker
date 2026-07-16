import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getGoals, saveGoals, getHabits, getCompletions, todayStr } from '../utils/storage'
import Nav from '../components/Nav'
import { Icon, EMOJI_TO_ICON } from '../components/Icons'

const EMPTY = { title: '', days: 30, description: '', routine: '' }

export default function Landing() {
  const navigate = useNavigate()
  const [goals,    setGoals]    = useState([])
  const [habits,   setHabits]   = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editId,   setEditId]   = useState(null)
  const [form,     setForm]     = useState(EMPTY)

  useEffect(() => { setGoals(getGoals()); setHabits(getHabits()) }, [])

  const completions = getCompletions()
  const todayData   = completions[todayStr()] || {}
  const todayDone   = Object.values(todayData).filter(v => v.done).length

  const daysElapsed = g => Math.min(g.days, Math.max(0, Math.floor((Date.now() - new Date(g.createdAt)) / 86400000)))
  const daysLeft    = g => Math.max(0, g.days - daysElapsed(g))
  const pct         = g => Math.round((daysElapsed(g) / g.days) * 100)

  const openAdd  = () => { setEditId(null); setForm(EMPTY); setShowForm(true) }
  const openEdit = g => { setEditId(g.id); setForm({ title: g.title, days: g.days, description: g.description, routine: g.routine }); setShowForm(true) }
  const closeForm = () => { setShowForm(false); setEditId(null) }

  const saveForm = () => {
    if (!form.title.trim()) return
    const updated = editId
      ? goals.map(g => g.id === editId ? { ...g, ...form, days: Number(form.days) } : g)
      : [...goals, { ...form, days: Number(form.days), id: Date.now().toString(), createdAt: new Date().toISOString() }]
    saveGoals(updated); setGoals(updated); closeForm()
  }
  const deleteGoal = id => { const u = goals.filter(g => g.id !== id); saveGoals(u); setGoals(u) }

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      {/* Fixed nature bg */}
      <div style={{ position: 'fixed', inset: 0, backgroundImage: 'url(https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=1920&q=85)', backgroundSize: 'cover', backgroundPosition: 'center 30%' }} />
      <div style={{ position: 'fixed', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.25) 40%, rgba(0,0,0,0.72) 100%)' }} />

      <div style={{ position: 'relative', zIndex: 2, paddingBottom: 100 }}>
        <div className="max-w-lg mx-auto px-5 pt-12">

          {/* Hero */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 border border-white/20 px-4 py-1.5 rounded-full mb-5" style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#4ade80', display: 'inline-block', animation: 'pulse 2s infinite' }} />
              <span className="text-white/90 text-sm font-medium">Your Growth Journey</span>
            </div>
            <h1 className="text-5xl font-bold text-white leading-tight mb-3">
              Build the<br /><span style={{ color: '#4ade80' }}>Life You Want</span>
            </h1>
            <p className="text-white/60 text-sm">Set goals. Track habits. One day at a time.</p>
          </div>

          {/* Stats */}
          {habits.length > 0 && (
            <div className="flex gap-3 mb-8">
              {[
                { val: todayDone,     label: 'done today', color: '#4ade80' },
                { val: habits.length, label: 'habits',     color: '#fff'    },
                { val: goals.length,  label: 'goals',      color: '#fff'    },
              ].map(({ val, label, color }) => (
                <div key={label} className="flex-1 rounded-2xl p-4 text-center border border-white/15"
                     style={{ background: 'rgba(255,255,255,0.09)', backdropFilter: 'blur(8px)' }}>
                  <div className="text-2xl font-bold" style={{ color }}>{val}</div>
                  <div className="text-white/50 text-xs mt-0.5">{label}</div>
                </div>
              ))}
            </div>
          )}

          {/* Goals */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-semibold text-lg">My Goals</h2>
              <button onClick={openAdd} className="flex items-center gap-1.5 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all" style={{ background: '#16a34a' }}>
                + Add Goal
              </button>
            </div>

            {showForm && (
              <div className="rounded-2xl p-5 mb-4 border border-white/25" style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(16px)' }}>
                <h3 className="text-white font-semibold text-sm mb-4">{editId ? 'Edit Goal' : 'New Goal'}</h3>
                <div className="flex flex-col gap-3">
                  <input autoFocus placeholder="Goal title (e.g. Become a developer with 10 LPA)" value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-xl px-4 py-2.5 text-white text-sm outline-none transition-colors"
                    style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.25)', caretColor: '#4ade80' }}
                  />
                  <div className="flex items-center gap-3">
                    <span className="text-white/60 text-sm whitespace-nowrap">Complete in</span>
                    <input type="number" min="1" max="365" value={form.days}
                      onChange={e => setForm({ ...form, days: e.target.value })}
                      className="w-20 rounded-xl px-3 py-2 text-white text-sm text-center outline-none"
                      style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.25)' }}
                    />
                    <span className="text-white/60 text-sm">days</span>
                  </div>
                  <textarea placeholder="Why does this goal matter to you?" value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })} rows={2}
                    className="w-full rounded-xl px-4 py-2.5 text-white text-sm outline-none resize-none"
                    style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.25)' }}
                  />
                  <textarea placeholder="Daily routine to achieve this?" value={form.routine}
                    onChange={e => setForm({ ...form, routine: e.target.value })} rows={2}
                    className="w-full rounded-xl px-4 py-2.5 text-white text-sm outline-none resize-none"
                    style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.25)' }}
                  />
                  <div className="flex gap-2">
                    <button onClick={saveForm} className="flex-1 text-white py-2.5 rounded-xl text-sm font-semibold" style={{ background: '#16a34a' }}>
                      {editId ? 'Save Changes' : 'Save Goal'}
                    </button>
                    <button onClick={closeForm} className="px-5 py-2.5 rounded-xl text-sm text-white/70" style={{ background: 'rgba(255,255,255,0.1)' }}>
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {goals.length === 0 && !showForm && (
              <div className="text-center py-12 rounded-2xl border border-white/10" style={{ background: 'rgba(255,255,255,0.05)' }}>
                <div className="mb-3 flex justify-center"><Icon name="target" size={44} color="rgba(255,255,255,0.3)" /></div>
                <p className="text-white/70 text-sm font-medium mb-1">No goals yet</p>
                <p className="text-white/40 text-xs">Tap "Add Goal" to define what you're chasing</p>
              </div>
            )}

            <div className="flex flex-col gap-3">
              {goals.map(goal => (
                <div key={goal.id} className="rounded-2xl p-5 border border-white/20" style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="text-white font-semibold text-base leading-snug flex-1">{goal.title}</h3>
                    <div className="flex gap-0.5" style={{ flexShrink: 0 }}>
                      <button onClick={() => openEdit(goal)} className="w-8 h-8 flex items-center justify-center rounded-lg transition-all" style={{ color: 'rgba(255,255,255,0.35)' }}>✏️</button>
                      <button onClick={() => deleteGoal(goal.id)} className="w-8 h-8 flex items-center justify-center rounded-lg text-xl font-light transition-all" style={{ color: 'rgba(255,255,255,0.25)' }}>×</button>
                    </div>
                  </div>
                  {goal.description && <p className="text-white/50 text-xs mb-1.5 leading-relaxed">{goal.description}</p>}
                  {goal.routine && <p className="text-xs mb-3 italic leading-relaxed" style={{ color: 'rgba(74,222,128,0.75)' }}>{goal.routine}</p>}
                  <div className="flex items-center gap-3">
                    <div className="text-center" style={{ minWidth: 44 }}>
                      <div className="font-bold text-2xl leading-none" style={{ color: '#4ade80' }}>{daysLeft(goal)}</div>
                      <div className="text-white/40 text-xs mt-0.5">left</div>
                    </div>
                    <div className="flex-1">
                      <div className="rounded-full h-1.5 overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
                        <div className="h-1.5 rounded-full transition-all duration-700" style={{ background: '#4ade80', width: `${pct(goal)}%` }} />
                      </div>
                      <div className="text-white/30 text-xs mt-1 text-right">Day {daysElapsed(goal)} of {goal.days}</div>
                    </div>
                    <div className="text-center" style={{ minWidth: 44 }}>
                      <div className="text-white font-bold text-2xl leading-none">{pct(goal)}%</div>
                      <div className="text-white/40 text-xs mt-0.5">done</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Habits preview */}
          {habits.length > 0 && (
            <div className="rounded-2xl p-5 mb-5 border border-white/15" style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(8px)' }}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-white font-semibold text-sm">Daily Habits</h2>
                <button onClick={() => navigate('/habits')} className="text-xs transition-colors" style={{ color: '#4ade80' }}>Manage →</button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {habits.map(h => {
                  const iconKey = EMOJI_TO_ICON[h.icon] || h.icon || 'target'
                  return (
                    <div key={h.id} className="rounded-xl px-2 py-3 text-center" style={{ background: 'rgba(255,255,255,0.1)' }}>
                      <div className="flex justify-center mb-1.5">
                        <Icon name={iconKey} size={20} color="#4ade80" strokeWidth={1.6} />
                      </div>
                      <div className="text-white/80 text-xs font-medium leading-tight">{h.name}</div>
                      {h.targetHours > 0 && <div className="text-white/30 text-xs mt-0.5">{h.targetHours}h</div>}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          <button onClick={() => navigate('/today')} className="w-full text-white py-4 rounded-2xl font-bold text-lg transition-all shadow-2xl mb-3" style={{ background: '#16a34a' }}>
            Start Today's Habits →
          </button>
          <button onClick={() => navigate('/habits')} className="w-full border border-white/20 text-white/80 py-3.5 rounded-2xl font-semibold text-sm transition-all" style={{ background: 'rgba(255,255,255,0.1)' }}>
            Manage Habits
          </button>
          <p className="text-center text-white/25 text-xs mt-5 pb-2">All data stays on your device. Private. Free. Forever.</p>
        </div>
      </div>
      <Nav />
    </div>
  )
}