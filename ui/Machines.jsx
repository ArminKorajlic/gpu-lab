import React, { useEffect, useState } from 'react'
import { ArrowUpRight, ChevronDown, Copy } from '@openai/apps-sdk-ui/components/Icon'
import { cheapestModels, isRentable, money, podLabel, podRemovalAt, podState } from '../domain.js'
import { openChat } from '../agent.js'
import { pastRuns, runOfPod } from '../runs.js'
import { NodeRow } from './Market.jsx'
import { Spark } from './Spark.jsx'
import { PastRuns, RunDetails, RunProgress, trainingCount } from './Training.jsx'

function useNow(active) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [active])
  return now
}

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

function CopySsh({ pod }) {
  const ssh = pod.ssh_connect_cmd || pod.starting_ssh_connect_cmd || ''
  const [copied, setCopied] = useState('')
  const copy = async () => {
    const ok = await window.mobius?.clipboard?.writeText(ssh)
    setCopied(ok ? 'Copied' : 'Select and copy')
    setTimeout(() => setCopied(''), 2000)
  }
  return (
    <div className="gx-ssh">
      <span>{ssh || 'The SSH command appears once the machine has started.'}</span>
      <button className="gx-btn gx-sm" type="button" disabled={!ssh} onClick={copy}><Copy width={13} height={13} />{copied || 'Copy'}</button>
    </div>
  )
}

function MachineFacts({ pod, gpus, history, now }) {
  const ran = pod.created_at ? (now - new Date(pod.created_at).getTime()) / 1000 : null
  const place = where(pod)
  return (
    <>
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
      <CopySsh pod={pod} />
    </>
  )
}

function MachineActions({ pod, run, onAct }) {
  const jupyterHint = pod.jupyter_url ? 'Opens in a new tab' : pod.enable_jupyter ? 'Jupyter is starting' : 'Jupyter was not enabled for this rental'
  return (
    <div className="gx-btnrow">
      <button className="gx-btn gx-sm" type="button" onClick={() => onAct('chat', pod, run)}>{run?.chat_id ? 'Open its chat' : 'Use in chat'}</button>
      <button className="gx-btn gx-sm" type="button" disabled={!pod.jupyter_url} title={jupyterHint}
        onClick={() => window.open(pod.jupyter_url, '_blank', 'noopener,noreferrer')}>Jupyter <ArrowUpRight width={12} height={12} /></button>
      <button className="gx-btn gx-sm" type="button" onClick={() => onAct('extend', pod)}>Extend 1 h</button>
      <span className="gx-sp" />
      <button className="gx-btn gx-sm gx-danger" type="button" onClick={() => onAct('end', pod)}>End rental</button>
    </div>
  )
}

function averageUse(gpus) {
  if (!gpus.length) return null
  return Math.round(gpus.reduce((sum, g) => sum + (Number.isFinite(g.util) ? g.util : 0), 0) / gpus.length)
}

function MachineRow({ pod, run, usage, history, now, open, onToggle, onAct }) {
  const state = podState(pod)
  const removal = podRemovalAt(pod)
  const gpus = usage || []
  const use = averageUse(gpus)
  const facts = <MachineFacts pod={pod} gpus={gpus} history={history} now={now} />
  return (
    <details className="gx-mwrap" open={open}>
      <summary className="gx-mrow" onClick={(e) => { e.preventDefault(); onToggle() }}>
        <span className="gx-name">
          <b><i className={state.tone ? `gx-dot ${state.tone}` : 'gx-dot'} />{pod.pod_name}</b>
          <small>{podLabel(pod)}{state.label !== 'Running' ? ` · ${state.label}` : ''}</small>
        </span>
        <span><b>{run?.dataset?.name || 'No dataset'}</b><small>{run?.model || run?.name || pod.template?.name || ''}</small></span>
        <span className="gx-spark">{run ? <RunProgress run={run} /> : <><small>{use == null ? 'Not training' : `GPU use ${use}%`}</small><Spark values={history?.avg || []} /></>}</span>
        <span className="gx-v" data-label="Cost">{money(pod.spend_to_date, 2)}</span>
        <span className="gx-v" data-label="Stops in">{removal ? human((removal.getTime() - now) / 1000) : 'Not set'}</span>
        <span className="gx-chev" aria-hidden="true"><ChevronDown width={15} height={15} /></span>
      </summary>
      {open && (
        <div className="gx-mdet">
          {run && <RunDetails run={run} />}
          {run ? <details className="gx-extra"><summary>Machine details</summary><div className="gx-stack">{facts}</div></details> : facts}
          <MachineActions pod={pod} run={run} onAct={onAct} />
        </div>
      )}
    </details>
  )
}

