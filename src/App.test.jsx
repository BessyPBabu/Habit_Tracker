import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'

import { getGoals, getHabits, saveGoals, saveHabits, saveCompletions, getCompletions, todayStr, migrate, UNSORTED_TITLE } from './utils/storage'
import { toKey, addDays, diffDays, parseTime, to24h, formatTime } from './lib/dates'
import * as store from './lib/store'
import { currentStreak, bestStreak, habitStats, goalStats } from './lib/stats'
import { mergeData } from './lib/merge'
import { notifId } from './lib/reminders'
import { Icon, EMOJI_TO_ICON, ICON_OPTIONS } from './components/Icons'
import StreakGrid, { buildCells } from './components/StreakGrid'
import { AppRoutes } from './App'

const renderAt = (path) => render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>)
const tick = (dates, hid) => Object.fromEntries(dates.map((d) => [d, { [hid]: { done: true, hours: 1 } }]))

beforeEach(() => {
  localStorage.clear()
  store.reloadFromStorage()
})
afterEach(() => vi.useRealTimers())

// ── Dates ────────────────────────────────────────────────────────────
describe('dates', () => {
  it('uses the local calendar day, not UTC', () => {
    // 1:30 AM local time must stay on the same day (the old bug moved it to the day before in India).
    expect(toKey(new Date(2026, 11, 17, 1, 30))).toBe('2026-12-17')
    expect(todayStr()).toBe(toKey(new Date()))
  })
  it('adds and diffs days across months and years', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    expect(diffDays('2026-12-25', '2027-01-04')).toBe(10)
  })
  it('parses old 12h and new 24h times', () => {
    expect(parseTime('07:05 AM')).toEqual({ h: 7, min: 5 })
    expect(parseTime('12:00 am')).toEqual({ h: 0, min: 0 })
    expect(parseTime('12:30 PM')).toEqual({ h: 12, min: 30 })
    expect(parseTime('18:45')).toEqual({ h: 18, min: 45 })
    expect(parseTime('25:00')).toBeNull()
    expect(parseTime('nope')).toBeNull()
    expect(to24h('6:00 PM')).toBe('18:00')
    expect(formatTime('18:00')).toBe('6:00 PM')
  })
})

// ── Migration ───────────────────────────────────────────────────────
describe('migration of old data', () => {
  it('puts goal-less habits into an "Unsorted habits" goal and keeps their history', () => {
    const out = migrate({
      goals: [{ id: '1', title: 'Job', days: 30, createdAt: '2026-11-01T10:00:00.000Z' }],
      habits: [{ id: 'h1', name: 'Code', icon: '💻', targetTime: '08:00 AM', targetHours: 2 }],
      completions: tick(['2026-11-05', '2026-11-06'], 'h1'),
    })
    expect(out.goals).toHaveLength(2)
    const unsorted = out.goals.find((g) => g.title === UNSORTED_TITLE)
    expect(out.habits[0].goalId).toBe(unsorted.id)
    expect(out.habits[0].startDate).toBe('2026-11-05')
    expect(out.habits[0].targetTime).toBe('08:00')
    expect(unsorted.startDate).toBe('2026-11-05')
    expect(out.goals[0].startDate).toMatch(/^2026-11-0[12]$/)
  })
  it('runs automatically on load and only once', () => {
    saveHabits([{ id: 'h1', name: 'Read', targetTime: '9:00 PM' }])
    store.reloadFromStorage()
    const s = store.getState()
    expect(s.habits[0].goalId).toBeTruthy()
    expect(s.goals).toHaveLength(1)
    store.reloadFromStorage()
    expect(store.getState().goals).toHaveLength(1)
  })
  it('survives corrupted storage', () => {
    localStorage.setItem('ht_goals', '{oops')
    expect(getGoals()).toEqual([])
    store.reloadFromStorage()
    expect(store.getState().goals).toEqual([])
  })
})

