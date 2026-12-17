import { addDays, diffDays, maxKey, minKey, todayKey } from './dates'
import { isDone } from './store'

// Current streak: consecutive done days ending today. If today isn't ticked
// yet the streak still counts from yesterday (it isn't broken until the day ends).
export function currentStreak(habitId, completions, today = todayKey()) {
  let d = isDone(completions, today, habitId) ? today : addDays(today, -1)
  let n = 0
  while (isDone(completions, d, habitId)) { n++; d = addDays(d, -1) }
  return n
}

export function doneDates(habitId, completions) {
  return Object.keys(completions).filter((d) => isDone(completions, d, habitId)).sort()
}

export function bestStreak(habitId, completions) {
  const dates = doneDates(habitId, completions)
  let best = 0, run = 0, prev = null
  for (const d of dates) {
    run = prev && diffDays(prev, d) === 1 ? run + 1 : 1
    if (run > best) best = run
    prev = d
  }
  return best
}

export function habitStats(habit, completions, today = todayKey()) {
  const start = habit.startDate || today
  const dates = doneDates(habit.id, completions).filter((d) => d >= start && d <= today)
  const daysSinceStart = Math.max(1, diffDays(start, today) + 1)
  const doneToday = isDone(completions, today, habit.id)
  // Today only counts as missed once it's over.
  const dueSoFar = doneToday ? daysSinceStart : Math.max(0, daysSinceStart - 1)
  const totalHours = dates.reduce((s, d) => s + (completions[d][habit.id].hours || 0), 0)
  return {
    current: currentStreak(habit.id, completions, today),
    best: bestStreak(habit.id, completions),
    done: dates.length,
    missed: Math.max(0, dueSoFar - dates.length),
    rate: dueSoFar ? dates.length / dueSoFar : 0,
    totalHours: +totalHours.toFixed(1),
  }
}

export const goalEnd = (goal) => addDays(goal.startDate, goal.days - 1)

// Goal achievement is based on habit check-ins, not on days passed.
//   achieved    = check-ins done ÷ check-ins needed for the whole goal
//   consistency = check-ins done ÷ check-ins that were due up to today
// Each habit counts from the later of the goal's start and the day the habit was added.
export function goalStats(goal, habits, completions, today = todayKey()) {
  const end = goalEnd(goal)
  const lastDue = minKey(today, end)
  let required = 0, due = 0, done = 0
  for (const h of habits) {
    const from = maxKey(goal.startDate, h.startDate || goal.startDate)
    if (from > end) continue
    required += diffDays(from, end) + 1
    if (from <= lastDue) {
      // today counts as due only once it's ticked or over
      const dueEnd = lastDue === today && !isDone(completions, today, h.id) ? addDays(today, -1) : lastDue
      if (from <= dueEnd) due += diffDays(from, dueEnd) + 1
      let d = from
      while (d <= lastDue) { if (isDone(completions, d, h.id)) done++; d = addDays(d, 1) }
    }
  }
  const started = today >= goal.startDate
  return {
    required, due, done,
    achieved: required ? Math.min(1, done / required) : 0,
    consistency: due ? Math.min(1, done / due) : (done ? 1 : 0),
    daysLeft: started ? Math.max(0, diffDays(today, end)) : goal.days,
    dayNumber: started ? Math.min(goal.days, diffDays(goal.startDate, today) + 1) : 0,
    ended: today > end,
    started,
    end,
  }
}

export const pct = (x) => Math.round(x * 100)
