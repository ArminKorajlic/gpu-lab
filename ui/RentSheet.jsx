import React, { useEffect, useRef, useState } from 'react'
import { Warning, X } from '@openai/apps-sdk-ui/components/Icon'
import { SETUPS, TTLS, guardCheck, money, quote } from '../domain.js'
import { useModal } from './Overlays.jsx'

// Configure a machine, then rent it. Renting spends real money, so the
// button opens one more confirmation with the exact maximum cost.
// Only warnings get text: everything else is a label and a number.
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

  let warning = ''
  if (balance == null) warning = 'Connect Lium first, in Account.'
  else if (short) warning = `You have ${money(balance)}. Lium needs at least $10.`
  else if (noKey) warning = 'Add an SSH key first.'
  else if (over) warning = over

  return (
    <>
      <div className={`gl-scrim${shown ? ' is-open' : ''}`} onClick={onClose} />
      <aside className={`gl-sheet${shown ? ' is-open' : ''}`} inert={!!paused} ref={ref} role="dialog" aria-modal="true" aria-labelledby="rs-title">
        <div className="gl-sheet-head">
          <div><h2 id="rs-title">Rent {node.g}</h2>
            <p>{[node.ci, node.co].filter(Boolean).join(', ')} · {maxN === minN && `${minN} × `}{node.v} GB</p></div>
          <button className="gl-btn is-icon is-ghost" type="button" onClick={onClose} aria-label="Close"><X width={16} height={16} /></button>
        </div>
        <div className="gl-sheet-body">
          {maxN > minN && (
            <div className="gl-sec">
              <h3>GPUs</h3>
              <div className="gl-stepper">
                <button type="button" aria-label="Fewer GPUs" disabled={gpus <= minN} onClick={() => setGpus(gpus - 1)}>−</button>
                <output>{gpus}</output>
                <button type="button" aria-label="More GPUs" disabled={gpus >= maxN} onClick={() => setGpus(gpus + 1)}>+</button>
              </div>
            </div>
          )}
          <div className="gl-sec">
            <h3><label htmlFor="rs-setup">Setup</label></h3>
            <select id="rs-setup" className="gl-select gl-wide" value={setup} onChange={(e) => setSetup(e.target.value)}>
              {SETUPS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            {cudaWarn && <p>This machine supports only CUDA {node.cuda}. Pick PyTorch.</p>}
          </div>
          <div className="gl-sec">
            <h3>Stop after</h3>
            <div className="gl-chips" role="group" aria-label="Stop after" style={{ margin: 0 }}>
              {TTLS.map((h) => <button key={h} className="gl-chip" type="button" aria-pressed={h === ttl} onClick={() => setTtl(h)}>{h} h</button>)}
            </div>
            <p>Stopping deletes its files.</p>
          </div>
          <details className="gl-more">
            <summary>More options</summary>
            <label className="gl-fieldname" htmlFor="rs-name">Name in My machines</label>
            <div className="gl-search">
              <input id="rs-name" value={name} maxLength={60} autoComplete="off" enterKeyHint="done" onChange={(e) => setName(e.target.value.replace(/[^\w.-]/g, '-'))} /></div>
            <label className="gl-toggle"><input type="checkbox" checked={jupyter} onChange={(e) => setJupyter(e.target.checked)} /> Jupyter notebook</label>
          </details>
          <div className="gl-total" aria-live="polite">
            <div><span>Most it can cost</span><strong>{money(q.max)}</strong></div>
            <small>{money(q.perH)} per hour · price locked</small>
          </div>
          {warning && <div className="gl-note is-warn" role="status"><Warning width={16} height={16} /><span>{warning}</span></div>}
          {short && <a className="gl-btn is-sm" href="https://lium.io/billing" target="_blank" rel="noopener noreferrer">Top up on Lium</a>}
          {noKey && balance != null && !short && <button className="gl-btn is-sm" type="button" onClick={onGoAccount}>Open Account</button>}
        </div>
        <div className="gl-sheet-foot">
          <button className="gl-btn" type="button" onClick={onClose}>Cancel</button>
          <button className="gl-btn is-strong" type="button" disabled={blocked}
            onClick={() => onRent({ node, gpus, setup: chosen, ttl, jupyter, name: name.trim(), max: q.max, over })}>
            Rent for up to {money(q.max)}
          </button>
        </div>
      </aside>
    </>
  )
}
