import { useState, useEffect, useRef } from 'react'
import Nav from '../components/Nav'
import { Icon } from '../components/Icons'

const BG = { position:'fixed',inset:0,backgroundImage:'url(https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=1920&q=85)',backgroundSize:'cover',backgroundPosition:'center 30%' }
const OV = { position:'fixed',inset:0,background:'linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.3) 40%, rgba(0,0,0,0.72) 100%)' }

const SOUNDS = [
  { id: 'rain',   label: 'Rain',   icon: 'water',  videoId: 'nDq6TstdEi8' },
  { id: 'forest', label: 'Forest', icon: 'leaf',   videoId: 'xNN7iTA57jM' },
  { id: 'ocean',  label: 'Ocean',  icon: 'bolt',   videoId: 'WHPEKLQID4U' },
  { id: 'river',  label: 'River',  icon: 'run',    videoId: 'sGkh1W5cbH4' },
  { id: 'night',  label: 'Night',  icon: 'moon',   videoId: 'PgqKrMp1U0o' },
]

const PRESETS = [
  { label: 'Pomodoro',   mins: 25 },
  { label: 'Deep work',  mins: 45 },
  { label: 'Flow state', mins: 60 },
  { label: 'Custom',     mins: null },
]

const pad = n => String(n).padStart(2, '0')

const glass = {
  background: 'rgba(255,255,255,0.09)',
  border: '1px solid rgba(255,255,255,0.14)',
  backdropFilter: 'blur(14px)',
  borderRadius: 20,
}