function Waiting({ text }) {
  return <p className="gx-muted gx-empty" role="status"><span className="gl-spin" /> {text}</p>
}

function EmptyMachines({ state, feedState, nodes, onRent, onGoMarket }) {
  if (state === 'loading') return <Waiting text="Loading your machines…" />
  if (!nodes.length && feedState === 'loading') return <Waiting text="Loading Lium prices…" />
  if (!nodes.length) return <p className="gx-muted gx-empty" role="status">Lium prices didn't load. Press Refresh.</p>
  const picks = cheapestModels(nodes)
  return (
    <>
      <div className="gx-meta">
        <span>{state === 'error' ? "Couldn't load your machines. Press Refresh." : 'Nothing rented yet. Cheapest right now:'}</span>
      </div>
      <div className="gx-table" role="table" aria-label="Cheapest GPUs">
        {picks.map((n) => <NodeRow key={n.id} node={n} onOpen={(x) => isRentable(x) && onRent(x)} onRent={onRent} />)}
        <button className="gx-more" type="button" onClick={onGoMarket}>See all GPUs</button>
      </div>
    </>
  )
}

function RentedMachines({ pods, runs, usage, history, now, onAct }) {
  const [open, setOpen] = useState(undefined) // undefined: nothing pressed yet, so the training one is open
  const running = pods.filter((p) => podState(p).label !== 'Ending')
  const rows = pods.map((pod) => ({ pod, run: runOfPod(runs, pod) })).sort((a, b) => !!b.run - !!a.run)
  const shown = open === undefined ? rows.find((r) => r.run)?.pod.id : open
  return (
    <>
      <div className="gx-stats">
        <div><small>Running</small><b>{running.length}</b></div>
        <div><small>Training</small><b>{trainingCount(rows.map((r) => r.run))}</b></div>
        <div><small>Spending</small><b>{money(running.reduce((s, p) => s + (Number(p.price) || 0), 0))}/h</b></div>
      </div>
      <div className="gx-table">
        <div className="gx-mrow gx-mhead gx-hide-sm" aria-hidden="true">{['Machine', 'Dataset and model', 'Progress', 'Cost', 'Stops in', ''].map((t) => <span key={t}>{t}</span>)}</div>
        {rows.map(({ pod, run }) => (
          <MachineRow key={pod.id} pod={pod} run={run} usage={usage[pod.id]} history={history[pod.id]} now={now}
            open={shown === pod.id} onToggle={() => setOpen(shown === pod.id ? null : pod.id)} onAct={onAct} />
        ))}
      </div>
    </>
  )
}

export function Machines({ access, podsState, pods, runs, usage, history, active, nodes, feedState, setupDone, setupKnown, onRent, onGoMarket, onAct, onOpenSetup, onDownload }) {
  const now = useNow(active)
  const hasPods = access === 'granted' && pods.length > 0
  const podsKnown = podsState === 'ok' || podsState === 'balance'
  return (
    <section role="tabpanel" aria-label="My machines">
      {!hasPods && setupKnown && setupDone < 3 && (
        <div className="gx-notice"><span>Setup: <b>{setupDone} of 3</b></span><button className="gx-btn gx-sm" type="button" onClick={onOpenSetup}>Continue</button></div>
      )}
      {hasPods ? <RentedMachines pods={pods} runs={runs} usage={usage} history={history} now={now} onAct={onAct} />
        : <EmptyMachines state={access === 'granted' ? podsState : 'idle'} feedState={feedState} nodes={nodes} onRent={onRent} onGoMarket={onGoMarket} />}
      <PastRuns runs={pastRuns(runs, pods, podsKnown, now)} onOpenChat={openChat} onDownload={onDownload} />
    </section>
  )
}
