// Daily habit reminders.
// - In the Android app: real scheduled notifications (fire even when the app is closed).
// - In a browser: a light check every 20s while the app is open.
import { getState, liveHabits, subscribe } from './store'
import { parseTime, todayKey } from './dates'
import { isNative } from './native'

const CHANNEL = 'habit-reminders'

// Stable positive 31-bit id per habit, needed by the Android scheduler.
export const notifId = (habitId) => {
  let h = 0
  for (const c of String(habitId)) h = (h * 31 + c.charCodeAt(0)) | 0
  return Math.abs(h) % 2147483647 || 1
}

async function nativePlugin() {
  const { LocalNotifications } = await import('@capacitor/local-notifications')
  return LocalNotifications
}

export async function reminderPermission() {
  if (isNative()) {
    try { return (await (await nativePlugin()).checkPermissions()).display } catch { return 'denied' }
  }
  return typeof Notification === 'undefined' ? 'unsupported' : Notification.permission
}

export async function requestReminderPermission() {
  if (isNative()) {
    const LN = await nativePlugin()
    const r = await LN.requestPermissions()
    if (r.display === 'granted') await scheduleNative()
    return r.display
  }
  if (typeof Notification === 'undefined') return 'unsupported'
  return Notification.requestPermission()
}

export async function scheduleNative() {
  const LN = await nativePlugin()
  if ((await LN.checkPermissions()).display !== 'granted') return
  try {
    await LN.createChannel({ id: CHANNEL, name: 'Habit reminders', importance: 4, vibration: true })
  } catch { /* channels only exist on Android 8+ */ }
  const pending = await LN.getPending()
  if (pending.notifications.length) await LN.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) })
  const list = liveHabits(getState())
    .map((h) => ({ h, t: parseTime(h.targetTime) }))
    .filter((x) => x.t)
    .map(({ h, t }) => ({
      id: notifId(h.id),
      title: h.name,
      body: h.description || 'Time to show up. Keep your streak alive.',
      channelId: CHANNEL,
      schedule: { on: { hour: t.h, minute: t.min }, allowWhileIdle: true },
      extra: { habitId: h.id },
    }))
  if (list.length) await LN.schedule({ notifications: list })
}

// ── Browser fallback ─────────────────────────────────────────────────
const NOTIFIED_KEY = 'ht_notified'
function webCheck() {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
  const now = new Date()
  const date = todayKey()
  let notified
  try { notified = JSON.parse(localStorage.getItem(NOTIFIED_KEY)) || {} } catch { notified = {} }
  if (notified.date !== date) notified = { date, ids: [] }
  for (const h of liveHabits(getState())) {
    const t = parseTime(h.targetTime)
    if (!t || now.getHours() !== t.h || now.getMinutes() !== t.min || notified.ids.includes(h.id)) continue
    notified.ids.push(h.id)
    localStorage.setItem(NOTIFIED_KEY, JSON.stringify(notified))
    try {
      new Notification(h.name, { body: h.description || 'Time to show up. Keep your streak alive.', tag: `habit-${h.id}-${date}`, icon: '/icon-192.png' })
    } catch { /* some Android browsers only allow notifications from a service worker */ }
  }
}

export function startReminders() {
  if (isNative()) {
    // Re-schedule only when a habit's name, note or time changes (also after a cloud sync).
    let t = null, sig = null
    const resched = () => {
      const next = JSON.stringify(liveHabits(getState()).map((h) => [h.id, h.name, h.description, h.targetTime]))
      if (next === sig) return
      sig = next
      clearTimeout(t)
      t = setTimeout(() => scheduleNative().catch(() => {}), 800)
    }
    resched()
    subscribe(resched)
    return
  }
  webCheck()
  setInterval(webCheck, 20000)
}
