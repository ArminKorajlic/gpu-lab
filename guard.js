// The spending guard: the owner's limits and the rentals counted against them.
// The agent adds rentals to the same file from chat, so every change is made
// to the newest version instead of the copy on screen.
import { DEFAULT_GUARD } from './domain.js'

const FILE = 'guard.json'
const TRIES = 3

export const readGuard = (saved) => ({
  limits: { ...DEFAULT_GUARD, ...saved?.limits },
  ledger: Array.isArray(saved?.ledger) ? saved.ledger : [],
})

export async function updateGuard(change) {
  const store = window.mobius.storage
  for (let attempt = 1; ; attempt++) {
    const { value, version } = await store.getWithVersion(FILE)
    const next = change(readGuard(value))
    try {
      await store.durableWrite(FILE, next, version ? { ifMatch: version } : { ifNoneMatch: true })
      return next
    } catch (e) {
      if (e.code !== 'conflict' || attempt === TRIES) throw e
    }
  }
}
