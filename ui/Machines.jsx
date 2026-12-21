import React, { useEffect, useState } from 'react'
import { ArrowUpRight, ChevronDown, Copy, Plus } from '@openai/apps-sdk-ui/components/Icon'
import { chatDraft, duration, isRentable, money, podLabel, podRemovalAt, podState } from '../domain.js'
import { Tool } from './Overlays.jsx'

function useNow(active) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [active])
  return now
}

function Spark({ values, height = 100, width = 300, area }) {
  if (!values.length) return null
  const step = width / Math.max(1, values.length - 1)
  const pts = values.map((v, i) => `${(i * step).toFixed(1)},${(height - Math.max(0, Math.min(100, v)) * height / 100).toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
      {area && <polygon fill="currentColor" opacity=".14" points={`0,${height} ${pts} ${width},${height}`} />}
      <polyline fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" strokeWidth="1.8" points={pts} />
    </svg>
  )
}

function shortGpu(name) { return String(name || 'GPU').replace(/^NVIDIA (GeForce )?/, '') }
function human(seconds) {
  if (seconds == null) return '—'
  const s = Math.max(0, Math.floor(seconds)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60
  return h ? `${h} h ${m} min` : `${m} min`
}
function where(pod) {
  const loc = pod.executor?.location || pod.executor || {}
  return [loc.city, loc.country].filter((x) => typeof x === 'string' && x).join(', ')
}

function GpuLine({ gpu, history }) {
  const mem = Number.isFinite(gpu.memUsed) && Number.isFinite(gpu.memTotal) && gpu.memTotal > 0
  const scale = gpu.memTotal > 1000 ? 1024 : 1 // MiB vs GB
  return (
    <div className="gx-gpu">
      <span className="gx-muted">GPU {gpu.index} usage</span>
      <div className="gx-spark"><Spark values={history} /></div>
      <b>{Number.isFinite(gpu.util) ? Math.round(gpu.util) + '%' : '—'}</b>
      <div className="gx-memw">
        {mem ? `${(gpu.memUsed / scale).toFixed(1)} / ${(gpu.memTotal / scale).toFixed(0)} GB memory` : 'Memory —'}
        <div className="gx-membar"><i style={{ width: mem ? `${(gpu.memUsed / gpu.memTotal) * 100}%` : 0 }} /></div>
      </div>
    </div>
  )
}

function MachineRow({ pod, usage, history, now, open, onToggle, onAct }) {
  const state = podState(pod)
  const removal = podRemovalAt(pod)
  const left = removal ? (removal.getTime() - now) / 1000 : null
  const ran = pod.created_at ? (now - new Date(pod.created_at).getTime()) / 1000 : null
  const gpus = usage || []
  const avg = gpus.length ? Math.round(gpus.reduce((s, g) => s + (Number.isFinite(g.util) ? g.util : 0), 0) / gpus.length) : null
  const ssh = pod.ssh_connect_cmd || pod.starting_ssh_connect_cmd || ''
  const [copied, setCopied] = useState('')
  const stop = (fn) => (e) => { e.stopPropagation(); fn() }
  const place = where(pod)

  return (
    <div className={`gx-mwrap${open ? ' is-open' : ''}`}>
      <div className="gx-mrow" role="button" tabIndex={0} aria-expanded={open} onClick={onToggle}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle() } }}>
        <div className="gx-name">
          <b><i className={state.tone ? `gx-dot ${state.tone}` : 'gx-dot'} />{pod.pod_name}</b>
          <small>{podLabel(pod)}{state.label !== 'Running' ? ` · ${state.label}` : ''}</small>
        </div>
        <div className="gx-spark gx-hide-sm"><small>GPU use{avg != null ? ` · ${avg}%` : ''}</small><Spark values={history?.avg || []} /></div>
        <div className="gx-hide-sm"><small>Cost</small><span className="gx-v">{money(pod.spend_to_date, 2)}</span></div>
        <div className="gx-hide-sm"><small>Auto-stop</small><span className="gx-v">{left == null ? 'Not set' : human(left)}</span></div>
        <div className="gx-acts">
          <button className="gx-btn gx-sm gx-hide-sm" type="button" onClick={stop(() => onAct('chat', pod))}>Use in chat</button>
          <button className="gx-btn gx-sm" type="button" disabled={!pod.jupyter_url}
            title={pod.jupyter_url ? 'Opens in a new tab' : pod.enable_jupyter ? 'Jupyter is starting' : 'Jupyter was not enabled for this rental'}
            onClick={stop(() => window.open(pod.jupyter_url, '_blank', 'noopener,noreferrer'))}>Jupyter <ArrowUpRight width={12} height={12} /></button>
          <span className="gx-chev" aria-hidden="true"><ChevronDown width={15} height={15} /></span>
        </div>
      </div>
      {open && (
        <div className="gx-mdet">
          <div className="gx-facts">
            <div><small>Rate</small><b>{pod.price != null ? money(pod.price) + '/h' : '—'}</b></div>
            <div><small>Running for</small><b>{human(ran)}</b></div>
            <div><small>Setup</small><b>{pod.template?.name || 'Custom setup'}</b></div>
            <div><small>{place ? 'Location' : 'Machine'}</small><b>{place || `${pod.cpu_count || '—'} CPUs`}</b></div>
          </div>
          <div className="gx-gpus">
            {gpus.length ? gpus.map((g) => <GpuLine key={g.index} gpu={g} history={history?.[g.index] || []} />)
              : <p className="gx-muted gx-small">GPU readings appear once the machine is running.</p>}
          </div>
          <div className="gx-ssh">
            <span>{ssh || 'The SSH command appears once the machine has started.'}</span>
            <button className="gx-btn gx-sm" type="button" disabled={!ssh} onClick={async () => {
              const ok = await window.mobius?.clipboard?.writeText(ssh)
              setCopied(ok ? 'Copied' : 'Select and copy')
              setTimeout(() => setCopied(''), 2000)
            }}><Copy width={13} height={13} />{copied || 'Copy'}</button>
          </div>
          <div className="gx-mact">
            <button className="gx-btn gx-sm gx-show-sm" type="button" onClick={() => onAct('chat', pod)}>Use in chat</button>
            <button className="gx-btn gx-sm" type="button" onClick={() => onAct('extend', pod)}>Extend 1 h</button>
            <span className="gx-sp" />
            <button className="gx-btn gx-sm gx-danger" type="button" onClick={() => onAct('end', pod)}>End rental</button>
          </div>
        </div>
      )}
    </div>
  )
}

export function ChatTool({ pods, start, keyPath, onClose }) {
  const [id, setId] = useState(start.id)
  const [task, setTask] = useState('Check GPU usage and summarize the current job. Do not interrupt it.')
  const pod = pods.find((p) => p.id === id) || start
  const draft = chatDraft(pod, task, keyPath)
  return (
    <Tool title="Use in chat" subtitle={`${pod.pod_name} · ${podLabel(pod)}`} onClose={onClose}>
      <label htmlFor="gl-rental">Rental</label>
      <select id="gl-rental" value={id} onChange={(e) => setId(e.target.value)}>
        {pods.map((p) => <option key={p.id} value={p.id}>{p.pod_name} · {podLabel(p)}</option>)}
      </select>
      <label htmlFor="gl-task">Message to your agent</label>
      <textarea id="gl-task" rows={3} value={task} onChange={(e) => setTask(e.target.value)} />
      <div className="lab-caption">Opens a new chat with this message. You review it and press Send.</div>
      <div className="lab-target">{draft}</div>
      <div className="lab-line">
        <span />
        <button className="gl-btn is-strong" type="button" disabled={!task.trim()} onClick={() => {
          window.parent.postMessage({ type: 'moebius:new-chat', draft }, '*')
          onClose()
        }}>Open in chat</button>
      </div>
    </Tool>
  )
}

export function SshTool({ pod, onClose }) {
  const [msg, setMsg] = useState('')
  const cmd = pod.ssh_connect_cmd || pod.starting_ssh_connect_cmd || ''
  return (
    <Tool title="SSH command" subtitle={pod.pod_name} onClose={onClose}>
      <p className="lab-caption">Uses the SSH key you added to Lium.</p>
      <pre style={{ userSelect: 'all' }}>{cmd || 'The command appears once the machine has started.'}</pre>
      <button className="gl-btn" type="button" disabled={!cmd} onClick={async () => {
        const ok = await window.mobius?.clipboard?.writeText(cmd)
        setMsg(ok ? 'Copied.' : 'Select the command above and copy it.')
      }}><Copy width={16} height={16} />Copy command</button>
      <p role="status">{msg}</p>
    </Tool>
  )
}

export function Machines({ access, podsState, pods, usage, history, active, nodes, balance, setupDone, onRent, onGoMarket, onAct, onOpenSetup }) {
  const now = useNow(active)
  const [open, setOpen] = useState(null)
  const running = pods.filter((p) => podState(p).label !== 'Ending')
  const burn = running.reduce((s, p) => s + (Number(p.price) || 0), 0)
  const lasts = burn && balance ? `~${Math.round(balance / burn)} h` : '—'

  const pick = (pred) => nodes.filter((x) => isRentable(x) && x.t !== 'spot' && pred(x)).sort((a, b) => a.p - b.p)[0]
  const picks = [
    ['Cheapest 24 GB', pick((x) => x.v >= 24)],
    ['Most popular', pick((x) => /RTX 4090$/.test(x.g))],
    ['Big models', pick((x) => /H100/.test(x.g))],
  ].filter(([, n]) => n)

  const reminder = setupDone < 3 && (
    <div className="gx-notice"><span>Finish setup to rent · <b>{setupDone} of 3 done</b></span><button className="gx-btn gx-sm" type="button" onClick={onOpenSetup}>Open setup</button></div>
  )

  if (access === 'granted' && pods.length) {
    return (
      <section role="tabpanel" aria-label="My machines">
        <div className="gx-stats">
          <div><small>Running</small><b>{running.length}</b></div>
          <div><small>Spending</small><b>{money(burn)}/h</b></div>
          <div><small>Balance lasts</small><b>{lasts}</b></div>
        </div>
        <div className="gx-table">
          {pods.map((p) => (
            <MachineRow key={p.id} pod={p} usage={usage[p.id]} history={history[p.id]} now={now}
              open={open === p.id} onToggle={() => setOpen(open === p.id ? null : p.id)} onAct={onAct} />
          ))}
        </div>
      </section>
    )
  }

  const loading = access === 'granted' && podsState === 'loading'
  return (
    <section role="tabpanel" aria-label="My machines">
      {reminder}
      <div className="gx-panel gx-empty">
        {loading ? <p className="gx-muted"><span className="gl-spin" /> Loading your machines…</p> : <>
          <h3>{podsState === 'error' ? "Couldn't load your machines" : 'No machines yet'}</h3>
          <p>{podsState === 'error' ? "Lium didn't answer. Try Refresh." : 'Rent a GPU and it shows up here with its cost, time left and live usage.'}</p>
          <button className="gx-btn gx-primary" type="button" onClick={onGoMarket}><Plus width={15} height={15} />Rent a GPU</button>
          {picks.length > 0 && (
            <div className="gx-picks">
              {picks.map(([label, n]) => (
                <button key={label} className="gx-pick" type="button" onClick={() => onRent(n)}>
                  <small>{label}</small><b>{shortGpu(n.g)}</b><span>{n.v} GB · from {money(n.p)}/h</span>
                </button>
              ))}
            </div>
          )}
        </>}
      </div>
    </section>
  )
}
