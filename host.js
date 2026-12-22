// What GPU Lab uses from Möbius around it: signals, chats, and knowing when
// the app is on screen.
import { useEffect, useRef, useState } from 'react'

export const store = () => window.mobius?.storage
export const signal = (name, data) => window.mobius?.signal?.(name, data)
export const reportError = (error, source) => signal('error', { message: error.message, source })

// The agent's work happens in the owner's ordinary chats; gpu-lab.md (this
// app's skill) says how.
const post = (message) => window.parent.postMessage(message, '*')
export const openChat = (chatId) => post({ type: 'moebius:open-chat', chatId })
// A rental the owner started by hand has no chat yet: open one with the
// machine named, for the owner to finish and send.
export const startChat = (pod) =>
  post({ type: 'moebius:new-chat', draft: `Use my GPU Lab rental "${pod.pod_name}" (pod ${pod.id}) to ` })

export const openTab = (url) => window.open(url, '_blank', 'noopener,noreferrer')

export function useVisible() {
  const [visible, setVisible] = useState(window.mobius?.visible ?? !document.hidden)
  useEffect(() => window.mobius?.onVisibilityChange?.(setVisible), [])
  return visible
}

// Runs once when it becomes active, then every ms until it is not.
export function usePolling(task, ms, active) {
  const latest = useRef(task)
  latest.current = task
  useEffect(() => {
    if (!active) return
    latest.current()
    const id = setInterval(() => latest.current(), ms)
    return () => clearInterval(id)
  }, [ms, active])
}

// One button-press at a time: which one is busy, and what went wrong.
export function useTask() {
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const run = async (name, task) => {
    setBusy(name)
    setError('')
    try { await task() } catch (e) { setError(e.message) }
    setBusy('')
  }
  return { busy, error, run }
}
