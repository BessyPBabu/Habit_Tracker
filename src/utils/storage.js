const GOALS_KEY       = 'ht_goals'
const HABITS_KEY      = 'ht_habits'
const COMPLETIONS_KEY = 'ht_completions'

// ── Goals ────────────────────────────────────────────────────────────
export const getGoals  = () => { try { return JSON.parse(localStorage.getItem(GOALS_KEY) || '[]') } catch { return [] } }
export const saveGoals = (g) => localStorage.setItem(GOALS_KEY, JSON.stringify(g))

// ── Habits ───────────────────────────────────────────────────────────
const DEFAULT_HABITS = [
  { id: '1', name: 'Wake up',       icon: '🌅', description: 'Rise early — set the tone for the day.',                         targetTime: '05:30 AM', targetHours: 0   },
  { id: '2', name: 'Jogging',       icon: '🏃', description: 'Morning run — energize your body and clear your mind.',          targetTime: '06:00 AM', targetHours: 0.5 },
  { id: '3', name: 'Breakfast',     icon: '🍳', description: 'Fuel your brain before study. Never skip.',                      targetTime: '07:00 AM', targetHours: 0.5 },
  { id: '4', name: 'Study / Code',  icon: '💻', description: 'Learn to code. Build projects. Get 10 LPA.',                     targetTime: '08:00 AM', targetHours: 4   },
  { id: '5', name: 'Meditation',    icon: '🧘', description: 'Calm the ADHD mind. Reset anxiety. Stay present.',               targetTime: '01:00 PM', targetHours: 0.5 },
  { id: '6', name: 'Bible reading', icon: '📖', description: 'Ground yourself in faith and gratitude daily.',                  targetTime: '08:00 PM', targetHours: 0.5 },
]

export const getHabits = () => {
  try {
    const s = localStorage.getItem(HABITS_KEY)
    if (s) return JSON.parse(s)
    saveHabits(DEFAULT_HABITS)
    return DEFAULT_HABITS
  } catch { return DEFAULT_HABITS }
}
export const saveHabits = (h) => localStorage.setItem(HABITS_KEY, JSON.stringify(h))

// ── Completions ──────────────────────────────────────────────────────
// Shape: { "2026-04-23": { "1": { done: true, hours: 4 }, ... }, ... }
export const getCompletions  = () => { try { return JSON.parse(localStorage.getItem(COMPLETIONS_KEY) || '{}') } catch { return {} } }
export const saveCompletions = (c) => localStorage.setItem(COMPLETIONS_KEY, JSON.stringify(c))

// ── Util ─────────────────────────────────────────────────────────────
export const todayStr = () => new Date().toISOString().split('T')[0]
