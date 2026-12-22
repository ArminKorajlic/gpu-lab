import React from 'react'
import { Reload } from '@openai/apps-sdk-ui/components/Icon'
import { ICON } from '../brand.js'
import { clock, hoursLeft, money } from '../domain.js'

const TABS = [['machines', 'My machines'], ['market', 'Market'], ['account', 'Account']]
const FEED_LABEL = { loading: 'Loading…', live: 'Live', error: 'Offline' }

function Tabs({ tab, onTab }) {
  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: TABS.length - 1 }[e.key]
    if (!step) return
    const next = (TABS.findIndex(([id]) => id === tab) + step) % TABS.length
    onTab(TABS[next][0])
    e.currentTarget.children[next].focus()
  }
  return (
    <nav className="gx-seg" role="tablist" aria-label="GPU Lab sections" onKeyDown={onKeyDown}>
      {TABS.map(([id, label]) => (
        <button key={id} role="tab" type="button" aria-selected={tab === id} tabIndex={tab === id ? 0 : -1} onClick={() => onTab(id)}>{label}</button>
      ))}
    </nav>
  )
}

export function Header({ tab, onTab, feed, account, onRefresh }) {
  const { connected, balance, burn } = account
  return (
    <header className="gx-hdr">
      <div className="gx-brand"><img src={ICON} alt="" width="28" height="28" /><span className="gx-hide-sm">GPU Lab</span></div>
      <Tabs tab={tab} onTab={onTab} />
      <span className="gx-sp" />
      {tab === 'market' && (
        <span className={`gx-live${feed.state === 'live' ? ' is-live' : ''}`} aria-live="polite">
          <i /><span className="gx-hide-sm">{FEED_LABEL[feed.state]}{feed.at && ` · ${clock(feed.at)}`}</span>
        </span>
      )}
      {connected && balance != null && (
        <button className="gx-btn gx-bal" type="button" onClick={() => onTab('account')} title="Open Account">
          <b>{money(balance)}</b>
          <span className="gx-hide-sm">{burn ? `· ~${hoursLeft(balance, burn)} h left` : 'balance'}</span>
        </button>
      )}
      <button className="gx-btn gx-icon" type="button" aria-label="Refresh" onClick={onRefresh}><Reload width={15} height={15} /></button>
    </header>
  )
}
