import React, { useState } from 'react'
import { ArrowUpRight, Check, ChevronRight } from '@openai/apps-sdk-ui/components/Icon'
import { AGENT_KEY_NAME, SIGNUP_URL, money } from '../domain.js'
import { SshPaste } from './Welcome.jsx'
import { Modal } from './Overlays.jsx'

const isAgentKey = (k) => String(k.name).startsWith(AGENT_KEY_NAME)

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
    <Modal title="Spending limits" sub="Above a limit, you're asked once more." onClose={onClose}
      footer={<>
        <button className="gx-btn gx-ghost" type="button" onClick={onClose}>Cancel</button>
        <button className="gx-btn gx-primary" type="button" disabled={!valid}
          onClick={() => { onSave({ day: num(draft.day), mon: num(draft.mon), one: num(draft.one) }); onClose() }}>Save</button>
      </>}>
      {row('day', 'Daily limit', usage.today, `${money(usage.today)} used today`)}
      {row('mon', 'Monthly limit', usage.month, `${money(usage.month)} used in ${month}`)}
      {row('one', 'Per rental', null, 'The most one rental can cost.')}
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
    <Modal title="SSH keys" sub="Added to every new rental." onClose={onClose}
      footer={<button className="gx-btn gx-primary" type="button" onClick={onClose}>Done</button>}>
      {access !== 'granted' ? <p className="gx-muted gx-small">Connect Lium first.</p>
        : keys.length === 0 ? <p className="gx-muted gx-small">No keys yet.</p>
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
        : <div className="gx-btnrow">
          <button className="gx-btn gx-sm" type="button" onClick={() => setPasting(true)}>Paste a key</button>
          <button className="gx-btn gx-sm" type="button" disabled={busy === 'create'} onClick={() => run('create', onCreateKey)}>
            {busy === 'create' ? 'Creating…' : 'Create one for me'}</button>
        </div>)}
      {msg && <p className="gx-small gx-err">{msg}</p>}
    </Modal>
  )
}

function HistoryModal({ ledger, pods, onClose }) {
  const running = new Map(pods.map((p) => [p.pod_name, p]))
  const rows = ledger.slice().reverse()
  const fmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  return (
    <Modal title="Rental history" onClose={onClose}
      footer={<button className="gx-btn gx-primary" type="button" onClick={onClose}>Close</button>}>
      {rows.length === 0 ? <p className="gx-muted gx-small">Nothing yet.</p> : (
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
  setupDone, onOpenSetup }) {
  const [open, setOpen] = useState(null)
  const balance = me?.balance
  const burn = Number(me?.burn_per_hour) || 0
  const connected = access === 'granted'
  const short = (v) => money(v).replace('.00', '')
  const fold = (title, value, onClick) => (
    <button className="gx-fold" type="button" onClick={onClick}>{title}<span>{value} <ChevronRight width={14} height={14} /></span></button>
  )

  return (
    <section role="tabpanel" aria-label="Account">
      <div className="gx-acct">
        <div className="gx-panel gx-box">
          <h3>Balance</h3>
          <div className="gx-big">{balance == null ? '—' : money(balance)}</div>
          {burn > 0 && <p>{money(burn)}/h · about {Math.round(balance / burn)} h left</p>}
          <div className="gx-btnrow" style={{ marginTop: 12 }}>
            <a className="gx-btn gx-primary" href="https://lium.io/billing" target="_blank" rel="noopener noreferrer">Top up <ArrowUpRight width={13} height={13} /></a>
            {connected
              ? <button className="gx-btn gx-ghost" type="button" onClick={onRecheck} disabled={meState === 'loading'}>{meState === 'loading' ? 'Checking…' : 'Refresh'}</button>
              : <a className="gx-btn gx-ghost" href={SIGNUP_URL} target="_blank" rel="noopener noreferrer">Sign up on Lium</a>}
          </div>
        </div>
        <div className="gx-stack">
          {setupDone < 3 && fold('Finish setup', `${setupDone} of 3`, onOpenSetup)}
          {fold('Spending limits', `${short(limits.day)}/day`, () => setOpen('limits'))}
          {fold('SSH keys', connected ? (sshKeys || []).length : '—', () => setOpen('keys'))}
          {fold('Rental history', ledger.length, () => setOpen('history'))}
        </div>
      </div>
      {open === 'limits' && <LimitsModal limits={limits} usage={usage} onSave={onLimits} onClose={() => setOpen(null)} />}
      {open === 'keys' && <KeysModal access={access} sshKeys={sshKeys} onAddKey={onAddKey} onCreateKey={onCreateKey} onRemoveKey={onRemoveKey} onClose={() => setOpen(null)} />}
      {open === 'history' && <HistoryModal ledger={ledger} pods={pods} onClose={() => setOpen(null)} />}
    </section>
  )
}
