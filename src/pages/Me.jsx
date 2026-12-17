import { useEffect, useRef, useState } from 'react'
import Screen, { Header } from '../components/Screen'
import { Icon } from '../components/Icons'
import { useSync, cloudConfigured, signIn, signUp, signOut, syncNow } from '../lib/sync'
import { reminderPermission, requestReminderPermission } from '../lib/reminders'
import { exportData, importData } from '../lib/store'
import { isNative } from '../lib/native'
import { todayKey } from '../lib/dates'

export default function Me() {
  return (
    <Screen>
      <Header eyebrow="Account & settings" title="You" />
      <div className="flex flex-col gap-3">
        <Account />
        <Reminders />
        <Backup />
      </div>
      <p className="mt-8 text-center text-xs text-fg-3">For Me With Love · your data stays on this phone{cloudConfigured ? ' and your private cloud space' : ''}.</p>
    </Screen>
  )
}

function Row({ icon, title, body, children }) {
  return (
    <section className="card rise p-5">
      <div className="mb-4 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-fg-2"><Icon name={icon} size={19} /></span>
        <div>
          <h2 className="text-[15px] font-semibold">{title}</h2>
          {body && <p className="mt-0.5 text-[13px] leading-relaxed text-fg-2">{body}</p>}
        </div>
      </div>
      {children}
    </section>
  )
}

const STATE_LABEL = { syncing: 'Syncing…', synced: 'Up to date', error: 'Sync failed', offline: 'Offline, will retry' }

function Account() {
  const sync = useSync()
  const [mode, setMode] = useState('in')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)

  if (!cloudConfigured) {
    return <Row icon="cloud" title="Cloud sync" body="Not set up in this build yet. Your data is saved on this phone." />
  }

  if (sync.user) {
    return (
      <Row icon="cloud" title="Cloud sync is on" body={sync.user.email}>
        <div className="mb-4 flex items-center gap-2 text-[13px]">
          <span className={`h-2 w-2 rounded-full ${sync.state === 'synced' ? 'bg-jade' : sync.state === 'syncing' ? 'bg-ember' : 'bg-rose'}`} />
          <span className="text-fg-2">{STATE_LABEL[sync.state] || ''}</span>
          {sync.lastSync && <span className="text-fg-3">· {new Date(sync.lastSync).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>}
        </div>
        {sync.error && <p className="mb-3 text-xs text-rose">{sync.error}</p>}
        <div className="flex gap-2">
          <button className="btn btn-ghost flex-1" onClick={syncNow}>Sync now</button>
          <button className="btn btn-ghost flex-1" onClick={signOut}>Sign out</button>
        </div>
      </Row>
    )
  }

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setMsg(null)
    try {
      if (mode === 'in') await signIn(email.trim(), pw)
      else {
        const needsConfirm = await signUp(email.trim(), pw)
        if (needsConfirm) setMsg({ ok: true, text: 'Check your email to confirm your account, then sign in here.' })
      }
    } catch (err) {
      setMsg({ ok: false, text: err.message })
    } finally { setBusy(false) }
  }

  return (
    <Row icon="cloud" title="Back up to the cloud" body="Sign in to keep your goals and streaks safe and use them on more than one device.">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input className="field" type="email" autoComplete="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="field" type="password" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} placeholder="Password (6+ characters)" minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} required />
        {msg && <p className={`text-[13px] ${msg.ok ? 'text-jade' : 'text-rose'}`}>{msg.text}</p>}
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Please wait…' : mode === 'in' ? 'Sign in' : 'Create account'}</button>
        <button type="button" className="text-[13px] text-fg-2" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg(null) }}>
          {mode === 'in' ? 'New here? Create an account' : 'Already have an account? Sign in'}
        </button>
      </form>
    </Row>
  )
}

function Reminders() {
  const [perm, setPerm] = useState('default')
  useEffect(() => { reminderPermission().then(setPerm) }, [])
  const body = perm === 'granted'
    ? (isNative() ? 'On. You get a notification at each habit’s reminder time, even when the app is closed.' : 'On while this app is open. Install the Android app for reminders when it’s closed.')
    : perm === 'denied' ? 'Blocked. Allow notifications for this app in your phone’s settings.'
    : perm === 'unsupported' ? 'This browser can’t show notifications.'
    : 'Get a nudge at each habit’s reminder time.'
  return (
    <Row icon="bell" title="Reminders" body={body}>
      {perm !== 'granted' && perm !== 'unsupported' && perm !== 'denied' && (
        <button className="btn btn-primary w-full" onClick={async () => setPerm(await requestReminderPermission())}>Turn on reminders</button>
      )}
    </Row>
  )
}

function Backup() {
  const file = useRef(null)
  const [msg, setMsg] = useState(null)
  const doExport = async () => {
    const name = `formewithlove-backup-${todayKey()}.json`
    const text = JSON.stringify(exportData(), null, 2)
    const blob = new Blob([text], { type: 'application/json' })
    try {
      const f = new File([blob], name, { type: 'application/json' })
      if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], title: name }); return }
    } catch { /* fall through to download */ }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob); a.download = name; a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }
  const doImport = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    try { importData(JSON.parse(await f.text())); setMsg({ ok: true, text: 'Backup restored.' }) }
    catch (err) { setMsg({ ok: false, text: err.message || 'Could not read that file.' }) }
    e.target.value = ''
  }
  return (
    <Row icon="download" title="Backup file" body="Save everything to a file, or restore from one. Restoring replaces what’s on this phone.">
      <div className="flex gap-2">
        <button className="btn btn-ghost flex-1" onClick={doExport}><Icon name="download" size={16} /> Export</button>
        <button className="btn btn-ghost flex-1" onClick={() => file.current?.click()}><Icon name="upload" size={16} /> Restore</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={doImport} />
      </div>
      {msg && <p className={`mt-3 text-[13px] ${msg.ok ? 'text-jade' : 'text-rose'}`}>{msg.text}</p>}
    </Row>
  )
}
