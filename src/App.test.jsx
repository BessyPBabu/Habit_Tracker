import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'

import {
  getGoals, saveGoals,
  getHabits, saveHabits,
  getCompletions, saveCompletions,
  todayStr,
} from './utils/storage'
import { parseTime } from './hooks/useHabitNotifications'
import { Icon, EMOJI_TO_ICON, ICON_OPTIONS } from './components/Icons'
import StreakGrid from './components/StreakGrid'
import Landing from './pages/Landing'
import Today from './pages/Today'
import Habits from './pages/Habits'

const withRouter = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>)

beforeEach(() => {
  localStorage.clear()
})

// ── storage.js ──────────────────────────────────────────────────────────

describe('storage utils', () => {
  it('returns empty defaults when nothing is stored', () => {
    expect(getGoals()).toEqual([])
    expect(getHabits()).toEqual([])
    expect(getCompletions()).toEqual({})
  })

  it('round-trips goals', () => {
    const goals = [{ id: '1', title: 'Learn React', days: 30, createdAt: new Date().toISOString() }]
    saveGoals(goals)
    expect(getGoals()).toEqual(goals)
  })

  it('round-trips habits', () => {
    const habits = [{ id: '1', name: 'Run', icon: 'run', targetTime: '06:00 AM', targetHours: 1 }]
    saveHabits(habits)
    expect(getHabits()).toEqual(habits)
  })

  it('round-trips completions', () => {
    const completions = { '2026-07-16': { '1': { done: true, hours: 1 } } }
    saveCompletions(completions)
    expect(getCompletions()).toEqual(completions)
  })

  it('gracefully falls back on corrupted JSON instead of throwing', () => {
    localStorage.setItem('ht_habits', '{not valid json')
    expect(getHabits()).toEqual([])
  })

  it('todayStr returns an ISO yyyy-mm-dd date', () => {
    expect(todayStr()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

// ── Icons.jsx ───────────────────────────────────────────────────────────

describe('Icon component', () => {
  it('renders an svg path for a known icon key', () => {
    const { container } = render(<Icon name="run" />)
    const path = container.querySelector('path')
    expect(path).toBeInTheDocument()
    expect(path.getAttribute('d')).toBeTruthy()
  })

  it('falls back to the target icon for an unrecognized key', () => {
    const { container: known }   = render(<Icon name="target" />)
    const { container: unknown } = render(<Icon name="not-a-real-icon" />)
    expect(unknown.querySelector('path').getAttribute('d'))
      .toEqual(known.querySelector('path').getAttribute('d'))
  })

  it('every ICON_OPTIONS key renders a distinct, non-empty path', () => {
    const dValues = ICON_OPTIONS.map(({ key }) => {
      const { container } = render(<Icon name={key} />)
      return container.querySelector('path').getAttribute('d')
    })
    dValues.forEach(d => expect(d).toBeTruthy())
    expect(new Set(dValues).size).toBe(dValues.length)
  })

  it('EMOJI_TO_ICON only maps legacy emoji keys, not new-style keys', () => {
    // Regression guard: new-style keys (e.g. 'run') must NOT appear as a
    // key in EMOJI_TO_ICON, or the `EMOJI_TO_ICON[x] || x || 'target'`
    // fallback pattern used across pages would silently misbehave.
    expect(EMOJI_TO_ICON['run']).toBeUndefined()
    expect(EMOJI_TO_ICON['🏃']).toBe('run')
  })
})

// ── StreakGrid.jsx (Jul–Dec 2026 range) ──────────────────────────────────

describe('StreakGrid', () => {
  it('renders exactly 184 real day cells (Jul 1 – Dec 31, 2026)', () => {
    const { container } = render(<StreakGrid habitId="1" completions={{}} />)
    const dayCells = Array.from(container.querySelectorAll('.streak-cell'))
      .filter(el => el.getAttribute('title'))
    expect(dayCells).toHaveLength(184)
  })

  it('the first real cell is 2026-07-01 and the last is 2026-12-31', () => {
    const { container } = render(<StreakGrid habitId="1" completions={{}} />)
    const dayCells = Array.from(container.querySelectorAll('.streak-cell'))
      .filter(el => el.getAttribute('title'))
    expect(dayCells[0].getAttribute('title')).toMatch(/^2026-07-01/)
    expect(dayCells[dayCells.length - 1].getAttribute('title')).toMatch(/^2026-12-31/)
  })

  it('does not render April, May, or June 2026 dates', () => {
    const { container } = render(<StreakGrid habitId="1" completions={{}} />)
    const titles = Array.from(container.querySelectorAll('.streak-cell'))
      .map(el => el.getAttribute('title'))
      .filter(Boolean)
    expect(titles.some(t => t.startsWith('2026-04'))).toBe(false)
    expect(titles.some(t => t.startsWith('2026-05'))).toBe(false)
    expect(titles.some(t => t.startsWith('2026-06'))).toBe(false)
  })

  it('marks a completed date as done', () => {
    const completions = { '2026-07-01': { '1': { done: true, hours: 1 } } }
    const { container } = render(<StreakGrid habitId="1" completions={completions} />)
    const cell = Array.from(container.querySelectorAll('.streak-cell'))
      .find(el => el.getAttribute('title')?.startsWith('2026-07-01'))
    expect(cell.getAttribute('title')).toMatch(/done/)
  })
})

// ── Regression: habit icons collapsing to the same icon ──────────────────

describe('habit icon rendering regression (Today & Landing pages)', () => {
  const seedHabits = () => saveHabits([
    { id: '1', name: 'Morning Run', icon: 'run',      description: '', targetTime: '06:00 AM', targetHours: 1 },
    { id: '2', name: 'Deep Code',   icon: 'code',      description: '', targetTime: '09:00 AM', targetHours: 2 },
    { id: '3', name: 'Meditate',    icon: 'meditate',  description: '', targetTime: '06:00 PM', targetHours: 0.5 },
  ])

  it('Today page renders a distinct icon per habit, not the same fallback icon for all', () => {
    seedHabits()
    withRouter(<Today />)
    const icons24 = Array.from(document.querySelectorAll('svg[viewBox="0 0 24 24"] path'))
      .map(p => p.getAttribute('d'))
    expect(new Set(icons24).size).toBeGreaterThan(1)
  })

  it('Landing page habit preview renders a distinct icon per habit', () => {
    seedHabits()
    withRouter(<Landing />)
    const icons24 = Array.from(document.querySelectorAll('svg[viewBox="0 0 24 24"] path'))
      .map(p => p.getAttribute('d'))
    expect(new Set(icons24).size).toBeGreaterThan(1)
  })

  it('legacy emoji-keyed habits still resolve to their mapped icon (no regression on old data)', () => {
    saveHabits([
      { id: '1', name: 'Old Run habit', icon: '🏃', description: '', targetTime: '06:00 AM', targetHours: 1 },
    ])
    withRouter(<Today />)
    expect(screen.getByText('Old Run habit')).toBeInTheDocument()
    // Should not crash and should render *some* icon path (not blank).
    const path = document.querySelector('svg[viewBox="0 0 24 24"] path')
    expect(path.getAttribute('d')).toBeTruthy()
  })
})

// ── Habits.jsx: add habit flow ────────────────────────────────────────────

describe('Habits page', () => {
  it('adding a habit persists it to storage with the chosen icon key', async () => {
    const user = userEvent.setup()
    withRouter(<Habits />)

    await user.click(screen.getByText('+ Add'))
    await user.type(screen.getByPlaceholderText('Habit name'), 'Read')
    await user.click(screen.getByText(editSaveLabel()))

    const stored = getHabits()
    expect(stored).toHaveLength(1)
    expect(stored[0].name).toBe('Read')
    expect(stored[0].icon).toBe('leaf') // EMPTY form default
  })

  it('deleting a habit removes it from storage', async () => {
    saveHabits([{ id: '1', name: 'Run', icon: 'run', description: '', targetTime: '06:00 AM', targetHours: 1 }])
    const user = userEvent.setup()
    withRouter(<Habits />)
    expect(screen.getByText('Run')).toBeInTheDocument()
    await user.click(screen.getByText('×'))
    expect(getHabits()).toHaveLength(0)
  })
})

function editSaveLabel() {
  return 'Add Habit'
}

// ── useHabitNotifications: parseTime ──────────────────────────────────────

describe('parseTime (notification scheduling)', () => {
  it('parses standard 12-hour times', () => {
    expect(parseTime('06:00 AM')).toEqual({ h: 6, min: 0 })
    expect(parseTime('6:00 AM')).toEqual({ h: 6, min: 0 })
    expect(parseTime('06:30 PM')).toEqual({ h: 18, min: 30 })
  })

  it('handles the 12 AM / 12 PM edge cases', () => {
    expect(parseTime('12:00 AM')).toEqual({ h: 0, min: 0 })
    expect(parseTime('12:00 PM')).toEqual({ h: 12, min: 0 })
  })

  it('is case-insensitive on AM/PM', () => {
    expect(parseTime('06:00 am')).toEqual({ h: 6, min: 0 })
    expect(parseTime('06:00 pm')).toEqual({ h: 18, min: 0 })
  })

  it('returns null for malformed or missing input', () => {
    expect(parseTime('garbage')).toBeNull()
    expect(parseTime('6pm')).toBeNull()
    expect(parseTime('')).toBeNull()
    expect(parseTime(undefined)).toBeNull()
  })
})