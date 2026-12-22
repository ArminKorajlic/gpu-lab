import React, { useState } from 'react'
import { ArrowUpRight, ChevronDown, Copy } from '@openai/apps-sdk-ui/components/Icon'
import { averageUse, cheapestModels, isRentable, money, placeName, podLabel, podRemovalAt, podState } from '../domain.js'
import { openChat, openTab, startChat, usePolling } from '../host.js'
import { isTraining, pastRuns, runOfPod } from '../runs.js'
import { STEPS } from '../setup.js'
import { Meter, NoPrices, Waiting } from './Controls.jsx'
import { NodeRow } from './Market.jsx'
import { Spark } from './Spark.jsx'
import { PastRuns, RunDetails, RunProgress } from './Training.jsx'

const COLUMNS = ['Machine', 'Dataset and model', 'Progress', 'Cost', 'Stops in', '']

function useNow(active) {
  const [now, setNow] = useState(Date.now())
  usePolling(() => setNow(Date.now()), 1000, active)
  return now
}

function human(seconds) {
  if (seconds == null) return '—'
  const minutes = Math.max(0, Math.floor(seconds / 60))
  const hours = Math.floor(minutes / 60)
  return hours ? `${hours} h ${minutes % 60} min` : `${minutes} min`
}
function where(pod) {
  const loc = pod.executor?.location || pod.executor || {}
  return placeName(loc.city, loc.country)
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
        <Meter percent={mem ? (gpu.memUsed / gpu.memTotal) * 100 : 0} />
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

function MachineFacts({ pod, usage, now }) {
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
        {usage?.gpus.length ? usage.gpus.map((g) => <GpuLine key={g.index} gpu={g} history={usage.each[g.index]} />)
          : <p className="gx-muted gx-small">GPU readings appear once the machine is running.</p>}
      </div>
      <CopySsh pod={pod} />
    </>
  )
}

function MachineActions({ pod, run, actions }) {
  const jupyterHint = pod.jupyter_url ? 'Opens in a new tab' : pod.enable_jupyter ? 'Jupyter is starting' : 'Jupyter was not enabled for this rental'
  return (
    <div className="gx-btnrow">
      {run?.chat_id ? <button className="gx-btn gx-sm" type="button" onClick={() => openChat(run.chat_id)}>Open its chat</button>
        : <button className="gx-btn gx-sm" type="button" onClick={() => startChat(pod)}>Use in chat</button>}
      <button className="gx-btn gx-sm" type="button" disabled={!pod.jupyter_url} title={jupyterHint} onClick={() => openTab(pod.jupyter_url)}>Jupyter <ArrowUpRight width={12} height={12} /></button>
      <button className="gx-btn gx-sm" type="button" onClick={() => actions.extend(pod)}>Extend 1 h</button>
      <span className="gx-sp" />
      <button className="gx-btn gx-sm gx-danger" type="button" onClick={() => actions.end(pod)}>End rental</button>
    </div>
  )
}

function GpuUse({ usage }) {
  const use = usage && averageUse(usage.gpus)
  return <><small>{use == null ? 'Not training' : `GPU use ${Math.round(use)}%`}</small><Spark values={usage?.average || []} /></>
}

function MachineSummary({ pod, run, usage, now }) {
  const state = podState(pod)
  const removal = podRemovalAt(pod)
  return (
    <>
      <span className="gx-name">
        <b><i className={`gx-dot ${state.tone}`} />{pod.pod_name}</b>
        <small>{podLabel(pod)}{state.label !== 'Running' && ` · ${state.label}`}</small>
      </span>
      <span><b>{run?.dataset?.name || 'No dataset'}</b><small>{run?.model || run?.name || pod.template?.name || ''}</small></span>
      <span className="gx-spark">{run ? <RunProgress run={run} /> : <GpuUse usage={usage} />}</span>
      <span className="gx-v" data-label="Cost">{money(pod.spend_to_date)}</span>
      <span className="gx-v" data-label="Stops in">{removal ? human((removal.getTime() - now) / 1000) : 'Not set'}</span>
      <span className="gx-chev" aria-hidden="true"><ChevronDown width={15} height={15} /></span>
    </>
  )
}

