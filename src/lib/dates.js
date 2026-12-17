// Local-calendar date helpers.
// Dates are stored as 'YYYY-MM-DD' strings in the phone's own timezone.
// (The old code used toISOString(), which is UTC: in India a habit ticked
// between 12:00 and 5:30 AM was saved on the previous day.)

const pad = (n) => String(n).padStart(2, '0')

export const toKey = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const fromKey = (key) => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const todayKey = () => toKey(new Date())

export const addDays = (key, n) => {
  const d = fromKey(key)
  d.setDate(d.getDate() + n)
  return toKey(d)
}

// Whole days from a to b (b - a). Rounded so DST shifts don't matter.
export const diffDays = (a, b) => Math.round((fromKey(b) - fromKey(a)) / 86400000)

export const maxKey = (a, b) => (a > b ? a : b)
export const minKey = (a, b) => (a < b ? a : b)

export const formatLong = (key) =>
  fromKey(key).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

export const formatShort = (key) =>
  fromKey(key).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

// ── Times ────────────────────────────────────────────────────────────
// Accepts "07:30" (24h, what new habits store) or "7:30 AM" (old format).
export function parseTime(str) {
  if (!str) return null
  const s = String(str).trim()
  let m = s.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (m) {
    let h = parseInt(m[1], 10)
    const min = parseInt(m[2], 10)
    const ap = m[3].toUpperCase()
    if (h > 12 || min > 59) return null
    if (ap === 'PM' && h !== 12) h += 12
    if (ap === 'AM' && h === 12) h = 0
    return { h, min }
  }
  m = s.match(/^(\d{1,2}):(\d{2})$/)
  if (m) {
    const h = parseInt(m[1], 10)
    const min = parseInt(m[2], 10)
    if (h > 23 || min > 59) return null
    return { h, min }
  }
  return null
}

export const to24h = (str) => {
  const t = parseTime(str)
  return t ? `${pad(t.h)}:${pad(t.min)}` : ''
}

export const formatTime = (str) => {
  const t = parseTime(str)
  if (!t) return ''
  const ap = t.h >= 12 ? 'PM' : 'AM'
  const h = t.h % 12 === 0 ? 12 : t.h % 12
  return `${h}:${pad(t.min)} ${ap}`
}
