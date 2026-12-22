// The small controls every GPU Lab screen shares.
import React from 'react'
import { X } from '@openai/apps-sdk-ui/components/Icon'

export function Chips({ label, value, options, onPick }) {
  return (
    <div className="gx-chips" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={String(v)} type="button" className="gx-chip" aria-pressed={value === v} onClick={() => onPick(v)}>{text}</button>
      ))}
    </div>
  )
}

export function Switch({ on, label, onToggle }) {
  return (
    <label className="gx-switch">
      <span>{label}</span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => onToggle(e.target.checked)} />
    </label>
  )
}

export function Select({ value, options, onPick, ...props }) {
  return (
    <select className="gx-select" value={value} onChange={(e) => onPick(e.target.value)} {...props}>
      {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
    </select>
  )
}

export function CloseButton({ onClose }) {
  return <button className="gx-btn gx-ghost gx-icon" type="button" aria-label="Close" onClick={onClose}><X width={16} height={16} /></button>
}

// Opens outside Möbius.
export function OutLink({ children, ...props }) {
  return <a target="_blank" rel="noopener noreferrer" {...props}>{children}</a>
}

export function Meter({ percent, warn }) {
  return <div className={`gx-membar${warn ? ' is-warn' : ''}`}><i style={{ width: `${Math.min(100, percent)}%` }} /></div>
}

// What to show instead of machines while prices are loading or failed.
export function NoPrices({ feed }) {
  if (feed.state === 'loading') return <Waiting text="Loading Lium prices…" />
  return <p className="gx-empty" role="status">Lium prices didn't load. <button className="gx-btn gx-sm" type="button" onClick={feed.refresh}>Try again</button></p>
}

export function Waiting({ text }) {
  return <p className="gx-empty" role="status"><span className="gx-spin" /> {text}</p>
}
