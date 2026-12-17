// Merges two copies of the data (this phone + cloud). For every goal, habit
// and daily tick, the copy with the newer updatedAt wins. Deletions are kept
// as tombstones, so deleting on one phone deletes everywhere.

const byId = (a = [], b = []) => {
  const map = new Map()
  for (const x of [...a, ...b]) {
    const cur = map.get(x.id)
    if (!cur || (x.updatedAt || 0) > (cur.updatedAt || 0)) map.set(x.id, x)
  }
  return [...map.values()]
}

const mergeCompletions = (a = {}, b = {}) => {
  const out = {}
  for (const date of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const da = a[date] || {}, db = b[date] || {}
    const day = {}
    for (const hid of new Set([...Object.keys(da), ...Object.keys(db)])) {
      const x = da[hid], y = db[hid]
      day[hid] = !x ? y : !y ? x : (y.updatedAt || 0) > (x.updatedAt || 0) ? y : x
    }
    out[date] = day
  }
  return out
}

export function mergeData(local, remote) {
  if (!remote) return local
  return {
    goals: byId(local.goals, remote.goals),
    habits: byId(local.habits, remote.habits),
    completions: mergeCompletions(local.completions, remote.completions),
  }
}

export const sameData = (a, b) => JSON.stringify(a) === JSON.stringify(b)
