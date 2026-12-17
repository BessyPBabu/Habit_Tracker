// Raw persistence in localStorage + one-time migration of old data.
import { toKey, todayKey, to24h } from '../lib/dates'

const GOALS_KEY = 'ht_goals'
const HABITS_KEY = 'ht_habits'
const COMPLETIONS_KEY = 'ht_completions'
const SCHEMA_KEY = 'ht_schema'
export const SCHEMA_VERSION = 2

const read = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return v ?? fallback
  } catch {
    return fallback
  }
}
const write = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage full or blocked */ }
}

export const getGoals = () => { const v = read(GOALS_KEY, []); return Array.isArray(v) ? v : [] }
export const saveGoals = (g) => write(GOALS_KEY, g)
export const getHabits = () => { const v = read(HABITS_KEY, []); return Array.isArray(v) ? v : [] }
export const saveHabits = (h) => write(HABITS_KEY, h)
export const getCompletions = () => { const v = read(COMPLETIONS_KEY, {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {} }
export const saveCompletions = (c) => write(COMPLETIONS_KEY, c)

// Kept for older imports; now uses the phone's local date, not UTC.
export const todayStr = todayKey

export const newId = () =>
  (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

export const UNSORTED_TITLE = 'Unsorted habits'

// Brings data saved by the old app up to the current shape:
// - goals get a startDate
// - every habit gets a goalId (old habits go into an "Unsorted habits" goal)
// - habits get a startDate (their first tick, or today)
// - times move to 24h "HH:MM"
export function migrate({ goals, habits, completions }) {
  const now = Date.now()
  const today = todayKey()

  const firstTick = {}
  Object.keys(completions).sort().forEach((date) => {
    Object.entries(completions[date] || {}).forEach(([hid, v]) => {
      if (v?.done && !firstTick[hid]) firstTick[hid] = date
    })
  })

  const outGoals = goals.map((g) => ({
    description: '', routine: '',
    ...g,
    id: String(g.id),
    days: Math.max(1, Number(g.days) || 30),
    startDate: g.startDate || (g.createdAt ? toKey(new Date(g.createdAt)) : today),
    updatedAt: g.updatedAt || now,
  }))

  const goalIds = new Set(outGoals.filter((g) => !g.deleted).map((g) => g.id))
  const orphans = habits.filter((h) => !h.deleted && !goalIds.has(String(h.goalId)))
  let unsortedId = null
  if (orphans.length) {
    const starts = orphans.map((h) => h.startDate || firstTick[h.id] || today).sort()
    unsortedId = newId()
    outGoals.push({
      id: unsortedId, title: UNSORTED_TITLE, description: 'Move these habits into a real goal.',
      routine: '', days: 90, startDate: starts[0], createdAt: new Date().toISOString(), updatedAt: now,
    })
  }

  const outHabits = habits.map((h, i) => ({
    description: '',
    ...h,
    id: String(h.id),
    goalId: goalIds.has(String(h.goalId)) ? String(h.goalId) : (h.deleted ? String(h.goalId ?? '') : unsortedId),
    targetTime: to24h(h.targetTime),
    targetHours: Number(h.targetHours) || 0,
    order: typeof h.order === 'number' ? h.order : i,
    startDate: h.startDate || firstTick[h.id] || today,
    updatedAt: h.updatedAt || now,
  }))

  return { goals: outGoals, habits: outHabits, completions }
}

export function loadAll() {
  const raw = { goals: getGoals(), habits: getHabits(), completions: getCompletions() }
  const version = read(SCHEMA_KEY, 1)
  const needs = version < SCHEMA_VERSION ||
    raw.habits.some((h) => !h.goalId || !h.startDate) ||
    raw.goals.some((g) => !g.startDate)
  if (!needs) return raw
  const data = migrate(raw)
  saveAll(data)
  return data
}

export function saveAll({ goals, habits, completions }) {
  saveGoals(goals)
  saveHabits(habits)
  saveCompletions(completions)
  write(SCHEMA_KEY, SCHEMA_VERSION)
}
