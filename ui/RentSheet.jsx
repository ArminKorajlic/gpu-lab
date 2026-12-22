import React, { useState } from 'react'
import { Warning } from '@openai/apps-sdk-ui/components/Icon'
import { BILLING_URL, MIN_BALANCE, SETUPS, TTLS, dateStamp, gpuName, guardCheck, guardUsage, money, placeName, quote } from '../domain.js'
import { Chips, CloseButton, OutLink, Select, Switch } from './Controls.jsx'
import { Dialog } from './Overlays.jsx'

const defaultName = (node) => `${gpuName(node.gpu).replace(/\s+/g, '-').toLowerCase()}-${dateStamp().slice(5)}`

// The first thing in the way of renting, with the button that solves it.
function findProblem({ balance, sshKeys }, short, over, onGoAccount) {
  if (balance == null) return { blocks: true, text: 'Connect Lium first, in Account.' }
  if (short) {
    return { blocks: true, text: `You have ${money(balance)}. Lium needs at least $${MIN_BALANCE}.`,
      fix: <OutLink className="gx-btn" href={BILLING_URL}>Top up on Lium</OutLink> }
  }
  if (sshKeys?.length === 0) {
    return { blocks: true, text: 'Add an SSH key first.', fix: <button className="gx-btn" type="button" onClick={onGoAccount}>Open Account</button> }
  }
  return over ? { text: over } : null
}

function GpuStepper({ gpus, min, max, onPick }) {
  return (
    <div className="gx-stepper">
      <button type="button" aria-label="Fewer GPUs" disabled={gpus <= min} onClick={() => onPick(gpus - 1)}>−</button>
      <output>{gpus}</output>
      <button type="button" aria-label="More GPUs" disabled={gpus >= max} onClick={() => onPick(gpus + 1)}>+</button>
    </div>
  )
}

function Options({ node, choice, set }) {
  const { minGpus, free } = node
  return (
    <>
      {free > minGpus && <div className="gx-sec"><h3>GPUs</h3><GpuStepper gpus={choice.gpus} min={minGpus} max={free} onPick={(gpus) => set({ gpus })} /></div>}
      <div className="gx-sec">
        <h3><label htmlFor="rs-setup">Setup</label></h3>
        <Select id="rs-setup" value={choice.setupId} options={SETUPS.map((s) => [s.id, s.name])} onPick={(setupId) => set({ setupId })} />
        {choice.setupId === 'cuda' && node.cuda < 13 && node.cuda && <p>This machine supports only CUDA {node.cuda}. Pick PyTorch.</p>}
      </div>
      <div className="gx-sec">
        <h3>Stop after</h3>
        <Chips label="Stop after" value={choice.ttl} options={TTLS.map((h) => [h, `${h} h`])} onPick={(ttl) => set({ ttl })} />
        <p>Stopping deletes its files.</p>
      </div>
      <details className="gx-more-options">
        <summary>More options</summary>
        <label htmlFor="rs-name">Name in My machines</label>
        <input id="rs-name" className="gx-input" value={choice.name} maxLength={60} autoComplete="off" enterKeyHint="done"
          onChange={(e) => set({ name: e.target.value.replace(/[^\w.-]/g, '-') })} />
        <Switch on={choice.jupyter} label="Jupyter notebook" onToggle={(jupyter) => set({ jupyter })} />
      </details>
    </>
  )
}

// Configure a machine, then rent it. Renting spends real money, so the
// button opens one more confirmation with the exact maximum cost.
// Only warnings get text: everything else is a label and a number.
export function RentSheet({ node, account, guard, onClose, onRent, onGoAccount }) {
  const [choice, setChoice] = useState(() => ({ gpus: node.minGpus, setupId: 'pytorch', ttl: 2, jupyter: true, name: defaultName(node) }))
  const { perHour, max, short } = quote(node, choice.gpus, choice.ttl, account.balance)
  const over = guardCheck(max, guard.limits, guardUsage(guard.ledger))
  const problem = findProblem(account, short, over, onGoAccount)
  const rent = () => onRent({ ...choice, node, max, over, setup: SETUPS.find((s) => s.id === choice.setupId) })
  return (
    <Dialog className="gx-side gx-sheet" aria-labelledby="rs-title" onClose={onClose}>
      <div className="gx-top">
        <div><h2 id="rs-title">Rent {node.gpu}</h2><p>{placeName(node.city, node.country)} · {node.free <= node.minGpus && `${node.minGpus} × `}{node.memory} GB</p></div>
        <CloseButton onClose={onClose} />
      </div>
      <div className="gx-sheet-body">
        <Options node={node} choice={choice} set={(change) => setChoice({ ...choice, ...change })} />
        <div className="gx-total" aria-live="polite">
          <div><span>Most it can cost</span><strong>{money(max)}</strong></div>
          <small>{money(perHour)} per hour · price locked</small>
        </div>
        {problem && <div className="gx-note" role="status"><Warning width={16} height={16} /><span>{problem.text}</span></div>}
        {problem?.fix}
      </div>
      <div className="gx-sheet-foot">
        <button className="gx-btn gx-lg" type="button" onClick={onClose}>Cancel</button>
        <button className="gx-btn gx-lg gx-primary" type="button" disabled={problem?.blocks || !choice.name} onClick={rent}>Rent for up to {money(max)}</button>
      </div>
    </Dialog>
  )
}