function MachineRow({ open, onToggle, actions, ...machine }) {
  const { pod, run } = machine
  const facts = <MachineFacts {...machine} />
  return (
    <details className="gx-mwrap" open={open}>
      <summary className="gx-mrow" onClick={(e) => { e.preventDefault(); onToggle() }}><MachineSummary {...machine} /></summary>
      {open && (
        <div className="gx-mdet">
          {run && <RunDetails run={run} />}
          {run ? <details className="gx-extra"><summary>Machine details</summary><div className="gx-stack">{facts}</div></details> : facts}
          <MachineActions pod={pod} run={run} actions={actions} />
        </div>
      )}
    </details>
  )
}

function EmptyMachines({ state, feed, onRent, onGoMarket }) {
  if (state === 'loading') return <Waiting text="Loading your machines…" />
  if (!feed.nodes.length) return <NoPrices feed={feed} />
  return (
    <>
      <div className="gx-meta">
        <span>{state === 'error' ? "Couldn't load your machines. Press Refresh." : 'Nothing rented yet. Cheapest right now:'}</span>
      </div>
      <div className="gx-table" role="table" aria-label="Cheapest GPUs">
        {cheapestModels(feed.nodes).map((node) => <NodeRow key={node.id} node={node} onOpen={(n) => isRentable(n) && onRent(n)} onRent={onRent} />)}
        <button className="gx-more" type="button" onClick={onGoMarket}>See all GPUs</button>
      </div>
    </>
  )
}

function RentedMachines({ pods, runs, usage, now, actions }) {
  const [open, setOpen] = useState(undefined) // undefined: nothing pressed yet, so the training one is open
  const running = pods.filter((p) => podState(p).label !== 'Ending')
  const rows = pods.map((pod) => ({ pod, run: runOfPod(runs, pod) })).sort((a, b) => !!b.run - !!a.run)
  const shown = open === undefined ? rows.find((r) => r.run)?.pod.id : open
  return (
    <>
      <div className="gx-stats">
        <div><small>Running</small><b>{running.length}</b></div>
        <div><small>Training</small><b>{rows.filter((r) => isTraining(r.run)).length}</b></div>
        <div><small>Spending</small><b>{money(running.reduce((s, p) => s + (Number(p.price) || 0), 0))}/h</b></div>
      </div>
      <div className="gx-table">
        <div className="gx-mrow gx-mhead gx-hide-sm" aria-hidden="true">{COLUMNS.map((t) => <span key={t}>{t}</span>)}</div>
        {rows.map(({ pod, run }) => (
          <MachineRow key={pod.id} pod={pod} run={run} usage={usage[pod.id]} now={now} actions={actions}
            open={shown === pod.id} onToggle={() => setOpen(shown === pod.id ? null : pod.id)} />
        ))}
      </div>
    </>
  )
}

export function Machines({ account, pods, runs, usage, feed, setup, active, actions, say, onRent, onGoMarket, onOpenSetup }) {
  const now = useNow(active)
  const hasPods = account.connected && pods.list.length > 0
  const podsKnown = pods.state === 'ok' || pods.state === 'balance'
  return (
    <section role="tabpanel" aria-label="My machines">
      {!hasPods && setup.known && setup.count < STEPS.length && (
        <div className="gx-notice"><span>Setup: <b>{setup.count} of {STEPS.length}</b></span><button className="gx-btn gx-sm" type="button" onClick={onOpenSetup}>Continue</button></div>
      )}
      {hasPods ? <RentedMachines pods={pods.list} runs={runs} usage={usage} now={now} actions={actions} />
        : <EmptyMachines state={account.connected && pods.state} feed={feed} onRent={onRent} onGoMarket={onGoMarket} />}
      <PastRuns runs={pastRuns(runs, pods.list, podsKnown, now)} say={say} />
    </section>
  )
}