export default function Focus() {
  const [sound,      setSound]      = useState(SOUNDS[0])
  const [customId,   setCustomId]   = useState('')
  const [customUrl,  setCustomUrl]  = useState('')
  const [preset,     setPreset]     = useState(null)
  const [customMins, setCustomMins] = useState(30)
  const [timeLeft,   setTimeLeft]   = useState(0)
  const [running,    setRunning]    = useState(false)
  const [sessions,   setSessions]   = useState(0)
  const ivRef = useRef(null)

  const totalSecs = preset ? (preset.mins ?? customMins) * 60 : 0

  useEffect(() => {
    if (running && timeLeft > 0) {
      ivRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) { clearInterval(ivRef.current); setRunning(false); setSessions(s => s + 1); return 0 }
          return t - 1
        })
      }, 1000)
    }
    return () => clearInterval(ivRef.current)
  }, [running])

  const pickPreset = p => {
    clearInterval(ivRef.current); setPreset(p); setRunning(false)
    setTimeLeft((p.mins ?? customMins) * 60)
  }
  const toggle = () => {
    if (!preset) return
    if (timeLeft === 0) { setTimeLeft((preset.mins ?? customMins) * 60); setRunning(true) }
    else setRunning(r => !r)
  }
  const reset = () => { clearInterval(ivRef.current); setRunning(false); if (preset) setTimeLeft((preset.mins ?? customMins) * 60) }
  const applyUrl = () => {
    const m = customUrl.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/)
    if (m) { setCustomId(m[1]); setCustomUrl('') }
  }

  const videoId  = customId || sound.videoId
  const pct      = totalSecs > 0 ? 1 - timeLeft / totalSecs : 0
  const R        = 52
  const CIRCUM   = 2 * Math.PI * R
  const mins     = Math.floor(timeLeft / 60)
  const secs     = timeLeft % 60
  const finished = preset && timeLeft === 0 && !running

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      <div style={BG} /><div style={OV} />
      <div style={{ position: 'relative', zIndex: 2, paddingBottom: 100 }}>
        <div className="max-w-lg mx-auto px-4 pt-8">

          <h1 className="text-2xl font-bold text-white mb-0.5">Focus</h1>
          <p className="text-sm mb-7" style={{ color: 'rgba(255,255,255,0.4)' }}>Nature sounds + timer to lock in</p>

          {/* Timer card */}
          <div style={{ ...glass, padding: 24, marginBottom: 14 }}>

            {/* SVG ring */}
            <div className="flex flex-col items-center mb-6">
              <div style={{ position: 'relative', width: 160, height: 160 }}>
                <svg width="160" height="160" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="60" cy="60" r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="7" />
                  <circle cx="60" cy="60" r={R} fill="none"
                    stroke={finished ? '#f59e0b' : '#16a34a'} strokeWidth="7" strokeLinecap="round"
                    strokeDasharray={CIRCUM} strokeDashoffset={CIRCUM * (1 - pct)}
                    style={{ transition: running ? 'stroke-dashoffset 1s linear' : 'stroke-dashoffset 0.3s, stroke 0.3s' }}
                  />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  {preset ? (
                    <>
                      <span style={{ fontSize: 30, fontWeight: 700, color: '#fff', fontFamily: 'monospace', letterSpacing: '-1px' }}>
                        {pad(mins)}:{pad(secs)}
                      </span>
                      <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{preset.label}</span>
                      {finished && <span style={{ fontSize: 11, color: '#f59e0b', fontWeight: 700, marginTop: 2 }}>Done! 🎉</span>}
                    </>
                  ) : (
                    <span style={{ fontSize: 30, fontWeight: 700, color: 'rgba(255,255,255,0.2)', fontFamily: 'monospace' }}>--:--</span>
                  )}
                </div>
              </div>

              {/* Session dots */}
              {sessions > 0 && (
                <div className="flex items-center gap-1.5 mt-3">
                  {Array.from({ length: Math.min(sessions, 8) }).map((_, i) => (
                    <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: '#4ade80' }} />
                  ))}
                  {sessions > 8 && <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>+{sessions - 8}</span>}
                  <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginLeft: 4 }}>
                    {sessions} session{sessions !== 1 ? 's' : ''}
                  </span>
                </div>
              )}
            </div>

            {/* Preset buttons */}
            <div className="grid grid-cols-4 gap-2 mb-4">
              {PRESETS.map(p => {
                const active = preset?.label === p.label
                return (
                  <button key={p.label} onClick={() => pickPreset(p)}
                    className="py-2.5 rounded-xl text-xs font-semibold transition-all"
                    style={{
                      background: active ? '#16a34a' : 'rgba(255,255,255,0.08)',
                      color: active ? '#fff' : 'rgba(255,255,255,0.5)',
                      border: active ? 'none' : '1px solid rgba(255,255,255,0.1)',
                      boxShadow: active ? '0 2px 10px rgba(22,163,74,0.3)' : 'none',
                    }}>
                    {p.mins ? `${p.mins}m` : 'Custom'}
                  </button>
                )
              })}
            </div>

            {/* Custom mins */}
            {preset?.mins === null && (
              <div className="flex items-center gap-3 mb-4 rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <span className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>Duration:</span>
                <input type="number" min="1" max="180" value={customMins}
                  onChange={e => { const v = Math.max(1, parseInt(e.target.value)||1); setCustomMins(v); setTimeLeft(v*60); setRunning(false) }}
                  className="text-center rounded-xl py-2 text-sm font-semibold outline-none"
                  style={{ width: 70, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}
                />
                <span className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>min</span>
              </div>
            )}

            {/* Controls */}
            <div className="flex gap-2">
              <button onClick={toggle} disabled={!preset}
                className="flex-1 py-3 rounded-xl font-bold text-sm transition-all"
                style={{
                  background: !preset ? 'rgba(255,255,255,0.06)' : running ? 'rgba(248,113,113,0.15)' : '#16a34a',
                  color: !preset ? 'rgba(255,255,255,0.25)' : running ? '#f87171' : '#fff',
                  border: !preset ? '1px solid rgba(255,255,255,0.08)' : running ? '1px solid rgba(248,113,113,0.35)' : 'none',
                  cursor: !preset ? 'not-allowed' : 'pointer',
                  boxShadow: (!preset || running) ? 'none' : '0 4px 16px rgba(22,163,74,0.35)',
                }}>
                {!preset ? 'Pick a timer above' : running ? '⏸ Pause' : finished ? '↺ Again' : '▶ Start'}
              </button>
              {preset && (
                <button onClick={reset} className="px-5 py-3 rounded-xl text-sm font-medium transition-all"
                  style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Sounds card */}
          <div style={{ ...glass, padding: 20 }}>
            <h2 className="font-semibold text-sm text-white mb-3">
              <span className="mr-2">🌿</span>Nature Sounds
            </h2>

            {/* Sound toggles */}
            <div className="flex flex-wrap gap-2 mb-4">
              {SOUNDS.map(s => {
                const active = !customId && sound.id === s.id
                return (
                  <button key={s.id} onClick={() => { setSound(s); setCustomId('') }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all"
                    style={{
                      background: active ? '#16a34a' : 'rgba(255,255,255,0.08)',
                      color: active ? '#fff' : 'rgba(255,255,255,0.5)',
                      border: active ? 'none' : '1px solid rgba(255,255,255,0.12)',
                      boxShadow: active ? '0 1px 8px rgba(22,163,74,0.3)' : 'none',
                    }}>
                    <Icon name={s.icon} size={13} color={active ? '#fff' : 'rgba(255,255,255,0.4)'} strokeWidth={2} />
                    {s.label}
                  </button>
                )
              })}
              {customId && (
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium"
                  style={{ background: '#16a34a', color: '#fff' }}>
                  <Icon name="music" size={13} color="#fff" strokeWidth={2} /> Custom
                </span>
              )}
            </div>

            {/* YouTube embed */}
            <div className="rounded-xl overflow-hidden mb-3" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
              <iframe key={videoId} width="100%" height="140"
                src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&color=white`}
                title="Nature sounds" frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen />
            </div>

            {/* Custom URL */}
            <div className="flex gap-2">
              <input type="text" placeholder="Paste any YouTube URL for custom sound…"
                value={customUrl} onChange={e => setCustomUrl(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && applyUrl()}
                className="flex-1 rounded-xl px-3 py-2 text-xs outline-none"
                style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)', color: '#fff', caretColor: '#4ade80' }}
              />
              <button onClick={applyUrl} className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
                style={{ background: '#16a34a' }}>
                Set
              </button>
            </div>
            <p className="text-xs mt-2" style={{ color: 'rgba(255,255,255,0.2)' }}>
              Paste any YouTube link above for a custom soundscape.
            </p>
          </div>

          <p className="text-center text-xs italic mt-6" style={{ color: 'rgba(255,255,255,0.2)' }}>
            "Small consistent steps. That's all it takes." 🌱
          </p>
        </div>
      </div>
      <Nav />
    </div>
  )
}
