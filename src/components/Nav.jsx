import { useNavigate, useLocation } from 'react-router-dom'
import { Icon } from './Icons'

const ITEMS = [
  { path: '/',       label: 'Goals',  icon: 'target'   },
  { path: '/today',  label: 'Today',  icon: 'check'    },
  { path: '/habits', label: 'Habits', icon: 'settings' },
  { path: '/focus',  label: 'Focus',  icon: 'focus'    },
]

export default function Nav() {
  const navigate     = useNavigate()
  const { pathname } = useLocation()
  const isActive = p => p === '/' ? pathname === '/' : pathname.startsWith(p)

  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: 0, right: 0,
      background: 'rgba(18,18,18,0.97)',
      backdropFilter: 'blur(20px)',
      borderTop: '1px solid rgba(255,255,255,0.06)',
      zIndex: 50,
    }}>
      <div style={{
        maxWidth: 512, margin: '0 auto',
        display: 'flex', justifyContent: 'space-around',
        padding: '8px 8px max(12px, env(safe-area-inset-bottom))',
      }}>
        {ITEMS.map(({ path, label, icon }) => {
          const active = isActive(path)
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                gap: 4, padding: '6px 14px', borderRadius: 14, border: 'none',
                background: active ? 'rgba(22,163,74,0.15)' : 'transparent',
                color: active ? '#4ade80' : '#6b7280',
                cursor: 'pointer', transition: 'all 0.15s',
                minWidth: 60,
              }}
            >
              <Icon name={icon} size={20} color={active ? '#4ade80' : '#6b7280'} strokeWidth={active ? 2 : 1.5} />
              <span style={{ fontSize: 10, fontWeight: active ? 700 : 500, letterSpacing: 0.3 }}>
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
