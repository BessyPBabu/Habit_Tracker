const GOALS_KEY       = 'ht_goals'
const HABITS_KEY      = 'ht_habits'
const COMPLETIONS_KEY = 'ht_completions'

// ── Goals ────────────────────────────────────────────────────────────
export const getGoals  = () => {
  try {
    return JSON.parse(localStorage.getItem(GOALS_KEY) || '[]')
  } catch {
    return []
  }
}
export const saveGoals = (g) => localStorage.setItem(GOALS_KEY, JSON.stringify(g))

// ── Habits ───────────────────────────────────────────────────────────
export const getHabits = () => {
  try {
    return JSON.parse(localStorage.getItem(HABITS_KEY) || '[]')
  } catch {
    return []
  }
}
export const saveHabits = (h) => localStorage.setItem(HABITS_KEY, JSON.stringify(h))

// ── Completions ──────────────────────────────────────────────────────

export const getCompletions  = () => {
  try {
    return JSON.parse(localStorage.getItem(COMPLETIONS_KEY) || '{}')
  } catch {
    return {}
  }
}
export const saveCompletions = (c) => localStorage.setItem(COMPLETIONS_KEY, JSON.stringify(c))

// ── Util ─────────────────────────────────────────────────────────────
export const todayStr = () => new Date().toISOString().split('T')[0]