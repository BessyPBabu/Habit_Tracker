import { NavLink } from 'react-router-dom'
import { Icon } from './Icons'

const ITEMS = [
  { to: '/',        label: 'Home',   icon: 'home'   },
  { to: '/today',   label: 'Today',  icon: 'check'  },
  { to: '/habits',  label: 'Habits', icon: 'list'   },
  { to: '/focus',   label: 'Focus',  icon: 'clock'  },
  { to: '/me',      label: 'Me',     icon: 'user'   },
]

export default function Nav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-ink/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-lg justify-around px-2 pt-2" style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}>
        {ITEMS.map(({ to, label, icon }) => (
          <NavLink key={to} to={to} end={to === '/'}
            className={({ isActive }) =>
              `flex min-w-[58px] flex-col items-center gap-1 rounded-2xl px-2 py-1.5 text-[10.5px] font-semibold tracking-wide transition-colors ${isActive ? 'text-jade' : 'text-fg-3'}`}>
            {({ isActive }) => (
              <>
                <span className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${isActive ? 'bg-jade/12' : ''}`}>
                  <Icon name={icon} size={19} strokeWidth={isActive ? 2 : 1.6} />
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