// ── Streaks & goal rate ─────────────────────────────────────────────
describe('streaks', () => {
  const today = '2026-12-17'
  it('counts back from today, and from yesterday if today is not ticked yet', () => {
    const c = tick(['2026-12-14', '2026-12-15', '2026-12-16'], 'h')
    expect(currentStreak('h', c, today)).toBe(3)
    c[today] = { h: { done: true } }
    expect(currentStreak('h', c, today)).toBe(4)
    expect(currentStreak('h', tick(['2026-12-15'], 'h'), today)).toBe(0)
  })
  it('ignores un-ticked entries and finds the best run', () => {
    const c = tick(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-10'], 'h')
    c['2026-12-02'].h = { done: false }
    expect(bestStreak('h', c)).toBe(1)
    expect(bestStreak('h', tick(['2026-12-30', '2026-12-31', '2027-01-01'], 'h'))).toBe(3)
  })
  it('habit stats do not count today as missed before it ends', () => {
    const st = habitStats({ id: 'h', startDate: '2026-12-15' }, tick(['2026-12-15'], 'h'), today)
    expect(st).toMatchObject({ done: 1, missed: 1, current: 0 })
  })
})

describe('goal achievement rate', () => {
  const goal = { id: 'g', startDate: '2026-12-01', days: 10 } // Dec 1–10
  it('is based on habit check-ins, not days passed', () => {
    const habits = [{ id: 'a', startDate: '2026-12-01' }, { id: 'b', startDate: '2026-12-01' }]
    // Halfway through the goal with nothing done → 0%, not 50%.
    expect(goalStats(goal, habits, {}, '2026-12-05').achieved).toBe(0)
    const c = { ...tick(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'], 'a') }
    const st = goalStats(goal, habits, c, '2026-12-05')
    expect(st.required).toBe(20)
    expect(st.done).toBe(5)
    expect(st.achieved).toBeCloseTo(0.25)
    expect(st.consistency).toBeCloseTo(5 / 9) // today for "b" not due yet
    expect(st.daysLeft).toBe(5)
  })
  it('counts a habit only from the day it was added', () => {
    const st = goalStats(goal, [{ id: 'a', startDate: '2026-12-06' }], tick(['2026-12-06'], 'a'), '2026-12-06')
    expect(st.required).toBe(5)
    expect(st.achieved).toBeCloseTo(0.2)
    expect(st.consistency).toBe(1)
  })
  it('ignores check-ins outside the goal window', () => {
    const st = goalStats(goal, [{ id: 'a', startDate: '2026-11-01' }], tick(['2026-11-30', '2026-12-11'], 'a'), '2026-12-20')
    expect(st.done).toBe(0)
    expect(st.ended).toBe(true)
  })
})

// ── Store actions ───────────────────────────────────────────────────
describe('store', () => {
  it('links habits to goals and deleting a goal removes its habits', () => {
    const g = store.addGoal({ title: 'Fit', days: 30 })
    const h = store.addHabit({ name: 'Run', goalId: g.id })
    expect(store.habitsOfGoal(store.getState(), g.id).map((x) => x.id)).toEqual([h.id])
    store.deleteGoal(g.id)
    expect(store.liveGoals(store.getState())).toHaveLength(0)
    expect(store.liveHabits(store.getState())).toHaveLength(0)
    expect(getHabits().find((x) => x.id === h.id).deleted).toBe(true)
  })
  it('toggles today and remembers the un-tick for sync', () => {
    const g = store.addGoal({ title: 'G' })
    const h = store.addHabit({ name: 'H', goalId: g.id, targetHours: 2 })
    expect(store.toggleDone(h.id)).toBe(true)
    expect(getCompletions()[todayStr()][h.id]).toMatchObject({ done: true, hours: 2 })
    expect(store.toggleDone(h.id)).toBe(false)
    expect(getCompletions()[todayStr()][h.id].done).toBe(false)
  })
  it('reorders habits', () => {
    const g = store.addGoal({ title: 'G' })
    const a = store.addHabit({ name: 'A', goalId: g.id })
    const b = store.addHabit({ name: 'B', goalId: g.id })
    store.moveHabit(b.id, -1)
    expect(store.liveHabits(store.getState()).map((x) => x.id)).toEqual([b.id, a.id])
  })
  it('imports a backup and rejects junk', () => {
    expect(() => store.importData({ nope: 1 })).toThrow()
    store.importData({ goals: [{ id: 'g', title: 'X', days: 5, startDate: '2026-12-01' }], habits: [], completions: {} })
    expect(store.liveGoals(store.getState())[0].title).toBe('X')
  })
})

// ── Sync merge ──────────────────────────────────────────────────────
describe('cloud merge', () => {
  it('keeps the newest version of each item and respects deletions', () => {
    const local = {
      goals: [{ id: 'g', title: 'Old', updatedAt: 1 }],
      habits: [{ id: 'h', name: 'H', updatedAt: 5, deleted: true }],
      completions: { '2026-12-01': { h: { done: true, updatedAt: 1 } } },
    }
    const remote = {
      goals: [{ id: 'g', title: 'New', updatedAt: 2 }, { id: 'g2', title: 'Other', updatedAt: 1 }],
      habits: [{ id: 'h', name: 'H', updatedAt: 3 }],
      completions: { '2026-12-01': { h: { done: false, updatedAt: 2 } }, '2026-12-02': { h: { done: true, updatedAt: 1 } } },
    }
    const m = mergeData(local, remote)
    expect(m.goals.find((g) => g.id === 'g').title).toBe('New')
    expect(m.goals).toHaveLength(2)
    expect(m.habits[0].deleted).toBe(true)
    expect(m.completions['2026-12-01'].h.done).toBe(false)
    expect(m.completions['2026-12-02'].h.done).toBe(true)
    expect(mergeData(local, null)).toBe(local)
  })
  it('gives every habit a stable notification id', () => {
    expect(notifId('abc')).toBe(notifId('abc'))
    expect(notifId('abc')).not.toBe(notifId('abd'))
    expect(notifId('x')).toBeGreaterThan(0)
  })
})

// ── Icons ───────────────────────────────────────────────────────────
describe('icons', () => {
  it('every picker icon renders a distinct path', () => {
    const ds = ICON_OPTIONS.map(({ key }) => {
      const { container } = render(<Icon name={key} />)
      return container.querySelector('path').getAttribute('d')
    })
    expect(new Set(ds).size).toBe(ds.length)
  })
  it('maps legacy emoji icons', () => {
    expect(EMOJI_TO_ICON['💻']).toBe('code')
  })
})

// ── Heatmap ─────────────────────────────────────────────────────────
describe('streak heatmap', () => {
  it('rolls with today instead of stopping at Dec 31 2026', () => {
    const cols = buildCells({ habitId: 'h', completions: tick(['2027-03-09'], 'h'), startDate: '2027-03-01', today: '2027-03-10', weeks: 4 })
    const cells = cols.flat()
    expect(cells).toHaveLength(28)
    expect(cells.find((c) => c.date === '2027-03-10').type).toBe('today')
    expect(cells.find((c) => c.date === '2027-03-09').type).toBe('done')
    expect(cells.find((c) => c.date === '2027-03-08').type).toBe('missed')
    expect(cells.find((c) => c.date === '2027-02-28').type).toBe('before')
    expect(cells.find((c) => c.date === '2027-03-11').type).toBe('future')
  })
  it('renders', () => {
    const { container } = render(<StreakGrid habitId="h" completions={{}} />)
    expect(container.querySelectorAll('[data-date]')).toHaveLength(17 * 7)
  })
})

// ── Screens ─────────────────────────────────────────────────────────
describe('screens', () => {
  it('Home asks for a first goal when empty', () => {
    renderAt('/')
    expect(screen.getByText('Start with a goal')).toBeInTheDocument()
  })

  it('creating a goal then a habit links them, and Today groups by goal', async () => {
    const user = userEvent.setup()
    renderAt('/habits')
    await user.click(screen.getByRole('button', { name: 'Create a goal' }))
    await user.type(screen.getByLabelText('What are you working towards?'), 'Get fit')
    await user.click(screen.getByRole('button', { name: 'Create goal' }))
    await user.click(screen.getByRole('button', { name: 'Add a habit' }))
    await user.type(screen.getByLabelText('Habit'), 'Morning run')
    await user.click(screen.getByRole('button', { name: 'Run' }))
    await user.click(screen.getByRole('button', { name: 'Add habit' }))

    const goal = getGoals().find((g) => !g.deleted)
    const habit = getHabits()[0]
    expect(habit).toMatchObject({ name: 'Morning run', icon: 'run', goalId: goal.id })
    expect(screen.getByText('Morning run')).toBeInTheDocument()
  })

  it('Today shows habits under their goal and ticking updates the streak chip', async () => {
    const user = userEvent.setup()
    const g = store.addGoal({ title: 'Career' })
    store.addHabit({ name: 'Code', goalId: g.id })
    renderAt('/today')
    expect(screen.getByText('Career')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Mark done' }))
    expect(screen.getByRole('button', { name: 'Mark not done' })).toBeInTheDocument()
    expect(screen.getByTitle('1-day streak')).toBeInTheDocument()
  })

  it('goal page shows achievement from check-ins', () => {
    const g = store.addGoal({ title: 'Read more', days: 10 })
    const h = store.addHabit({ name: 'Read', goalId: g.id })
    act(() => { store.toggleDone(h.id) })
    renderAt(`/goal/${g.id}`)
    expect(screen.getByText('Read more')).toBeInTheDocument()
    expect(screen.getByText('achieved').previousSibling.textContent).toBe('10%')
  })

  it('deleting a habit asks first', async () => {
    const user = userEvent.setup()
    const g = store.addGoal({ title: 'G' })
    store.addHabit({ name: 'Stretch', goalId: g.id })
    renderAt('/habits')
    await user.click(screen.getByRole('button', { name: 'Delete Stretch' }))
    expect(store.liveHabits(store.getState())).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(store.liveHabits(store.getState())).toHaveLength(0)
  })

  it('Me page works without cloud configured', () => {
    renderAt('/me')
    expect(screen.getByText(/Not set up in this build yet/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Export/ }))
  })
})

// keep old helpers exported for anything still importing them
it('legacy storage helpers still round-trip', () => {
  saveGoals([{ id: '1' }]); saveCompletions({ a: 1 })
  expect(getGoals()).toEqual([{ id: '1' }])
})
