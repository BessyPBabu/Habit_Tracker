import { useState } from 'react'
import { toggleDone } from '../lib/store'
import { tap } from '../lib/native'

// The big tick button used on Today, goal pages and habit pages.
export default function HabitCheck({ habitId, done, date, size = 40 }) {
  const [burst, setBurst] = useState(0)
  const onClick = (e) => {
    e.stopPropagation()
    const nowDone = toggleDone(habitId, date)
    tap(nowDone)
    if (nowDone) setBurst((b) => b + 1)
  }
  return (
    <button
      onClick={onClick}
      aria-pressed={done}
      aria-label={done ? 'Mark not done' : 'Mark done'}
      className="relative flex shrink-0 items-center justify-center rounded-[14px] transition-all duration-200"
      style={{
        width: size, height: size,
        background: done ? 'var(--color-jade)' : 'transparent',
        border: done ? '1px solid transparent' : '1.5px solid rgb(255 255 255 / 0.18)',
        boxShadow: done ? '0 6px 20px -6px rgb(126 226 176 / 0.6)' : 'none',
      }}
    >
      {done && (
        <svg key={burst} className="pop" viewBox="0 0 12 10" fill="none" width={size * 0.4} height={size * 0.4}>
          <path d="M1 5l3.5 3.5L11 1" stroke="#06130d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  )
}
