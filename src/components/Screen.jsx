import Nav from './Nav'

// Page shell: safe-area padding, centred column, bottom nav.
export default function Screen({ children, nav = true }) {
  return (
    <div className="min-h-screen" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <main className="mx-auto max-w-lg px-5 pb-32 pt-6">{children}</main>
      {nav && <Nav />}
    </div>
  )
}

export function Header({ eyebrow, title, right }) {
  return (
    <header className="rise mb-6 flex items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h1 className="display text-[40px] text-fg">{title}</h1>
      </div>
      {right}
    </header>
  )
}

export function Empty({ icon, title, body, action }) {
  return (
    <div className="card rise flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] text-fg-3">{icon}</div>
      <p className="font-semibold">{title}</p>
      <p className="mt-1 max-w-[260px] text-sm text-fg-2">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
