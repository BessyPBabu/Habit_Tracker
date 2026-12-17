// App state: one in-memory snapshot, saved to localStorage on every change.
// Deleted goals/habits are kept as "tombstones" (deleted: true) so cloud sync
// can tell a deletion apart from "never existed on this phone".
import { useSyncExternalStore } from 'react'
import { loadAll, saveAll, newId } from '../utils/storage'
import { todayKey } from './dates'

let state = loadAll()
const listeners = new Set()
const changeHooks = new Set()

export const getState = () => state
export const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
// Called after local edits (not after a sync replaces data). Used by sync + reminders.
export const onLocalChange = (fn) => { changeHooks.add(fn); return () => changeHooks.delete(fn) }

function commit(next, { local = true } = {}) {
  state = next
  saveAll(next)
  listeners.forEach((f) => f())
  if (local) changeHooks.forEach((f) => f(next))
}

export const replaceState = (next) => commit(next, { local: false })
// Test helper: re-read localStorage.
export const reloadFromStorage = () => { state = loadAll(); listeners.forEach((f) => f()) }

export function useStore() {
  return useSyncExternalStore(subscribe, getState, getState)
}

// ── Selectors ────────────────────────────────────────────────────────
export const liveGoals = (s) => s.goals.filter((g) => !g.deleted)
export const liveHabits = (s) =>
  s.habits.filter((h) => !h.deleted).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
export const habitsOfGoal = (s, goalId) => liveHabits(s).filter((h) => h.goalId === goalId)
export const isDone = (completions, date, habitId) => !!completions[date]?.[habitId]?.done

// ── Goals ────────────────────────────────────────────────────────────
export function addGoal(fields) {
  const now = Date.now()
  const goal = {
    id: newId(), title: '', description: '', routine: '', startDate: todayKey(),
    ...fields,
    days: Math.max(1, Number(fields.days) || 30),
    createdAt: new Date().toISOString(), updatedAt: now,
  }
  commit({ ...state, goals: [...state.goals, goal] })
  return goal
}

export function updateGoal(id, fields) {
  const now = Date.now()
  commit({
    ...state,
    goals: state.goals.map((g) => g.id === id
      ? { ...g, ...fields, ...(fields.days != null && { days: Math.max(1, Number(fields.days) || 1) }), updatedAt: now }
      : g),
  })
}

// Deleting a goal deletes its habits too (each habit must belong to a goal).
export function deleteGoal(id) {
  const now = Date.now()
  commit({
    ...state,
    goals: state.goals.map((g) => g.id === id ? { id, deleted: true, updatedAt: now } : g),
    habits: state.habits.map((h) => h.goalId === id && !h.deleted ? { ...h, deleted: true, updatedAt: now } : h),
  })
}

// ── Habits ───────────────────────────────────────────────────────────
export function addHabit(fields) {
  const now = Date.now()
  const maxOrder = Math.max(-1, ...state.habits.map((h) => h.order ?? 0))
  const habit = {
    id: newId(), name: '', icon: 'leaf', description: '', targetTime: '',
    startDate: todayKey(),
    ...fields,
    targetHours: Number(fields.targetHours) || 0,
    order: maxOrder + 1, createdAt: new Date().toISOString(), updatedAt: now,
  }
  commit({ ...state, habits: [...state.habits, habit] })
  return habit
}

export function updateHabit(id, fields) {
  const now = Date.now()
  commit({
    ...state,
    habits: state.habits.map((h) => h.id === id
      ? { ...h, ...fields, ...(fields.targetHours != null && { targetHours: Number(fields.targetHours) || 0 }), updatedAt: now }
      : h),
  })
}

export function deleteHabit(id) {
  const now = Date.now()
  commit({
    ...state,
    habits: state.habits.map((h) => h.id === id ? { ...h, deleted: true, updatedAt: now } : h),
  })
}

// Move a habit up (-1) or down (+1) within the full ordered list.
export function moveHabit(id, dir) {
  const list = liveHabits(state)
  const i = list.findIndex((h) => h.id === id)
  const j = i + dir
  if (i < 0 || j < 0 || j >= list.length) return
  const a = list[i], b = list[j]
  const now = Date.now()
  commit({
    ...state,
    habits: state.habits.map((h) =>
      h.id === a.id ? { ...h, order: b.order, updatedAt: now }
        : h.id === b.id ? { ...h, order: a.order, updatedAt: now } : h),
  })
}

// ── Completions ──────────────────────────────────────────────────────
// A ticked-off entry is { done: true, hours, updatedAt }. Un-ticking keeps
// { done: false, updatedAt } so the change syncs to other devices.
export function toggleDone(habitId, date = todayKey()) {
  const habit = state.habits.find((h) => h.id === habitId)
  const day = { ...(state.completions[date] || {}) }
  const cur = day[habitId]
  day[habitId] = cur?.done
    ? { done: false, hours: 0, updatedAt: Date.now() }
    : { done: true, hours: cur?.hours || habit?.targetHours || 0, updatedAt: Date.now() }
  commit({ ...state, completions: { ...state.completions, [date]: day } })
  return day[habitId].done
}

export function setHours(habitId, hours, date = todayKey()) {
  const v = Math.max(0, Math.min(24, parseFloat(hours) || 0))
  const day = { ...(state.completions[date] || {}) }
  const cur = day[habitId] || { done: false }
  day[habitId] = { ...cur, hours: v, updatedAt: Date.now() }
  commit({ ...state, completions: { ...state.completions, [date]: day } })
}

// ── Backup ───────────────────────────────────────────────────────────
export const exportData = () => ({ app: 'ForMeWithLove', version: 2, exportedAt: new Date().toISOString(), ...state })

export function importData(json) {
  if (!json || !Array.isArray(json.goals) || !Array.isArray(json.habits) || typeof json.completions !== 'object') {
    throw new Error('This file is not a ForMeWithLove backup.')
  }
  const { goals, habits, completions } = json
  commit({ goals, habits, completions })
  // Re-run migration in case the backup came from the old app.
  reloadFromStorage()
}
