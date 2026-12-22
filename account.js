// The owner's Lium account: key access, balance and SSH keys.
import { useCallback, useState } from 'react'
import { dateStamp } from './domain.js'
import { signal, store, usePolling } from './host.js'
import { createSshKey } from './sshkey.js'

const AGENT_KEY_NAME = 'mobius-agent'
const AGENT_KEY_FILE = 'ssh/mobius-agent-key.txt' // gpu.py reads it
export const isAgentKey = (key) => String(key.name).startsWith(AGENT_KEY_NAME)

// idle | checking | granted | pending | denied | paused
function useAccess(lium, visible) {
  const [access, setAccess] = useState('idle')
  const connect = useCallback(async () => {
    setAccess((now) => (now === 'idle' ? 'checking' : now))
    try { setAccess(await lium.requestAccess()) } catch { setAccess('pending') }
  }, [lium])
  // Möbius asks the owner over this app, so look again until they answer.
  usePolling(connect, 5000, access === 'pending' && visible)
  return { access, connected: access === 'granted', connect }
}

function useSshKeys(lium, say) {
  const [sshKeys, setSshKeys] = useState(null)
  const loadKeys = useCallback(async () => {
    const keys = await lium.sshKeys()
    setSshKeys(Array.isArray(keys) ? keys : [])
  }, [lium])

  const register = async (name, publicKey) => lium.addSshKey(`${name}-${dateStamp()}`, publicKey)

  async function addKey(publicKey) {
    await register('mobius', publicKey)
    await loadKeys()
    say('Key added to Lium')
  }

  async function createKey() {
    const { publicKey, privateKey } = await createSshKey()
    if (!store()) throw new Error("GPU Lab can't save the key here. Paste your own key instead.")
    await store().setText(AGENT_KEY_FILE, privateKey) // keep the private half before Lium gets the public one
    try { await register(AGENT_KEY_NAME, publicKey) } catch (e) {
      await store().remove(AGENT_KEY_FILE).catch(() => {})
      throw e
    }
    await loadKeys()
    signal('item_created', { type: 'ssh_key' })
    say('Möbius created a key and added it to Lium')
  }

  async function removeKey(id) {
    await lium.removeSshKey(id)
    await loadKeys()
    say('Key removed from Lium')
  }

  return { sshKeys, loadKeys, addKey, createKey, removeKey }
}

export function useAccount(lium, visible, say) {
  const access = useAccess(lium, visible)
  const { loadKeys, ...keys } = useSshKeys(lium, say)
  const [me, setMe] = useState(null)
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    loadKeys().catch(() => {}) // the balance matters more; keys stay unknown
    try { setMe(await lium.me()) } catch (e) { say(e.message) }
    setLoading(false)
  }, [lium, loadKeys, say])

  return {
    ...access, ...keys, load, loading,
    balance: me ? Number(me.balance) : null,
    burn: Number(me?.burn_per_hour) || 0,
  }
}
