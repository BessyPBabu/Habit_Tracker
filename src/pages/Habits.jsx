import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getHabits, saveHabits } from '../utils/storage'
import Nav from '../components/Nav'
import { Icon, ICON_OPTIONS, EMOJI_TO_ICON } from '../components/Icons'

const BG = { position:'fixed',inset:0,backgroundImage:'url(https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=1920&q=85)',backgroundSize:'cover',backgroundPosition:'center 30%' }
const OV = { position:'fixed',inset:0,background:'linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.35) 30%, rgba(0,0,0,0.65) 100%)' }

const EMPTY = { name: '', icon: 'leaf', description: '', targetTime: '08:00 AM', targetHours: 1 }
let idCounter = Date.now()
const newId = () => (++idCounter).toString()

export default function Habits() {
  const navigate  = useNavigate()
  const [habits,    setHabits]    = useState([])
  const [showForm,  setShowForm]  = useState(false)
  const [editId,    setEditId]    = useState(null)
  const [form,      setForm]      = useState(EMPTY)
  const [showIcons, setShowIcons] = useState(false)
  const [drag,      setDrag]      = useState(null)
  const [notifPerm, setNotifPerm] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  )

  useEffect(() => {
    // Migrate old emoji icons to new icon keys
    const h = getHabits().map(habit => ({
      ...habit,
      icon: EMOJI_TO_ICON[habit.icon] || habit.icon || 'target'
    }))
    setHabits(h)
  }, [])

  const persist = h => { saveHabits(h); setHabits(h) }
  const openAdd  = () => { setEditId(null); setForm(EMPTY); setShowIcons(false); setShowForm(true) }
  const openEdit = h => {
    setEditId(h.id)
    setForm({ name: h.name, icon: EMOJI_TO_ICON[h.icon] || h.icon || 'target', description: h.description, targetTime: h.targetTime, targetHours: h.targetHours })
    setShowIcons(false); setShowForm(true)
  }
  const closeForm = () => { setShowForm(false); setEditId(null) }

  const saveForm = () => {
    if (!form.name.trim()) return
    const entry = { ...form, targetHours: Number(form.targetHours) }
    if (editId) persist(habits.map(h => h.id === editId ? { ...h, ...entry } : h))
    else persist([...habits, { ...entry, id: newId() }])
    closeForm()
  }

  const deleteHabit = id => persist(habits.filter(h => h.id !== id))
  const onDragStart = id => setDrag(id)
  const onDragOver  = (e, overId) => {
    e.preventDefault()
    if (!drag || drag === overId) return
    const arr = [...habits], from = arr.findIndex(h => h.id === drag), to = arr.findIndex(h => h.id === overId)
    arr.splice(to, 0, arr.splice(from, 1)[0]); persist(arr)
  }
  const onDragEnd = () => setDrag(null)

  const requestNotifPermission = () => {
    if (typeof Notification === 'undefined') return
    Notification.requestPermission().then(setNotifPerm)
  }

  const cardBg   = 'rgba(255,255,255,0.09)'
  const cardBdr  = '1px solid rgba(255,255,255,0.12)'
  const inputSty = { background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', caretColor: '#4ade80' }

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      <div style={BG} /><div style={OV} />
      <div style={{ position: 'relative', zIndex: 2, paddingBottom: 100 }}>
        <div className="max-w-lg mx-auto px-4 pt-8">

          <div className="flex items-center justify-between mb-1">
            <div>
              <h1 className="text-2xl font-bold text-white">Habits</h1>
              <p className="text-white/40 text-sm">{habits.length} daily habits</p>
            </div>
            <button onClick={openAdd} className="flex items-center gap-1.5 text-white px-4 py-2 rounded-xl text-sm font-semibold" style={{ background: '#16a34a' }}>
              + Add
            </button>
          </div>
          <p className="text-white/25 text-xs mb-6">Drag to reorder · tap edit · tap chart to see streak</p>

          {/* Notification permission banner */}
          {notifPerm === 'default' && (
            <div className="rounded-2xl px-4 py-3 mb-4 flex items-center justify-between gap-3"
              style={{ background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.3)' }}>
              <div>
                <p className="text-sm font-semibold text-white">Enable habit reminders</p>
                <p className="text-xs text-white/40">Browser alert + sound at each habit's target time</p>
              </div>
              <button onClick={requestNotifPermission}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white shrink-0" style={{ background: '#16a34a' }}>
                Enable
              </button>
            </div>
          )}
          {notifPerm === 'denied' && (
            <p className="text-xs text-white/30 mb-4">Notifications are blocked — allow them in your browser's site settings to get reminders.</p>
          )}
          {notifPerm === 'granted' && (
            <p className="text-xs mb-4" style={{ color: 'rgba(74,222,128,0.6)' }}>🔔 Reminders are on — keep this tab open to receive them.</p>
          )}

          {/* Form */}
          {showForm && (
            <div className="rounded-2xl p-5 mb-4" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', backdropFilter: 'blur(16px)' }}>
              <h3 className="text-white font-semibold text-sm mb-4">{editId ? 'Edit Habit' : 'New Habit'}</h3>

              {/* Icon picker */}
              <div className="mb-3">
                <button onClick={() => setShowIcons(s => !s)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm w-full transition-all"
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)' }}>
                  <Icon name={form.icon} size={22} color="#4ade80" />
                  <span className="text-white/60">Pick icon</span>
                  <span className="text-white/25 ml-auto">{showIcons ? '▲' : '▼'}</span>
                </button>
                {showIcons && (
                  <div className="grid grid-cols-5 gap-2 mt-2 p-3 rounded-xl" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    {ICON_OPTIONS.map(({ key, label }) => (
                      <button key={key} onClick={() => { setForm(f => ({ ...f, icon: key })); setShowIcons(false) }}
                        className="flex flex-col items-center gap-1 p-2 rounded-xl transition-all"
                        style={{ background: form.icon === key ? 'rgba(22,163,74,0.4)' : 'transparent', border: form.icon === key ? '1px solid rgba(74,222,128,0.5)' : '1px solid transparent' }}>
                        <Icon name={key} size={20} color={form.icon === key ? '#4ade80' : 'rgba(255,255,255,0.5)'} />
                        <span style={{ fontSize: 9, color: form.icon === key ? '#4ade80' : 'rgba(255,255,255,0.35)' }}>{label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <input placeholder="Habit name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full rounded-xl px-4 py-2.5 text-sm outline-none mb-3"
                style={{ ...inputSty }}
              />
              <textarea placeholder="Why this habit matters (optional)" value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2}
                className="w-full rounded-xl px-4 py-2.5 text-sm outline-none resize-none mb-3"
                style={{ ...inputSty }}
              />
              <div className="flex gap-3 mb-4">
                <div className="flex-1">
                  <label className="text-xs text-white/35 mb-1 block">Target time</label>
                  <input type="text" placeholder="06:00 AM" value={form.targetTime}
                    onChange={e => setForm(f => ({ ...f, targetTime: e.target.value }))}
                    className="w-full rounded-xl px-3 py-2 text-sm outline-none" style={{ ...inputSty }} />
                </div>
                <div style={{ width: 112 }}>
                  <label className="text-xs text-white/35 mb-1 block">Duration (hrs)</label>
                  <input type="number" min="0" max="12" step="0.5" value={form.targetHours}
                    onChange={e => setForm(f => ({ ...f, targetHours: e.target.value }))}
                    className="w-full rounded-xl px-3 py-2 text-sm text-center outline-none" style={{ ...inputSty }} />
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={saveForm} className="flex-1 text-white py-2.5 rounded-xl text-sm font-semibold" style={{ background: '#16a34a' }}>
                  {editId ? 'Save Changes' : 'Add Habit'}
                </button>
                <button onClick={closeForm} className="px-5 py-2.5 rounded-xl text-sm text-white/60" style={{ background: 'rgba(255,255,255,0.08)' }}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Empty */}
          {habits.length === 0 && !showForm && (
            <div className="text-center py-16 rounded-2xl" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div className="flex justify-center mb-3"><Icon name="leaf" size={44} color="rgba(255,255,255,0.2)" /></div>
              <p className="text-white/50 font-medium text-sm">No habits yet</p>
              <p className="text-white/25 text-xs mt-1">Add your first daily habit</p>
            </div>
          )}

          {/* List */}
          <div className="space-y-2">
            {habits.map(h => {
              const iconKey = EMOJI_TO_ICON[h.icon] || h.icon || 'target'
              return (
                <div key={h.id} draggable
                  onDragStart={() => onDragStart(h.id)} onDragOver={e => onDragOver(e, h.id)} onDragEnd={onDragEnd}
                  className="rounded-2xl px-4 py-3.5 flex items-center gap-3 transition-all cursor-grab"
                  style={{
                    background: drag === h.id ? 'rgba(22,163,74,0.15)' : cardBg,
                    border: drag === h.id ? '1px solid rgba(74,222,128,0.35)' : cardBdr,
                    backdropFilter: 'blur(8px)',
                    opacity: drag === h.id ? 0.5 : 1,
                  }}>
                  <div style={{ color: 'rgba(255,255,255,0.15)', fontSize: 10, userSelect: 'none', flexShrink: 0 }}>
                    <div>▪▪</div><div>▪▪</div>
                  </div>

                  <Icon name={iconKey} size={22} color="#4ade80" strokeWidth={1.6} style={{ flexShrink: 0 }} />

                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm text-white">{h.name}</div>
                    {h.description && <div className="text-xs mt-0.5 truncate" style={{ color: 'rgba(255,255,255,0.35)' }}>{h.description}</div>}
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs" style={{ color: 'rgba(255,255,255,0.25)' }}>{h.targetTime}</span>
                      {h.targetHours > 0 && (
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: 'rgba(22,163,74,0.25)', color: '#4ade80' }}>
                          {h.targetHours}h
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-1" style={{ flexShrink: 0 }}>
                    <button onClick={() => openEdit(h)} className="w-8 h-8 flex items-center justify-center rounded-xl transition-all" title="Edit"
                      style={{ color: 'rgba(255,255,255,0.3)' }} onMouseEnter={e => e.currentTarget.style.background='rgba(22,163,74,0.2)'} onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                      <Icon name="write" size={15} color="rgba(255,255,255,0.45)" />
                    </button>
                    <button onClick={() => navigate(`/habit/${h.id}`)} className="w-8 h-8 flex items-center justify-center rounded-xl transition-all" title="Streak">
                      <Icon name="fire" size={15} color="rgba(255,255,255,0.45)" />
                    </button>
                    <button onClick={() => deleteHabit(h.id)} className="w-8 h-8 flex items-center justify-center rounded-xl text-lg font-light transition-all"
                      style={{ color: 'rgba(255,255,255,0.2)' }}>×</button>
                  </div>
                </div>
              )
            })}
          </div>

          {habits.length > 0 && (
            <p className="text-center text-xs mt-5" style={{ color: 'rgba(255,255,255,0.2)' }}>
              Total daily target: {habits.reduce((s, h) => s + (h.targetHours || 0), 0)}h
            </p>
          )}
        </div>
      </div>
      <Nav />
    </div>
  )
}