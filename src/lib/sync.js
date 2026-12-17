// Supabase sign-in + cloud sync. The app always works offline from
// localStorage; when signed in, it merges with the cloud copy on start-up,
// when the app comes back to the foreground, and a few seconds after edits.
import { useSyncExternalStore } from 'react'
import { createClient } from '@supabase/supabase-js'
import { getState, replaceState, onLocalChange } from './store'
import { mergeData, sameData } from './merge'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = url && key
  ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } })
  : null
export const cloudConfigured = !!supabase

// ── Small observable status ──────────────────────────────────────────
let status = { user: null, state: cloudConfigured ? 'signed-out' : 'off', lastSync: null, error: null }
const listeners = new Set()
const setStatus = (patch) => { status = { ...status, ...patch }; listeners.forEach((f) => f()) }
export const useSync = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f) }, () => status, () => status)

const TABLE = 'habit_data'
let running = null
let again = false

export async function syncNow() {
  if (!supabase || !status.user) return
  if (running) { again = true; return running }
  running = (async () => {
    setStatus({ state: 'syncing', error: null })
    try {
      const { data: row, error } = await supabase.from(TABLE).select('data').eq('user_id', status.user.id).maybeSingle()
      if (error) throw error
      const local = getState()
      const merged = mergeData(local, row?.data)
      if (!sameData(merged, local)) replaceState(merged)
      if (!row || !sameData(merged, row.data)) {
        const { error: upErr } = await supabase.from(TABLE).upsert({ user_id: status.user.id, data: merged, updated_at: new Date().toISOString() })
        if (upErr) throw upErr
      }
      setStatus({ state: 'synced', lastSync: Date.now() })
    } catch (e) {
      setStatus({ state: navigator.onLine === false ? 'offline' : 'error', error: e?.message || String(e) })
    } finally {
      running = null
      if (again) { again = false; syncNow() }
    }
  })()
  return running
}

let timer = null
const scheduleSync = () => { clearTimeout(timer); timer = setTimeout(syncNow, 2500) }

export function startSync() {
  if (!supabase) return
  supabase.auth.getSession().then(({ data }) => {
    setStatus({ user: data.session?.user || null, state: data.session ? 'synced' : 'signed-out' })
    if (data.session) syncNow()
  })
  supabase.auth.onAuthStateChange((event, session) => {
    const user = session?.user || null
    const changed = user?.id !== status.user?.id
    setStatus({ user, state: user ? status.state : 'signed-out' })
    if (user && changed) syncNow()
  })
  onLocalChange(scheduleSync)
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncNow() })
  window.addEventListener('online', syncNow)
}

export async function signIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
}

// Returns true when Supabase wants the email confirmed before first sign-in.
export async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw error
  return !data.session
}

export async function signOut() {
  await syncNow()
  await supabase.auth.signOut()
}
