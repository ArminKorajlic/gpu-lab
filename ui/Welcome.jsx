import React, { useState } from 'react'
import { ArrowUpRight, Check } from '@openai/apps-sdk-ui/components/Icon'
import { ICON } from '../brand.js'

// Setup step state comes from the live account; "skipped" only remembers a
// choice to do it later. Nothing here blocks anything else.
export const STEPS = ['lium', 'balance', 'ssh']

export function stepStatus(id, { access, balance, sshKeys, skipped }) {
  const done = id === 'lium' ? access === 'granted'
    : id === 'balance' ? (balance || 0) > 0
      : (sshKeys || []).length > 0
  return done ? 'done' : skipped?.[id] ? 'skipped' : 'todo'
}

export function setupCount(ctx) {
  return STEPS.filter((id) => stepStatus(id, ctx) === 'done').length
}

function Step({ n, status, title, sub, doneText, children }) {
  return (
    <div className={`gl-step${status === 'done' ? ' is-done' : status === 'skipped' ? ' is-skipped' : ''}`}>
      <span className="gl-step-num" aria-hidden="true">{status === 'done' ? <Check width={15} height={15} /> : n}</span>
      <div className="gl-step-text">
        <h3>{title}</h3>
        <p>{status === 'done' ? doneText : sub}</p>
      </div>
      <div className="gl-step-acts">
        {status === 'done' ? <span className="gl-step-ok"><Check width={16} height={16} />Done</span>
          : status === 'skipped' ? <span className="gl-step-tag">Skipped</span> : null}
        {children}
      </div>
    </div>
  )
}

export function SshPaste({ onSave, onCancel }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const valid = /^(ssh-(ed25519|rsa)|ecdsa-sha2-\S+|sk-\S+)\s+\S+/.test(text.trim())
  return (
    <div className="gl-step-paste">
      <label className="gl-sr" htmlFor="gl-ssh-paste">Public SSH key</label>
      <textarea id="gl-ssh-paste" autoFocus placeholder="ssh-ed25519 AAAA… you@laptop" spellCheck={false} autoComplete="off"
        value={text} onChange={(e) => { setText(e.target.value); setMsg('') }} />
      <div className="lab-line">
        <small className="lab-sub">{msg || 'Paste the .pub file, never the private key.'}</small>
        <span style={{ display: 'flex', gap: 8 }}>
          <button className="gl-btn is-sm" type="button" onClick={onCancel}>Cancel</button>
          <button className="gl-btn is-sm is-strong" type="button" disabled={!valid || busy} onClick={async () => {
            setBusy(true)
            try { await onSave(text.trim()) } catch (e) { setMsg(e.message); setBusy(false) }
          }}>{busy ? 'Saving…' : 'Save key'}</button>
        </span>
      </div>
    </div>
  )
}

export function Welcome({ ctx, me, onConnect, onTopUp, onSkip, onAddKey, onCreateKey, onLeave }) {
  const [pasting, setPasting] = useState(false)
  const [creating, setCreating] = useState(false)
  const [keyMsg, setKeyMsg] = useState('')
  const s = Object.fromEntries(STEPS.map((id) => [id, stepStatus(id, ctx)]))
  const all = STEPS.every((id) => s[id] === 'done')
  const balance = ctx.balance

  return (
    <section className="gl-welcome gl-noscrollbar" aria-labelledby="gl-welcome-title">
      <div className="gl-welcome-in">
        <div className="gl-welcome-hello">
          <img src={ICON} alt="" width="56" height="56" />
          <h1 id="gl-welcome-title">Welcome to GPU Lab</h1>
          <p>Rent Lium GPUs for training and fine-tuning. Do these now or skip them; browsing prices works either way.</p>
        </div>

        <div className="gl-steps">
          <Step n={1} status={s.lium} title="Connect your Lium account"
            sub={ctx.access === 'denied' ? 'You said Not now. Allow it in Settings › Keys, then check again.'
              : ctx.access === 'paused' ? 'GPU Lab is paused for this key in Settings › Keys.'
                : ctx.access === 'pending' ? 'Möbius is showing the key card. Paste your key there.'
                  : 'Paste your Lium API key. Make one on lium.io under Access › API Keys.'}
            doneText={me?.name ? `Connected as ${me.name}` : 'Connected to Lium'}>
            {s.lium !== 'done' && <>
              <a className="gl-link" href="https://lium.io" target="_blank" rel="noopener noreferrer">Where do I get a key?</a>
              <button className="gl-btn is-sm is-strong" type="button" onClick={onConnect} disabled={ctx.access === 'paused'}>
                {ctx.access === 'pending' || ctx.access === 'denied' ? 'Check again' : 'Paste API key'}
              </button>
            </>}
          </Step>

          <Step n={2} status={s.balance} title="Add balance"
            sub={`${balance == null ? 'Connect Lium to see your balance.' : `Your balance is $${balance.toFixed(2)}.`} Lium needs at least $10 to start a machine. You can browse and set up without it.`}
            doneText={`Balance $${(balance || 0).toFixed(2)}`}>
            {s.balance !== 'done' && <>
              {s.balance !== 'skipped' && <button className="gl-btn is-sm" type="button" onClick={() => onSkip('balance')}>Skip</button>}
              <button className="gl-btn is-sm is-strong" type="button" onClick={onTopUp}>Top up on lium.io <ArrowUpRight width={14} height={14} /></button>
            </>}
          </Step>

          <Step n={3} status={s.ssh} title="Add SSH access"
            sub={keyMsg || (ctx.access !== 'granted' ? 'Connect Lium first; then paste your public key or let Möbius create one.'
              : 'Lium needs a public key on every rental. Paste yours, or let Möbius create one your agent can use.')}
            doneText={`${ctx.sshKeys.length} key${ctx.sshKeys.length === 1 ? '' : 's'} saved on Lium`}>
            {s.ssh !== 'done' && !pasting && <>
              <button className="gl-btn is-sm" type="button" disabled={ctx.access !== 'granted'} onClick={() => setPasting(true)}>Paste my key</button>
              <button className="gl-btn is-sm is-strong" type="button" disabled={ctx.access !== 'granted' || creating} onClick={async () => {
                setCreating(true); setKeyMsg('')
                try { await onCreateKey() } catch (e) { setKeyMsg(e.message) }
                setCreating(false)
              }}>{creating ? 'Creating…' : 'Create one for me'}</button>
            </>}
          </Step>
          {pasting && s.ssh !== 'done' && (
            <SshPaste onCancel={() => setPasting(false)} onSave={async (pub) => { await onAddKey(pub); setPasting(false) }} />
          )}
        </div>

        <div className="gl-welcome-foot">
          <button className="gl-btn" type="button" onClick={() => onLeave(false)}>Skip setup</button>
          <small>{all ? 'All set.' : 'You can finish these later in Account › Setup.'}</small>
          <button className="gl-btn is-strong" type="button" onClick={() => onLeave(true)}>{all ? 'Start renting' : 'Continue to Market'}</button>
        </div>
      </div>
    </section>
  )
}
