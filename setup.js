// First-run setup. A step is done when the live account says so; "skipped"
// only remembers a choice to do it later. Nothing here blocks anything else.
import { useEffect, useState } from 'react'
import { store } from './host.js'

const FILE = 'setup.json'
const DONE = {
  lium: (account) => account.connected,
  balance: (account) => account.balance > 0,
  ssh: (account) => account.sshKeys?.length > 0,
}
export const STEPS = Object.keys(DONE)

export const stepStatus = (id, account, skipped) => (DONE[id](account) ? 'done' : skipped[id] ? 'skipped' : 'todo')
export const setupCount = (account) => STEPS.filter((id) => DONE[id](account)).length

// view: loading | intro | welcome (setup) | app
export function useSetup(account, say) {
  const [saved, setSaved] = useState({ seen: false, skipped: {} })
  const [view, setView] = useState('loading')

  useEffect(() => {
    const start = (value) => {
      if (value) setSaved(value)
      setView(value?.seen ? 'app' : 'intro')
      if (value?.seen) account.connect()
    }
    const unreadable = () => start({ seen: true, skipped: {} })
    if (store()) store().get(FILE).then(start).catch(unreadable)
    else unreadable()
  }, [])

  const skip = (ids, seen = saved.seen) => {
    const next = { seen, skipped: { ...saved.skipped, ...Object.fromEntries(ids.map((id) => [id, true])) } }
    setSaved(next)
    store()?.set(FILE, next).catch((e) => say(`Couldn't save: ${e.message}`))
  }
  const leave = () => {
    skip(STEPS.filter((id) => !DONE[id](account)), true)
    setView('app')
  }
  // Until the account has answered, a count would be wrong for a moment.
  const known = account.access !== 'checking' && (!account.connected || (account.balance != null && !!account.sshKeys))
  return { view, setView, skipped: saved.skipped, skip, leave, known, count: setupCount(account) }
}
