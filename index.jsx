import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Plus, Reload } from '@openai/apps-sdk-ui/components/Icon'
import { CSS } from './theme.js'
import { ICON } from './brand.js'
import { createLium } from './lium.js'
import { DEFAULT_GUARD, guardUsage, money, normalize, podLabel, podRemovalAt, readGpuUsage } from './domain.js'
import { Market } from './ui/Market.jsx'
import { ChatTool, Machines, SshTool } from './ui/Machines.jsx'
import { Account } from './ui/Account.jsx'
import { RentSheet } from './ui/RentSheet.jsx'
import { Confirm, Toast } from './ui/Overlays.jsx'
import { Welcome, setupCount } from './ui/Welcome.jsx'
import { createSshKey } from './sshkey.js'
import { AGENT_KEY_NAME, AGENT_KEY_PATH } from './domain.js'

const TABS = [['machines', 'My machines'], ['market', 'Market'], ['account', 'Account']]
const HISTORY = 40

function useVisible() {
  const [visible, setVisible] = useState(window.mobius?.visible ?? !document.hidden)
  useEffect(() => window.mobius?.onVisibilityChange?.(setVisible), [])
  return visible
}

const AGENT_KEY_FILE = 'ssh/mobius-agent-key.txt'

export default function App({ appId, token }) {
  const lium = useMemo(() => createLium(token), [token])
  const visible = useVisible()
  const [tab, setTab] = useState('machines')
  const [nodes, setNodes] = useState([])
  const [feed, setFeed] = useState({ state: 'loading', at: null })
  const [access, setAccess] = useState('checking')
  const [me, setMe] = useState(null)
  const [meState, setMeState] = useState('idle')
  const [pods, setPods] = useState([])
  const [podsState, setPodsState] = useState('idle')
  const [sshKeys, setSshKeys] = useState(null)
  const [usage, setUsage] = useState({})
  const [history, setHistory] = useState({})
  const [guard, setGuard] = useState({ limits: DEFAULT_GUARD, ledger: [] })
  const [renting, setRenting] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [tool, setTool] = useState(null)
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)
  const ready = useRef(false)
  const [setup, setSetup] = useState(null) // {seen, skipped, agentKey}; null until loaded
  const [view, setView] = useState('app')

  const say = useCallback((msg) => {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 3600)
  }, [])

  const loadFeed = useCallback(async (manual) => {
    setFeed((f) => ({ ...f, state: f.at ? f.state : 'loading' }))
    try {
      const data = await lium.feed()
      setNodes(data.nodes.map(normalize))
      setFeed({ state: 'live', at: data.generated_at || new Date().toISOString() })
      if (manual) say('Prices updated from Lium')
    } catch (e) {
      setFeed((f) => ({ ...f, state: 'error' }))
      window.mobius?.signal?.('error', { message: e.message, source: 'feed' })
      if (manual) say(e.message)
    }
  }, [lium, say])

  const loadAccount = useCallback(async () => {
    setMeState('loading')
    try { setMe(await lium.me()); setMeState('ok') } catch (e) { setMeState('error'); say(e.message) }
    lium.sshKeys().then((k) => setSshKeys(Array.isArray(k) ? k : [])).catch(() => setSshKeys(null))
  }, [lium, say])

  const loadPods = useCallback(async () => {
    setPodsState((s) => (s === 'ok' ? s : 'loading'))
    try {
      const list = await lium.pods()
      setPods(Array.isArray(list) ? list : [])
      setPodsState('ok')
    } catch (e) {
      if (e.status === 402 || e.code === 'BALANCE_REQUIRED') { setPods([]); setPodsState('balance') }
      else setPodsState('error')
    }
  }, [lium])

  const askAccess = useCallback(async () => {
    try { setAccess(await lium.requestAccess()) } catch { setAccess('pending') }
  }, [lium])

  // First load: prices, saved guard, key access.
  useEffect(() => {
    loadFeed(false)
    const store = window.mobius?.storage
    if (!store) { askAccess(); return }
    store.get('setup.json').then((v) => {
      const saved = v || { seen: false, skipped: {} }
      setSetup(saved)
      if (saved.seen) askAccess(); else { setAccess('idle'); setView('welcome') }
    }).catch(() => { setSetup({ seen: true, skipped: {} }); askAccess() })
    return store.subscribe('guard.json', (v) => {
      if (v) setGuard({ limits: { ...DEFAULT_GUARD, ...v.limits }, ledger: Array.isArray(v.ledger) ? v.ledger : [] })
    })
  }, [])

  // While waiting for approval, check again every few seconds (Möbius asks over this app).
  useEffect(() => {
    if (access !== 'pending' || !visible) return
    const id = setInterval(askAccess, 5000)
    return () => clearInterval(id)
  }, [access, visible, askAccess])

  useEffect(() => {
    if (access !== 'granted') return
    loadAccount()
    loadPods()
  }, [access])

  useEffect(() => {
    if (ready.current || feed.state === 'loading') return
    ready.current = true
    window.mobius?.signal?.('app_ready', { item_count: nodes.length })
  }, [feed.state])

  // Rentals refresh every 15 s and GPU readings every 10 s while this app is on screen.
  useEffect(() => {
    if (access !== 'granted' || !visible || podsState === 'balance') return
    const id = setInterval(loadPods, 15000)
    return () => clearInterval(id)
  }, [access, visible, podsState, loadPods])

  useEffect(() => {
    if (access !== 'granted' || !visible || tab !== 'machines') return
    const running = pods.filter((p) => String(p.status).toUpperCase() === 'RUNNING')
    if (!running.length) return
    const poll = async () => {
      const results = await Promise.allSettled(running.map((p) => lium.gpuUsage(p)))
      const next = {}
      results.forEach((r, i) => { if (r.status === 'fulfilled') next[running[i].id] = readGpuUsage(r.value) })
      setUsage((u) => ({ ...u, ...next }))
      setHistory((h) => {
        const out = { ...h }
        for (const [id, gpus] of Object.entries(next)) {
          const prev = out[id] || { avg: [] }
          const entry = { ...prev }
          const vals = gpus.map((g) => (Number.isFinite(g.util) ? g.util : 0))
          entry.avg = [...(prev.avg || []), vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0].slice(-HISTORY)
          gpus.forEach((g) => { entry[g.index] = [...(prev[g.index] || []), Number.isFinite(g.util) ? g.util : 0].slice(-HISTORY) })
          out[id] = entry
        }
        return out
      })
    }
    poll()
    const id = setInterval(poll, 10000)
    return () => clearInterval(id)
  }, [access, visible, tab, pods, lium])

  const saveGuard = useCallback((next) => {
    setGuard(next)
    window.mobius?.storage?.set('guard.json', next).catch((e) => say(`Couldn't save: ${e.message}`))
  }, [say])

  const usageNow = guardUsage(guard.ledger)
  const balance = access === 'granted' && me ? Number(me.balance) : null
  const burn = Number(me?.burn_per_hour) || 0

  const saveSetup = useCallback((next) => {
    setSetup(next)
    window.mobius?.storage?.set('setup.json', next).catch((e) => say(`Couldn't save: ${e.message}`))
  }, [say])
  const setupCtx = { access, balance: me ? Number(me.balance) : null, sshKeys: sshKeys || [], skipped: setup?.skipped || {} }
  const setupDone = setupCount(setupCtx)
  const agentKeyPath = setup?.agentKey ? `/data/apps/${appId}/${AGENT_KEY_FILE}`
    : (sshKeys || []).some((k) => String(k.name).startsWith(AGENT_KEY_NAME)) ? AGENT_KEY_PATH : null

  // While the welcome screen waits for a top-up, re-read the balance every 10 s.
  useEffect(() => {
    if (view !== 'welcome' || access !== 'granted' || !visible || (me && Number(me.balance) > 0)) return
    const id = setInterval(loadAccount, 10000)
    return () => clearInterval(id)
  }, [view, access, visible, me, loadAccount])

  async function addKey(pub) {
    await lium.addSshKey(`mobius-${new Date().toISOString().slice(0, 10)}`, pub)
    setSshKeys(await lium.sshKeys())
    say('Key added to Lium')
  }

  async function createKey() {
    const { publicKey, privateKey } = await createSshKey()
    const store = window.mobius?.storage
    if (!store) throw new Error("GPU Lab can't save the key here. Paste your own key instead.")
    await store.setText(AGENT_KEY_FILE, privateKey) // keep the private half before Lium gets the public one
    try {
      await lium.addSshKey(`${AGENT_KEY_NAME}-${new Date().toISOString().slice(0, 10)}`, publicKey)
    } catch (e) {
      await store.remove(AGENT_KEY_FILE).catch(() => {})
      throw e
    }
    saveSetup({ ...(setup || {}), agentKey: true })
    setSshKeys(await lium.sshKeys())
    window.mobius?.signal?.('item_created', { type: 'ssh_key' })
    say('Möbius created a key and added it to Lium')
  }

  function leaveSetup() {
    const skipped = { ...(setup?.skipped || {}) }
    for (const id of ['lium', 'balance', 'ssh']) if (!(id === 'lium' ? access === 'granted' : id === 'balance' ? Number(me?.balance) > 0 : (sshKeys || []).length)) skipped[id] = true
    saveSetup({ ...(setup || {}), seen: true, skipped })
    setView('app')
    setTab('market')
  }

  function onRent(choice) {
    setConfirm({
      title: `Rent ${choice.gpus} × ${choice.node.g}?`,
      text: `${choice.over ? choice.over + ' ' : ''}"${choice.name}" starts now with ${choice.setup.name} and stops by itself after ${choice.ttl} h. ` +
        `It can cost up to ${money(choice.max)} from your Lium balance. Ending it early stops billing.`,
      label: `Rent for up to ${money(choice.max)}`,
      run: async () => {
        const body = {
          pod_name: choice.name,
          template_id: choice.setup.template,
          gpu_count: choice.gpus,
          user_public_key: (sshKeys || []).map((k) => k.public_key).filter(Boolean),
          termination_hours: choice.ttl,
          enable_jupyter: choice.jupyter,
          expected_price_per_gpu_hour: choice.node.p,
        }
        const key = crypto.randomUUID()
        await lium.rent(choice.node.id, body, key)
        saveGuard({ ...guard, ledger: [...guard.ledger, { id: key, at: new Date().toISOString(), name: choice.name, gpu: `${choice.gpus} × ${choice.node.g}`, max: choice.max, ttl: choice.ttl }].slice(-200) })
        window.mobius?.signal?.('item_created', { type: 'rental' })
        setRenting(null)
        setTab('machines')
        say(`${choice.name} is starting`)
        loadPods(); loadAccount()
      },
    })
  }

  function onAct(kind, pod) {
    if (kind === 'chat' || kind === 'ssh') return setTool({ kind, pod })
    if (kind === 'end') {
      return setConfirm({
        title: `End rental for ${pod.pod_name}?`,
        text: `GPU billing stops. Running jobs end and local files are permanently deleted. Cost so far: ${money(pod.spend_to_date, 4)}.`,
        label: 'End rental', danger: true,
        run: async () => {
          await lium.end(pod)
          window.mobius?.signal?.('item_deleted')
          say(`${pod.pod_name} is ending`)
          loadPods(); loadAccount()
        },
      })
    }
    if (kind === 'extend') {
      const at = podRemovalAt(pod)
      const base = at && at.getTime() > Date.now() ? at.getTime() : Date.now()
      const extra = Number(pod.price) || 0
      return setConfirm({
        title: `Extend ${pod.pod_name} by 1 hour?`,
        text: `Auto-stop moves to ${new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(new Date(base + 3600e3))}. That can cost up to ${money(extra)} more (${podLabel(pod)}).`,
        label: 'Extend 1 h',
        run: async () => {
          await lium.scheduleRemoval(pod, new Date(base + 3600e3).toISOString())
          say('Auto-stop extended by 1 hour')
          loadPods()
        },
      })
    }
  }

  async function runConfirm() {
    setBusy(true)
    try { await confirm.run(); setConfirm(null) } catch (e) {
      window.mobius?.signal?.('error', { message: e.message, source: 'action' })
      setConfirm(null)
      say(e.code === 'price_changed' ? 'The price changed, so nothing was rented. Review it again.' : e.message)
    }
    setBusy(false)
  }

  const onTabKey = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const i = TABS.findIndex(([id]) => id === tab)
    const next = TABS[(i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length][0]
    setTab(next)
    setTimeout(() => document.getElementById(`gl-tab-${next}`)?.focus(), 0)
  }

  return (
    <div className="gl-app">
      <style>{CSS}</style>
      {view === 'welcome' ? (
        <Welcome ctx={setupCtx} me={me} onConnect={askAccess}
          onTopUp={() => { window.open('https://lium.io/billing', '_blank', 'noopener,noreferrer'); if (access === 'granted') loadAccount() }}
          onSkip={(id) => saveSetup({ ...(setup || {}), skipped: { ...(setup?.skipped || {}), [id]: true } })}
          onAddKey={addKey} onCreateKey={createKey} onLeave={leaveSetup} />
      ) : (
      <div className="gl-root gx" inert={!!(renting || confirm || tool)}>
        <div className="gx-col">
        <header className="gx-hdr">
          <div className="gx-brand"><img src={ICON} alt="" width="28" height="28" /><span className="gx-hide-sm">GPU Lab</span></div>
          <nav className="gx-seg" role="tablist" aria-label="GPU Lab sections" onKeyDown={onTabKey}>
            {TABS.map(([id, label]) => (
              <button key={id} id={`gl-tab-${id}`} role="tab" type="button" aria-selected={tab === id} tabIndex={tab === id ? 0 : -1} onClick={() => setTab(id)}>{label}</button>
            ))}
          </nav>
          <span className="gx-sp" />
          {tab === 'market' && (
            <span className={`gx-live${feed.state === 'live' ? ' is-live' : ''}`} aria-live="polite" title={feed.state === 'live' ? 'Prices update live from Lium' : ''}>
              <i /><span className="gx-hide-sm">{feed.state === 'loading' ? 'Loading…' : feed.state === 'live' ? 'Live' : 'Offline'}{feed.at ? ` · ${new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(new Date(feed.at))}` : ''}</span>
            </span>
          )}
          {setup?.seen && setupDone < 3 && (
            <button className="gl-finish gx-hide-sm" type="button" onClick={() => setView('welcome')}>Finish setup · {setupDone}/3</button>
          )}
          <button className="gx-bal" type="button" onClick={() => setTab('account')} title="Open Account">
            <b>{balance == null ? '—' : money(balance)}</b>
            <span className="gx-hide-sm">{balance == null ? (access === 'granted' ? 'Lium' : 'not connected') : burn ? `· ~${Math.round(balance / burn)} h left` : 'balance'}</span>
          </button>
          <button className="gx-btn gx-icon" type="button" aria-label="Refresh" onClick={() => { loadFeed(true); if (access === 'granted') { loadAccount(); loadPods() } }}>
            <Reload width={15} height={15} />
          </button>
          {tab !== 'market' && (
            <button className="gx-btn gx-primary" type="button" onClick={() => setTab('market')}><Plus width={15} height={15} /><span className="gx-hide-sm">Rent a GPU</span></button>
          )}
        </header>

        {tab === 'market' && <Market nodes={nodes} feedState={feed.state} onRefresh={() => loadFeed(true)} onRent={(node) => setRenting(node)} />}
        {tab === 'machines' && (
          <Machines access={access} podsState={podsState} pods={pods} usage={usage} history={history} active={visible}
            nodes={nodes} balance={balance} setupDone={setupDone} onRent={(node) => setRenting(node)}
            onGoMarket={() => setTab('market')} onAct={onAct} onOpenSetup={() => setView('welcome')} />
        )}
        {tab === 'account' && (
          <Account access={access} me={me} meState={meState} limits={guard.limits} usage={usageNow} ledger={guard.ledger} sshKeys={sshKeys} pods={pods}
            onLimits={(limits) => saveGuard({ ...guard, limits })} onRecheck={loadAccount}
            setupCtx={setupCtx} setupDone={setupDone} onOpenSetup={() => setView('welcome')}
            onAddKey={addKey} onCreateKey={createKey}
            onRemoveKey={async (id) => { await lium.removeSshKey(id); setSshKeys(await lium.sshKeys()); say('Key removed from Lium') }} />
        )}
        </div>
      </div>

      )}
      {renting && (
        <RentSheet node={renting} paused={!!confirm} balance={balance} sshCount={sshKeys == null ? null : sshKeys.length} limits={guard.limits} usage={usageNow}
          onClose={() => setRenting(null)} onRent={onRent} onGoAccount={() => { setRenting(null); setTab('account') }} />
      )}
      {confirm && (
        <Confirm title={confirm.title} text={confirm.text} confirmLabel={confirm.label} danger={confirm.danger} busy={busy}
          onConfirm={runConfirm} onCancel={() => !busy && setConfirm(null)} />
      )}
      {tool?.kind === 'chat' && <ChatTool pods={pods} start={tool.pod} keyPath={agentKeyPath} onClose={() => setTool(null)} />}
      {tool?.kind === 'ssh' && <SshTool pod={tool.pod} onClose={() => setTool(null)} />}
      <Toast message={toast} />
    </div>
  )
}
