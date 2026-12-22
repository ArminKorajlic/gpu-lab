import React, { useState } from 'react'
import { ArrowUpRight, Check } from '@openai/apps-sdk-ui/components/Icon'
import { ICON } from '../brand.js'
import { SIGNUP_URL } from '../domain.js'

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

// Only the step to do now is open, so there is one thing to read at a time.
function Step({ n, status, active, title, children }) {
  return (
    <div className={`gl-step${status === 'done' ? ' is-done' : ''}${active ? ' is-active' : ''}`} aria-current={active ? 'step' : undefined}>
      <span className="gl-step-num" aria-hidden="true">{status === 'done' ? <Check width={15} height={15} /> : n}</span>
      <h3>{title}</h3>
      {!active && status !== 'todo' && <span className="gl-step-tag">{status === 'done' ? 'Done' : 'Later'}</span>}
      {active && <div className="gl-step-body">{children}</div>}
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
      <div className="gl-paste-foot">
        <small className="gx-muted">{msg || 'Paste the .pub file, never the private key.'}</small>
        <span className="gx-btnrow">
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

const ACCESS_HELP = {
  denied: 'Allow it in Settings › Keys, then check again.',
  paused: 'GPU Lab is paused in Settings › Keys.',
  pending: 'Paste your key on the card Möbius shows.',
}

function nextStep(s) {
  if (s.lium !== 'done') return 'lium'
  return ['balance', 'ssh'].find((id) => s[id] === 'todo') || ['balance', 'ssh'].find((id) => s[id] !== 'done')
}

export function Welcome({ ctx, onConnect, onTopUp, onSkip, onAddKey, onCreateKey, onLeave }) {
  const [pasting, setPasting] = useState(false)
  const [creating, setCreating] = useState(false)
  const [keyMsg, setKeyMsg] = useState('')
  const s = Object.fromEntries(STEPS.map((id) => [id, stepStatus(id, ctx)]))
  const current = nextStep(s)
  const waiting = ctx.access === 'pending' || ctx.access === 'denied'

  const createKey = async () => {
    setCreating(true); setKeyMsg('')
    try { await onCreateKey() } catch (e) { setKeyMsg(e.message) }
    setCreating(false)
  }

  return (
    <section className="gl-welcome gl-noscrollbar" aria-labelledby="gl-welcome-title">
      <div className="gl-welcome-in">
        <div className="gl-welcome-hello">
          <img src={ICON} alt="" width="56" height="56" />
          <h1 id="gl-welcome-title">Set up GPU Lab</h1>
        </div>

        <div className="gl-steps">
          <Step n={1} status={s.lium} active={current === 'lium'} title="Connect Lium">
            <p>{ACCESS_HELP[ctx.access] || 'Paste your API key from Lium.'}</p>
            <div className="gl-step-acts">
              <button className="gl-btn is-sm is-strong" type="button" onClick={onConnect} disabled={ctx.access === 'paused'}>
                {waiting ? 'Check again' : 'Paste API key'}
              </button>
              <a className="gl-link" href={SIGNUP_URL} target="_blank" rel="noopener noreferrer">New here? Sign up on Lium</a>
            </div>
          </Step>

          <Step n={2} status={s.balance} active={current === 'balance'} title="Add balance">
            <p>You need $10 to rent.</p>
            <div className="gl-step-acts">
              <button className="gl-btn is-sm is-strong" type="button" onClick={onTopUp}>Top up on lium.io <ArrowUpRight width={14} height={14} /></button>
              {s.balance !== 'skipped' && <button className="gl-btn is-sm" type="button" onClick={() => onSkip('balance')}>Later</button>}
            </div>
          </Step>

          <Step n={3} status={s.ssh} active={current === 'ssh'} title="Add an SSH key">
            <p role="status">{keyMsg || 'It lets you into your machines.'}</p>
            {pasting ? <SshPaste onCancel={() => setPasting(false)} onSave={async (pub) => { await onAddKey(pub); setPasting(false) }} /> : (
              <div className="gl-step-acts">
                <button className="gl-btn is-sm is-strong" type="button" disabled={creating} onClick={createKey}>{creating ? 'Creating…' : 'Create for me'}</button>
                <button className="gl-btn is-sm" type="button" onClick={() => setPasting(true)}>Paste mine</button>
              </div>
            )}
          </Step>
        </div>

        <div className="gl-welcome-foot">
          <button className={`gl-btn${current ? '' : ' is-strong'}`} type="button" onClick={() => onLeave(true)}>{current ? 'Skip for now' : 'Start renting'}</button>
        </div>
      </div>
    </section>
  )
}
