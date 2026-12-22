// The spending guard: the owner's limits and the rentals counted against them.
// The agent adds rentals to the same file from chat, so every change is made
// to the newest version instead of the copy on screen.
import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_GUARD } from './domain.js'
import { store } from './host.js'

const FILE = 'guard.json'
const TRIES = 3

const readGuard = (saved) => ({
  limits: { ...DEFAULT_GUARD, ...saved?.limits },
  ledger: Array.isArray(saved?.ledger) ? saved.ledger : [],
})

async function updateGuard(change) {
  for (let attempt = 1; ; attempt++) {
    const { value, version } = await store().getWithVersion(FILE)
    const next = change(readGuard(value))
    try {
      await store().durableWrite(FILE, next, version ? { ifMatch: version } : { ifNoneMatch: true })
      return next
    } catch (e) {
      if (e.code !== 'conflict' || attempt === TRIES) throw e
    }
  }
}

export function useGuard(visible, say) {
  const [guard, setGuard] = useState(readGuard(null))
  useEffect(() => store()?.subscribe(FILE, (value) => { if (value) setGuard(readGuard(value)) }), [])
  // The agent can add a rental while this app is hidden: read again on return.
  useEffect(() => { if (visible) store()?.get(FILE).catch(() => {}) }, [visible])
  const save = useCallback(async (change) => {
    try { setGuard(await updateGuard(change)) } catch (e) { say(`Couldn't save: ${e.message}`) }
  }, [say])
  return { ...guard, save }
}
