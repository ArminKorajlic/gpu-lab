import React, { useEffect, useRef, useState } from 'react'
import { Check, Lock, Warning, X } from '@openai/apps-sdk-ui/components/Icon'
import { SETUPS, TTLS, guardCheck, money, quote } from '../domain.js'
import { useModal } from './Overlays.jsx'

// Configure a machine, then rent it. Renting spends real money, so the
// button opens one more confirmation with the exact maximum cost.
export function RentSheet({ node, paused, balance, sshCount, limits, usage, onClose, onRent, onGoAccount }) {
  const ref = useRef(null)
  const minN = Math.max(1, node.m)
  const maxN = Math.max(minN, node.a)
  const [gpus, setGpus] = useState(minN)
  const [setup, setSetup] = useState('pytorch')
  const [ttl, setTtl] = useState(2)
  const [jupyter, setJupyter] = useState(true)
  const [name, setName] = useState(() => `${node.g.replace(/^NVIDIA |GeForce /g, '').replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().slice(5, 10)}`)
  const [shown, setShown] = useState(false)
  useModal(true, onClose, ref)
  useEffect(() => { const t = setTimeout(() => setShown(true), 10); return () => clearTimeout(t) }, [])

  const q = quote(node, gpus, ttl, balance)
  const over = guardCheck(q.max, limits, usage)
  const short = balance != null && q.after < 0
  const noKey = sshCount === 0
  const blocked = short || noKey || balance == null || !name.trim()
  const chosen = SETUPS.find((s) => s.id === setup)
  const cudaWarn = setup === 'cuda' && node.cuda && node.cuda < 13

  let note
  if (balance == null) note = { tone: 'is-warn', text: 'Connect your Lium key to rent. Open Account to check.' }
  else if (short) note = { tone: 'is-warn', text: `Not enough balance: this needs up to ${money(q.max)}, you have ${money(balance)}. Top up on lium.io or pick a shorter auto-stop.` }
  else if (noKey) note = { tone: 'is-warn', text: 'Lium needs an SSH key to start a machine. Add yours once in Account.' }
  else if (over) note = { tone: 'is-warn', text: `${over} You'll be asked to confirm once more.` }
  else note = { tone: 'is-ok', text: `Within your spending guard: ${money(Math.max(0, limits.day - usage.today))} left today.` }

  return (
    <>
      <div className={`gl-scrim${shown ? ' is-open' : ''}`} onClick={onClose} />
      <aside className={`gl-sheet${shown ? ' is-open' : ''}`} inert={!!paused} ref={ref} role="dialog" aria-modal="true" aria-labelledby="rs-title">
        <div className="gl-sheet-head">
          <div><h2 id="rs-title">Rent {node.g}</h2>
            <p>{[node.ci, node.co].filter(Boolean).join(', ')} · {node.v} GB per GPU · {node.c} CPUs · {node.r} GB RAM</p></div>
          <button className="gl-btn is-icon is-ghost" type="button" onClick={onClose} aria-label="Close"><X width={16} height={16} /></button>
        </div>
        <div className="gl-sheet-body">
          <div className="gl-sec">
            <h3>Name</h3>
            <label className="gl-search"><span className="gl-sr">Rental name</span>
              <input value={name} maxLength={60} autoComplete="off" enterKeyHint="done" onChange={(e) => setName(e.target.value.replace(/[^\w.-]/g, '-'))} /></label>
          </div>
          <div className="gl-sec">
            <h3>GPUs</h3>
            <div className="gl-stepper">
              <button type="button" aria-label="Fewer GPUs" disabled={gpus <= minN} onClick={() => setGpus(gpus - 1)}>−</button>
              <output>{gpus}</output>
              <button type="button" aria-label="More GPUs" disabled={gpus >= maxN} onClick={() => setGpus(gpus + 1)}>+</button>
            </div>
            <p>{maxN === minN ? (minN > 1 ? `This machine is rented as a whole: ${minN} GPUs.` : 'One GPU free on this machine.') : `From ${minN} to ${maxN} GPUs on this machine.`}</p>
          </div>
          <div className="gl-sec">
            <h3>Setup</h3>
            <div className="gl-opts" role="radiogroup" aria-label="Setup">
              {SETUPS.map((s) => (
                <button key={s.id} className="gl-opt" type="button" role="radio" aria-checked={s.id === setup} onClick={() => setSetup(s.id)}>
                  <span className="gl-radio" /><span><b>{s.name}</b><small>{s.desc}</small></span>
                </button>
              ))}
            </div>
            {cudaWarn && <p>This machine's driver supports CUDA {node.cuda}. Pick PyTorch instead.</p>}
          </div>
          <div className="gl-sec">
            <h3>Auto-stop</h3>
            <div className="gl-chips" role="group" aria-label="Auto-stop after" style={{ margin: 0 }}>
              {TTLS.map((h) => <button key={h} className="gl-chip" type="button" aria-pressed={h === ttl} onClick={() => setTtl(h)}>{h} h</button>)}
            </div>
            <p>Auto-stop deletes local files. Save results first.</p>
          </div>
          <div className="gl-sec">
            <label className="gl-toggle"><input type="checkbox" checked={jupyter} onChange={(e) => setJupyter(e.target.checked)} /> Enable Jupyter · opens in a new tab</label>
          </div>
          <div className="gl-sec">
            <h3>Price</h3>
            <div className="gl-quote">
              <div className="gl-kv"><span>{gpus} × {money(node.p)} per GPU-hour</span><span>{money(q.perH)} / hour</span></div>
              <div className="gl-kv"><span>Billed per second, at most {ttl} h</span><span /></div>
              <div className="gl-kv is-total"><span>Most it can cost</span><span>{money(q.max)}</span></div>
              <div className="gl-kv"><span>Balance afterwards, at least</span><span>{q.after == null ? '—' : money(q.after)}</span></div>
            </div>
          </div>
          <div className={`gl-note ${note.tone}`}>
            {note.tone === 'is-ok' ? <Check width={16} height={16} /> : <Warning width={16} height={16} />}
            <span>{note.text} {noKey && balance != null && !short && <button className="gl-btn is-sm is-ghost" type="button" onClick={onGoAccount}>Open Account</button>}</span>
          </div>
          <div className="gl-note is-info"><Lock width={16} height={16} /><span>Price locked at {money(node.p)}/GPU·h. If it changes, nothing is rented.</span></div>
        </div>
        <div className="gl-sheet-foot">
          <div className="gl-summary" aria-live="polite"><span>Auto-stop: {ttl} h</span><strong>Max {money(q.max)}</strong></div>
          <button className="gl-btn" type="button" onClick={onClose}>Cancel</button>
          <button className="gl-btn is-strong" type="button" disabled={blocked}
            onClick={() => onRent({ node, gpus, setup: chosen, ttl, jupyter, name: name.trim(), max: q.max, over })}>
            {short ? 'Not enough balance' : `Rent for up to ${money(q.max)}`}
          </button>
        </div>
      </aside>
    </>
  )
}
