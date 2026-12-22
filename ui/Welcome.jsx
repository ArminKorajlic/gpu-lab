import React from 'react'
import { ArrowUpRight, Check } from '@openai/apps-sdk-ui/components/Icon'
import { ICON } from '../brand.js'
import { BILLING_URL, MIN_BALANCE, SIGNUP_URL } from '../domain.js'
import { STEPS, stepStatus } from '../setup.js'
import { OutLink } from './Controls.jsx'
import { AddSshKey } from './SshKeys.jsx'

const ACCESS_HELP = {
  denied: 'Allow it in Settings › Keys, then check again.',
  paused: 'GPU Lab is paused in Settings › Keys.',
  pending: 'Paste your key on the card Möbius shows.',
}
const TITLES = { lium: 'Connect Lium', balance: 'Add balance', ssh: 'Add an SSH key' }

// Only the step to do now is open, so there is one thing to read at a time.
function Step({ n, status, active, title, children }) {
  return (
    <div className={`gx-step${status === 'done' ? ' is-done' : ''}${active ? ' is-active' : ''}`} aria-current={active ? 'step' : undefined}>
      <span className="gx-step-num" aria-hidden="true">{status === 'done' ? <Check width={15} height={15} /> : n}</span>
      <h2>{title}</h2>
      {!active && status !== 'todo' && <span className="gx-step-tag">{status === 'done' ? 'Done' : 'Later'}</span>}
      {active && <div className="gx-step-body">{children}</div>}
    </div>
  )
}

function ConnectLium({ account: { access, connect } }) {
  const asked = access === 'pending' || access === 'denied'
  return (
    <>
      <p>{ACCESS_HELP[access] || 'Paste your API key from Lium.'}</p>
      <div className="gx-btnrow">
        <button className="gx-btn gx-primary" type="button" onClick={connect} disabled={access === 'paused'}>{asked ? 'Check again' : 'Paste API key'}</button>
        <OutLink className="gx-link" href={SIGNUP_URL}>New here? Sign up on Lium</OutLink>
      </div>
    </>
  )
}

function AddBalance({ skipped, onSkip }) {
  return (
    <>
      <p>You need ${MIN_BALANCE} to rent.</p>
      <div className="gx-btnrow">
        <OutLink className="gx-btn gx-primary" href={BILLING_URL}>Top up on lium.io <ArrowUpRight width={14} height={14} /></OutLink>
        {!skipped && <button className="gx-btn" type="button" onClick={onSkip}>Later</button>}
      </div>
    </>
  )
}

// Connecting comes first; after that, what was put off waits until last.
function nextStep(status) {
  if (status.lium !== 'done') return 'lium'
  return STEPS.find((id) => status[id] === 'todo') || STEPS.find((id) => status[id] === 'skipped')
}

export function Welcome({ account, setup }) {
  const status = Object.fromEntries(STEPS.map((id) => [id, stepStatus(id, account, setup.skipped)]))
  const current = nextStep(status)
  const body = {
    lium: <ConnectLium account={account} />,
    balance: <AddBalance skipped={status.balance === 'skipped'} onSkip={() => setup.skip(['balance'])} />,
    ssh: <><p>It lets you into your machines.</p><AddSshKey account={account} /></>,
  }
  return (
    <section className="gx-welcome" aria-labelledby="gx-welcome-title">
      <div className="gx-welcome-in">
        <img src={ICON} alt="" width="56" height="56" />
        <h1 id="gx-welcome-title">Set up GPU Lab</h1>
        <div className="gx-stepcards">
          {STEPS.map((id, i) => <Step key={id} n={i + 1} status={status[id]} active={current === id} title={TITLES[id]}>{body[id]}</Step>)}
        </div>
        <button className={`gx-btn gx-lg${current ? '' : ' gx-primary'}`} type="button" onClick={setup.leave}>{current ? 'Skip for now' : 'Start renting'}</button>
      </div>
    </section>
  )
}
