import { useEffect, useRef } from 'react'
import { getHabits, todayStr } from '../utils/storage'

const NOTIFIED_KEY = 'ht_notified'

const getNotified = () => {
  try { return JSON.parse(localStorage.getItem(NOTIFIED_KEY) || '{}') } catch { return {} }
}
const saveNotified = n => localStorage.setItem(NOTIFIED_KEY, JSON.stringify(n))

// Exported for unit testing.
export function parseTime(str) {
  const m = str?.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (!m) return null
  let h = parseInt(m[1], 10)
  const min = parseInt(m[2], 10)
  const ap = m[3].toUpperCase()
  if (ap === 'PM' && h !== 12) h += 12
  if (ap === 'AM' && h === 12) h = 0
  return { h, min }
}

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    ;[880, 1046].forEach((freq, i) => {
      setTimeout(() => {
        const o = ctx.createOscillator(), g = ctx.createGain()
        o.connect(g); g.connect(ctx.destination)
        o.type = 'sine'; o.frequency.value = freq
        g.gain.setValueAtTime(0.001, ctx.currentTime)
        g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02)
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6)
        o.start(); o.stop(ctx.currentTime + 0.6)
      }, i * 250)
    })
  } catch {}
}

export default function useHabitNotifications() {
  const started = useRef(false)

  useEffect(() => {
    if (typeof Notification === 'undefined' || started.current) return
    started.current = true

    const check = () => {
      const habits = getHabits()
      if (!habits.length) return
      const now = new Date()
      const date = todayStr()
      let notified = getNotified()
      if (notified.date !== date) notified = { date, ids: [] }

      habits.forEach(h => {
        const t = parseTime(h.targetTime)
        if (!t || now.getHours() !== t.h || now.getMinutes() !== t.min) return
        if (notified.ids.includes(h.id)) return

        notified.ids.push(h.id)
        saveNotified(notified)
        playChime()
        if (Notification.permission === 'granted') {
          const n = new Notification(`Time for: ${h.name}`, {
            body: h.description || `It's ${h.targetTime} — time to start.`,
            tag: `habit-${h.id}-${date}`,
          })
          n.onclick = () => window.focus()
        }
      })
    }

    check()
    const iv = setInterval(check, 20000) // 20s poll, minute-precision match
    return () => clearInterval(iv)
  }, [])
}