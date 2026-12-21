import React, { useState } from 'react'
import { ArrowUpRight, Check, ChevronRight } from '@openai/apps-sdk-ui/components/Icon'
import { AGENT_KEY_NAME, money } from '../domain.js'
import { stepStatus, SshPaste } from './Welcome.jsx'
import { Modal } from './Overlays.jsx'

const isAgentKey = (k) => String(k.name).startsWith(AGENT_KEY_NAME)

function Done() { return <span className="gx-ok"><Check width={14} height={14} />Done</span> }

function MoneyField({ label, value, onChange }) {
  return (
    <label className="gx-money">$
      <input type="text" inputMode="decimal" autoComplete="off" enterKeyHint="done" aria-label={`${label} in dollars`} value={value}
        onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

function LimitsModal({ limits, usage, onSave, onClose }) {
  const [draft, setDraft] = useState({ day: String(limits.day), mon: String(limits.mon), one: String(limits.one) })
  const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : null }
  const valid = ['day', 'mon', 'one'].every((k) => num(draft[k]) != null)
  const month = new Intl.DateTimeFormat(undefined, { month: 'long' }).format(new Date())
  const row = (key, label, spent, note) => {
    const lim = num(draft[key]) || 0
    const pct = spent == null ? null : lim ? Math.min(100, (spent / lim) * 100) : 100
    return (
      <div className="gx-lim">
        <div className="gx-limrow"><span>{label}</span><MoneyField label={label} value={draft[key]} onChange={(v) => setDraft({ ...draft, [key]: v })} /></div>
        {pct != null && <div className={`gx-membar${pct >= 80 ? ' is-warn' : ''}`}><i style={{ width: pct + '%' }} /></div>}
        <small>{note}</small>
      </div>
    )
  }
  return (
    <Modal title="Spending limits" sub="Rentals past a limit ask you once more. Running jobs continue." onClose={onClose}
      footer={<>
        <button className="gx-btn gx-ghost" type="button" onClick={onClose}>Cancel</button>
        <button className="gx-btn gx-primary" type="button" disabled={!valid}
          onClick={() => { onSave({ day: num(draft.day), mon: num(draft.mon), one: num(draft.one) }); onClose() }}>Save</button>
      </>}>
      {row('day', 'Daily limit', usage.today, `${money(usage.today)} of ${money(num(draft.day) || 0)} started today`)}
      {row('mon', 'Monthly limit', usage.month, `${money(usage.month)} of ${money(num(draft.mon) || 0)} started in ${month}`)}
      {row('one', 'Per rental', null, 'Counts the most a rental can cost before its auto-stop.')}
    </Modal>
  )
}

function KeysModal({ access, sshKeys, onAddKey, onCreateKey, onRemoveKey, onClose }) {
  const [pasting, setPasting] = useState(false)
  const [busy, setBusy] = useState('')
  const [confirmId, setConfirmId] = useState(null)
  const [msg, setMsg] = useState('')
  const keys = sshKeys || []
  const run = async (tag, fn) => { setBusy(tag); setMsg(''); try { await fn() } catch (e) { setMsg(e.message) } setBusy('') }
  return (
    <Modal title="SSH keys and connection" sub="Keys on your Lium account go on every new rental." onClose={onClose}
      footer={<button className="gx-btn gx-primary" type="button" onClick={onClose}>Done</button>}>
      {access !== 'granted' ? <p className="gx-muted gx-small">Connect your Lium account to see and add keys.</p>
        : keys.length === 0 ? <p className="gx-muted gx-small">No keys on Lium yet. Lium needs one to start a machine.</p>
          : keys.map((k) => (
            <div className="gx-keyrow" key={k.id}>
              <div><b>{isAgentKey(k) ? 'Möbius agent' : k.name}</b><small>{String(k.public_key || '').slice(0, 48)}…</small></div>
              {confirmId === k.id ? (
                <span className="gx-confirm">Remove from Lium?
                  <button className="gx-btn gx-sm" type="button" onClick={() => setConfirmId(null)}>Keep</button>
                  <button className="gx-btn gx-sm gx-danger" type="button" disabled={busy === k.id}
                    onClick={() => run(k.id, async () => { await onRemoveKey(k.id); setConfirmId(null) })}>{busy === k.id ? 'Removing…' : 'Remove'}</button>
                </span>
              ) : (
                <span className="gx-keyright">
                  {isAgentKey(k) && <span className="gx-ok gx-hide-sm"><Check width={14} height={14} />Agent can connect</span>}
                  <button className="gx-btn gx-ghost gx-sm" type="button" onClick={() => setConfirmId(k.id)}>Remove</button>
                </span>
              )}
            </div>
          ))}
      {access === 'granted' && (pasting
        ? <SshPaste onCancel={() => setPasting(false)} onSave={async (pub) => { await onAddKey(pub); setPasting(false) }} />
        : <div className="gx-row">
          <button className="gx-btn gx-sm" type="button" onClick={() => setPasting(true)}>Paste a key</button>
          <button className="gx-btn gx-sm" type="button" disabled={busy === 'create'} onClick={() => run('create', onCreateKey)}>
            {busy === 'create' ? 'Creating…' : 'Create one for me'}</button>
        </div>)}
      {msg && <p className="gx-small gx-err">{msg}</p>}
      <div className="gx-kv"><span>Lium connection</span>{access === 'granted' ? <span className="gx-ok"><Check width={14} height={14} />Connected · key in your vault</span> : <span className="gx-muted">Not connected</span>}</div>
      <div className="gx-kv"><span>Can move money</span><span className="gx-muted">No · top-ups happen on lium.io</span></div>
    </Modal>
  )
}

function HistoryModal({ ledger, pods, onClose }) {
  const running = new Map(pods.map((p) => [p.pod_name, p]))
  const rows = ledger.slice().reverse()
  const fmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  return (
    <Modal title="Rental history" sub="Rentals started from GPU Lab, newest first." onClose={onClose}
      footer={<button className="gx-btn gx-primary" type="button" onClick={onClose}>Close</button>}>
      {rows.length === 0 ? <p className="gx-muted gx-small">Nothing yet. Rentals you start here appear in this list.</p> : (
        <table className="gx-hist">
          <thead><tr><th>Rental</th><th>GPU</th><th className="gx-hide-sm">Started</th><th>Cost</th></tr></thead>
          <tbody>
            {rows.map((e) => {
              const pod = running.get(e.name)
              return (
                <tr key={e.id}>
                  <td>{e.name}</td><td className="gx-muted">{e.gpu}</td><td className="gx-muted gx-hide-sm">{fmt.format(new Date(e.at))}</td>
                  <td>{pod ? <>{money(pod.spend_to_date)} <small className="gx-muted">so far</small></> : <><small className="gx-muted">up to</small> {money(e.max)}</>}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </Modal>
  )
}

export function Account({ access, me, meState, limits, usage, ledger, sshKeys, pods, onLimits, onRecheck, onAddKey, onCreateKey, onRemoveKey,
  setupCtx, setupDone, onOpenSetup }) {
  const [open, setOpen] = useState(null)
  const balance = me?.balance
  const burn = Number(me?.burn_per_hour) || 0
  const keys = sshKeys || []
  const status = (id) => { const st = stepStatus(id, setupCtx); return st === 'done' ? <Done /> : <span className="gx-muted">{st === 'skipped' ? 'Skipped' : 'Not set up'}</span> }

  return (
    <section role="tabpanel" aria-label="Account">
      <div className="gx-acct">
        <div className="gx-panel gx-box">
          <h3>Balance</h3><p>Billed per second from your Lium balance.</p>
          <div className="gx-big">{balance == null ? '—' : money(balance)}</div>
          <div className="gx-kv"><span>Spending now</span><span>{burn ? `${money(burn)} / hour` : 'nothing running'}</span></div>
          <div className="gx-kv"><span>Lasts at this rate</span><span>{burn && balance ? `about ${Math.round(balance / burn)} hours` : '—'}</span></div>
          <div className="gx-row" style={{ marginTop: 12 }}>
            <a className="gx-btn gx-primary" href="https://lium.io/billing" target="_blank" rel="noopener noreferrer">Top up on lium.io <ArrowUpRight width={13} height={13} /></a>
            <button className="gx-btn gx-ghost" type="button" onClick={onRecheck} disabled={meState === 'loading'}>{meState === 'loading' ? 'Checking…' : 'Check balance'}</button>
          </div>
        </div>
        <div className="gx-stack">
          <div className="gx-panel gx-box">
            <h3>Setup</h3><p>{setupDone === 3 ? 'All set.' : `${setupDone} of 3 done.`}</p>
            <div className="gx-kv"><span>Lium account</span>{status('lium')}</div>
            <div className="gx-kv"><span>Balance</span>{status('balance')}</div>
            <div className="gx-kv"><span>SSH access</span>{status('ssh')}</div>
            {setupDone < 3 && <button className="gx-btn gx-sm" type="button" style={{ marginTop: 10 }} onClick={onOpenSetup}>Open setup</button>}
          </div>
          <button className="gx-fold" type="button" onClick={() => setOpen('limits')}>Spending limits
            <span>{money(limits.day).replace('.00', '')}/day · {money(limits.mon).replace('.00', '')}/month · {money(limits.one).replace('.00', '')} per rental <ChevronRight width={14} height={14} /></span></button>
          <button className="gx-fold" type="button" onClick={() => setOpen('keys')}>SSH keys and connection
            <span>{access === 'granted' ? `${keys.length} key${keys.length === 1 ? '' : 's'} · connected` : 'not connected'} <ChevronRight width={14} height={14} /></span></button>
          <button className="gx-fold" type="button" onClick={() => setOpen('history')}>Rental history
            <span>{ledger.length} started here <ChevronRight width={14} height={14} /></span></button>
        </div>
      </div>
      {open === 'limits' && <LimitsModal limits={limits} usage={usage} onSave={onLimits} onClose={() => setOpen(null)} />}
      {open === 'keys' && <KeysModal access={access} sshKeys={sshKeys} onAddKey={onAddKey} onCreateKey={onCreateKey} onRemoveKey={onRemoveKey} onClose={() => setOpen(null)} />}
      {open === 'history' && <HistoryModal ledger={ledger} pods={pods} onClose={() => setOpen(null)} />}
    </section>
  )
}
