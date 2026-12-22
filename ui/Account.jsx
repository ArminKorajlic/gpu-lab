import React, { useState } from 'react'
import { ArrowUpRight, Check, ChevronRight } from '@openai/apps-sdk-ui/components/Icon'
import { isAgentKey } from '../account.js'
import { BILLING_URL, SIGNUP_URL, guardUsage, hoursLeft, money } from '../domain.js'
import { useTask } from '../host.js'
import { STEPS } from '../setup.js'
import { Meter, OutLink } from './Controls.jsx'
import { Modal } from './Overlays.jsx'
import { AddSshKey } from './SshKeys.jsx'

const toAmount = (text) => {
  const amount = parseFloat(String(text).replace(',', '.'))
  return amount >= 0 ? amount : null
}

function LimitRow({ label, value, spent, note, onChange }) {
  const limit = toAmount(value)
  const percent = limit ? (spent / limit) * 100 : 100
  return (
    <div className="gx-lim">
      <div className="gx-limrow"><span>{label}</span>
        <label className="gx-money">$
          <input type="text" inputMode="decimal" autoComplete="off" enterKeyHint="done" aria-label={`${label} in dollars`} value={value} onChange={(e) => onChange(e.target.value)} />
        </label>
      </div>
      {spent != null && <Meter percent={percent} warn={percent >= 80} />}
      <small>{note}</small>
    </div>
  )
}

function LimitsModal({ guard, onClose }) {
  const [draft, setDraft] = useState(guard.limits)
  const { today, month } = guardUsage(guard.ledger)
  const monthName = new Intl.DateTimeFormat(undefined, { month: 'long' }).format(new Date())
  const rows = [
    { key: 'day', label: 'Daily limit', spent: today, note: `${money(today)} used today` },
    { key: 'mon', label: 'Monthly limit', spent: month, note: `${money(month)} used in ${monthName}` },
    { key: 'one', label: 'Per rental', note: 'The most one rental can cost.' },
  ]
  const limits = Object.fromEntries(rows.map(({ key }) => [key, toAmount(draft[key])]))
  const valid = Object.values(limits).every((amount) => amount != null)
  const save = () => { guard.save((g) => ({ ...g, limits })); onClose() }
  return (
    <Modal title="Spending limits" sub="Above a limit, you're asked once more." onClose={onClose}
      footer={<>
        <button className="gx-btn gx-ghost" type="button" onClick={onClose}>Cancel</button>
        <button className="gx-btn gx-primary" type="button" disabled={!valid} onClick={save}>Save</button>
      </>}>
      {rows.map(({ key, ...row }) => <LimitRow key={key} {...row} value={draft[key]} onChange={(value) => setDraft({ ...draft, [key]: value })} />)}
    </Modal>
  )
}

function KeyRow({ sshKey, onRemove }) {
  const [asking, setAsking] = useState(false)
  const { busy, error, run } = useTask()
  const agent = isAgentKey(sshKey)
  return (
    <div className="gx-keyrow">
      <div><b>{agent ? 'Möbius agent' : sshKey.name}</b><small>{error || `${String(sshKey.public_key || '').slice(0, 48)}…`}</small></div>
      {asking ? (
        <span className="gx-keyright">Remove from Lium?
          <button className="gx-btn gx-sm" type="button" onClick={() => setAsking(false)}>Keep</button>
          <button className="gx-btn gx-sm gx-danger" type="button" disabled={!!busy} onClick={() => run('remove', () => onRemove(sshKey.id))}>{busy ? 'Removing…' : 'Remove'}</button>
        </span>
      ) : (
        <span className="gx-keyright">
          {agent && <span className="gx-ok gx-hide-sm"><Check width={14} height={14} />Agent can connect</span>}
          <button className="gx-btn gx-ghost gx-sm" type="button" onClick={() => setAsking(true)}>Remove</button>
        </span>
      )}
    </div>
  )
}

function KeysModal({ account, onClose }) {
  const keys = account.sshKeys || []
  return (
    <Modal title="SSH keys" sub="Added to every new rental." onClose={onClose}>
      {!account.connected ? <p className="gx-muted gx-small">Connect Lium first.</p> : (
        <>
          {keys.length === 0 && <p className="gx-muted gx-small">No keys yet.</p>}
          {keys.map((key) => <KeyRow key={key.id} sshKey={key} onRemove={account.removeKey} />)}
          <AddSshKey account={account} />
        </>
      )}
    </Modal>
  )
}

function HistoryModal({ ledger, pods, onClose }) {
  const running = new Map(pods.map((p) => [p.pod_name, p]))
  const rows = ledger.slice().reverse()
  const fmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  return (
    <Modal title="Rental history" onClose={onClose}>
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

function Balance({ account }) {
  const { connected, balance, burn, load, loading } = account
  return (
    <div className="gx-panel gx-box">
      <h2>Balance</h2>
      <div className="gx-big">{balance == null ? '—' : money(balance)}</div>
      {burn > 0 && <p>{money(burn)}/h · about {hoursLeft(balance, burn)} h left</p>}
      <div className="gx-btnrow">
        <OutLink className="gx-btn gx-primary" href={BILLING_URL}>Top up <ArrowUpRight width={13} height={13} /></OutLink>
        {connected ? <button className="gx-btn gx-ghost" type="button" onClick={load} disabled={loading}>{loading ? 'Checking…' : 'Refresh'}</button>
          : <OutLink className="gx-btn gx-ghost" href={SIGNUP_URL}>Sign up on Lium</OutLink>}
      </div>
    </div>
  )
}

function Fold({ title, value, onClick }) {
  return <button className="gx-fold" type="button" onClick={onClick}>{title}<span>{value} <ChevronRight width={14} height={14} /></span></button>
}

export function Account({ account, guard, pods, setup, onOpenSetup }) {
  const [open, setOpen] = useState(null)
  const close = () => setOpen(null)
  const { connected, sshKeys } = account
  return (
    <section role="tabpanel" aria-label="Account">
      <div className="gx-acct">
        <Balance account={account} />
        <div className="gx-stack">
          {setup.count < STEPS.length && <Fold title="Finish setup" value={`${setup.count} of ${STEPS.length}`} onClick={onOpenSetup} />}
          <Fold title="Spending limits" value={`${money(guard.limits.day).replace('.00', '')}/day`} onClick={() => setOpen('limits')} />
          <Fold title="SSH keys" value={connected ? (sshKeys || []).length : '—'} onClick={() => setOpen('keys')} />
          <Fold title="Rental history" value={guard.ledger.length} onClick={() => setOpen('history')} />
        </div>
      </div>
      {open === 'limits' && <LimitsModal guard={guard} onClose={close} />}
      {open === 'keys' && <KeysModal account={account} onClose={close} />}
      {open === 'history' && <HistoryModal ledger={guard.ledger} pods={pods} onClose={close} />}
    </section>
  )
}
