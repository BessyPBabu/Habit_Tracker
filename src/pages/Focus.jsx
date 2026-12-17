import { useState, useEffect } from 'react'
import Screen, { Header } from '../components/Screen'
import Ring from '../components/Ring'
import { Icon } from '../components/Icons'
import { tap } from '../lib/native'

const SOUNDS = [
  { id: 'rain',   label: 'Rain',   icon: 'water', videoId: 'nDq6TstdEi8' },
  { id: 'forest', label: 'Forest', icon: 'leaf',  videoId: 'xNN7iTA57jM' },
  { id: 'ocean',  label: 'Ocean',  icon: 'moon',  videoId: 'WHPEKLQID4U' },
  { id: 'river',  label: 'River',  icon: 'run',   videoId: 'sGkh1W5cbH4' },
  { id: 'night',  label: 'Night',  icon: 'moon',  videoId: 'PgqKrMp1U0o' },
]
const PRESETS = [
  { label: 'Pomodoro', mins: 25 },
  { label: 'Deep work', mins: 45 },
  { label: 'Flow', mins: 60 },
  { label: 'Custom', mins: null },
]
const pad = (n) => String(n).padStart(2, '0')

export default function Focus() {
  const [sound, setSound] = useState(SOUNDS[0])
  const [customId, setCustomId] = useState('')
  const [customUrl, setCustomUrl] = useState('')
  const [preset, setPreset] = useState(null)
  const [customMins, setCustomMins] = useState(30)
  const [timeLeft, setTimeLeft] = useState(0)
  const [endAt, setEndAt] = useState(null)   // timestamp while running; survives the screen sleeping
  const [sessions, setSessions] = useState(0)
  const running = endAt != null

  useEffect(() => {
    if (!running) return
    const tick = () => {
      const left = Math.max(0, Math.round((endAt - Date.now()) / 1000))
      setTimeLeft(left)
      if (left === 0) { setEndAt(null); setSessions((s) => s + 1); tap(true) }
    }
    tick()
    const iv = setInterval(tick, 500)
    return () => clearInterval(iv)
  }, [running, endAt])

  const lengthOf = (p) => (p.mins ?? customMins) * 60
  const totalSecs = preset ? lengthOf(preset) : 0
  const pickPreset = (p) => { setPreset(p); setEndAt(null); setTimeLeft(lengthOf(p)) }
  const toggle = () => {
    if (!preset) return
    if (running) { setEndAt(null); return }
    const secs = timeLeft === 0 ? totalSecs : timeLeft
    setTimeLeft(secs)
    setEndAt(Date.now() + secs * 1000)
  }
  const reset = () => { setEndAt(null); if (preset) setTimeLeft(totalSecs) }
  const applyUrl = () => {
    const m = customUrl.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/)
    if (m) { setCustomId(m[1]); setCustomUrl('') }
  }

  const videoId = customId || sound.videoId
  const progress = totalSecs > 0 ? 1 - timeLeft / totalSecs : 0
  const finished = preset && timeLeft === 0 && !running

  return (
    <Screen>
      <Header eyebrow="Timer & soundscapes" title="Focus" />

      <section className="card rise mb-3 p-6" style={{ animationDelay: '40ms' }}>
        <div className="mb-6 flex flex-col items-center">
          <Ring value={progress} size={196} stroke={8} color={finished ? 'var(--color-ember)' : 'var(--color-jade)'}>
            <div className="text-center">
              <div className={`num text-[44px] font-light tracking-tight ${preset ? '' : 'text-fg-3'}`}>
                {preset ? `${pad(Math.floor(timeLeft / 60))}:${pad(timeLeft % 60)}` : '--:--'}
              </div>
              <div className={`text-xs ${finished ? 'font-semibold text-ember' : 'text-fg-3'}`}>{finished ? 'Session complete' : preset?.label || 'Pick a length'}</div>
            </div>
          </Ring>
          {sessions > 0 && (
            <div className="mt-4 flex items-center gap-1.5">
              {Array.from({ length: Math.min(sessions, 8) }).map((_, i) => <span key={i} className="h-1.5 w-1.5 rounded-full bg-jade" />)}
              <span className="ml-1 text-xs text-fg-3">{sessions} session{sessions !== 1 ? 's' : ''} today</span>
            </div>
          )}
        </div>

        <div className="mb-4 grid grid-cols-4 gap-2">
          {PRESETS.map((p) => {
            const active = preset?.label === p.label
            return (
              <button key={p.label} onClick={() => pickPreset(p)}
                className={`rounded-xl border py-2.5 text-[13px] font-semibold transition-colors ${active ? 'border-jade/40 bg-jade/12 text-jade' : 'border-line bg-white/[0.03] text-fg-2'}`}>
                {p.mins ? `${p.mins}m` : 'Custom'}
              </button>
            )
          })}
        </div>

        {preset?.mins === null && (
          <div className="mb-4 flex items-center gap-3">
            <label className="text-sm text-fg-2" htmlFor="f-mins">Minutes</label>
            <input id="f-mins" type="number" inputMode="numeric" min="1" max="180" value={customMins}
              onChange={(e) => { const v = Math.max(1, Math.min(180, parseInt(e.target.value) || 1)); setCustomMins(v); setTimeLeft(v * 60); setEndAt(null) }}
              className="field num w-24 py-2 text-center" />
          </div>
        )}

        <div className="flex gap-2">
          <button onClick={toggle} disabled={!preset} className={`btn flex-1 ${running ? 'btn-ghost' : 'btn-primary'}`}>
            {!preset ? 'Pick a timer' : running ? 'Pause' : finished ? 'Go again' : timeLeft < totalSecs ? 'Resume' : 'Start'}
          </button>
          {preset && <button onClick={reset} className="btn btn-ghost">Reset</button>}
        </div>
      </section>

      <section className="card rise p-5" style={{ animationDelay: '100ms' }}>
        <h2 className="mb-3 text-sm font-semibold">Soundscape</h2>
        <div className="mb-4 flex flex-wrap gap-2">
          {SOUNDS.map((s) => {
            const active = !customId && sound.id === s.id
            return (
              <button key={s.id} onClick={() => { setSound(s); setCustomId('') }}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors ${active ? 'border-jade/40 bg-jade/12 text-jade' : 'border-line text-fg-2'}`}>
                <Icon name={s.icon} size={13} strokeWidth={2} /> {s.label}
              </button>
            )
          })}
          {customId && <span className="chip chip-jade h-auto px-3 py-1.5"><Icon name="music" size={13} /> Custom</span>}
        </div>
        <div className="mb-3 overflow-hidden rounded-2xl border border-line">
          <iframe key={videoId} width="100%" height="150"
            src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&color=white`}
            title="Soundscape" frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen />
        </div>
        <div className="flex gap-2">
          <input type="url" placeholder="Paste a YouTube link" value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && applyUrl()}
            className="field py-2.5 text-sm" />
          <button onClick={applyUrl} className="btn btn-ghost px-4 text-sm">Use</button>
        </div>
      </section>
    </Screen>
  )
}
