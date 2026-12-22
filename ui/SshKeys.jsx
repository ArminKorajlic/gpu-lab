import React, { useState } from 'react'
import { useTask } from '../host.js'

const PUBLIC_KEY = /^(ssh-(ed25519|rsa)|ecdsa-sha2-\S+|sk-\S+)\s+\S+/

function PasteKey({ onSave, onCancel }) {
  const [text, setText] = useState('')
  const { busy, error, run } = useTask()
  const key = text.trim()
  return (
    <div className="gx-paste">
      <textarea aria-label="Public SSH key" autoFocus placeholder="ssh-ed25519 AAAA… you@laptop" spellCheck={false} autoComplete="off"
        value={text} onChange={(e) => setText(e.target.value)} />
      <div className="gx-pastefoot">
        <small role="status">{error || 'Paste the .pub file, never the private key.'}</small>
        <span className="gx-btnrow">
          <button className="gx-btn" type="button" onClick={onCancel}>Cancel</button>
          <button className="gx-btn gx-primary" type="button" disabled={!PUBLIC_KEY.test(key) || !!busy} onClick={() => run('save', () => onSave(key))}>
            {busy ? 'Saving…' : 'Save key'}</button>
        </span>
      </div>
    </div>
  )
}

// Both ways to add a key, in setup and in Account.
export function AddSshKey({ account }) {
  const [pasting, setPasting] = useState(false)
  const { busy, error, run } = useTask()
  const close = () => setPasting(false)
  if (pasting) return <PasteKey onCancel={close} onSave={async (key) => { await account.addKey(key); close() }} />
  return (
    <>
      <div className="gx-btnrow">
        <button className="gx-btn gx-primary" type="button" disabled={!!busy} onClick={() => run('create', account.createKey)}>{busy ? 'Creating…' : 'Create for me'}</button>
        <button className="gx-btn" type="button" onClick={() => setPasting(true)}>Paste mine</button>
      </div>
      {error && <p className="gx-small gx-err" role="alert">{error}</p>}
    </>
  )
}
