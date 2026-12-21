// Lium access. Public prices come through the Möbius proxy; account calls
// borrow the owner's "lium-api-key" from the key vault (the app never sees it).

const KEY = 'lium-api-key'
const FEED = 'https://lium.io/api/public/v1/nodes'
const SITE = { host: 'lium.io', methods: ['GET', 'POST', 'DELETE'], paths: ['/api/*'] }

export class LiumError extends Error {
  constructor(message, { status = 0, code = '' } = {}) {
    super(message)
    this.status = status
    this.code = code
  }
}

export function createLium(token) {
  const auth = { Authorization: `Bearer ${token}` }

  async function feed() {
    const res = await fetch(`/api/proxy?url=${encodeURIComponent(FEED)}`, { headers: auth })
    if (!res.ok) throw new LiumError(`Lium prices are unavailable (${res.status}).`, { status: res.status })
    const data = await res.json()
    if (!Array.isArray(data?.nodes)) throw new LiumError('Lium returned no machines.')
    return data
  }

  // granted | pending | denied | paused
  async function requestAccess() {
    const res = await fetch('/api/keys/requests', {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key: KEY,
        reason: 'Shows your Lium balance and rentals, and rents or ends GPUs when you confirm.',
        sites: [SITE],
        // Used only when the owner has no saved key yet: Lium expects it in X-API-Key.
        inject: { type: 'header', name: 'X-API-Key' },
      }),
    })
    const body = await res.json().catch(() => ({}))
    return body.status || 'pending'
  }

  async function call(path, { method = 'GET', body, headers = {} } = {}) {
    const init = { method, headers: { ...auth, ...headers } }
    if (body !== undefined) {
      init.headers['Content-Type'] = 'application/json'
      init.body = JSON.stringify(body)
    }
    const res = await fetch(`/api/keys/use/${KEY}/lium.io/api${path}`, init)
    if (res.headers.get('X-Vault-Denied')) {
      throw new LiumError('GPU Lab is not allowed to use your Lium key yet.', { status: res.status, code: 'vault_denied' })
    }
    const text = await res.text()
    let data = null
    try { data = text ? JSON.parse(text) : null } catch { data = text }
    if (!res.ok) {
      const err = data?.error || data?.detail || data?.message || {}
      const message = (typeof err === 'string' ? err : err.message) || `Lium answered ${res.status}.`
      throw new LiumError(message, { status: res.status, code: (typeof err === 'object' && err.code) || '' })
    }
    return data
  }

  return {
    feed,
    requestAccess,
    me: () => call('/users/me'),
    pods: () => call('/pods'),
    sshKeys: () => call('/ssh-keys'),
    removeSshKey: (id) => call(`/ssh-keys/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    addSshKey: (name, publicKey) => call('/ssh-keys', { method: 'POST', body: { name, public_key: publicKey } }),
    rent: (nodeId, body, idempotencyKey) =>
      call(`/executors/${encodeURIComponent(nodeId)}/rent`, { method: 'POST', body, headers: { 'Idempotency-Key': idempotencyKey } }),
    end: (pod) => call(`/pods/${encodeURIComponent(pod.id)}?expected_name=${encodeURIComponent(pod.pod_name)}`, { method: 'DELETE' }),
    scheduleRemoval: (pod, iso) =>
      call(`/pods/${encodeURIComponent(pod.id)}/schedule-removal`, { method: 'POST', body: { removal_scheduled_at: iso } }),
    gpuUsage: (pod) => call(`/pods/${encodeURIComponent(pod.id)}/gpu-utilization`),
  }
}
