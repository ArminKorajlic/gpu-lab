import React, { useEffect, useRef } from 'react'

// Focus moves in, stays in, Escape closes, focus returns to the opener.
export function useModal(open, onClose, boxRef) {
  useEffect(() => {
    if (!open) return
    const opener = document.activeElement
    const box = boxRef.current
    const first = () => box?.querySelector('[data-autofocus], button:not([disabled]), textarea, select, input')
    setTimeout(() => first()?.focus(), 40)
    const onKey = (e) => {
      if (box?.closest('[inert]')) return // a dialog above this one owns the keys
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
      if (e.key !== 'Tab' || !box) return
      const f = [...box.querySelectorAll('button:not([disabled]), textarea, select, input, a[href]')]
      if (!f.length) return
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus() }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus() }
    }
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('keydown', onKey, true)
      if (opener && document.body.contains(opener)) opener.focus()
    }
  }, [open])
}

export function Confirm({ title, text, confirmLabel, danger, busy, onConfirm, onCancel }) {
  const ref = useRef(null)
  useModal(true, onCancel, ref)
  return (
    <>
      <div className="gl-scrim is-open" onClick={onCancel} />
      <div className="gl-dialog">
        <div className="gl-dialog-box" ref={ref} role="alertdialog" aria-modal="true" aria-labelledby="gl-d-title" aria-describedby="gl-d-text">
          <h2 id="gl-d-title">{title}</h2>
          <p id="gl-d-text">{text}</p>
          <div className="gl-row2">
            <button className="gl-btn" type="button" data-autofocus onClick={onCancel} disabled={busy}>Keep it</button>
            <button className={`gl-btn ${danger ? 'is-danger' : 'is-strong'}`} type="button" onClick={onConfirm} disabled={busy}>
              {busy ? 'Working…' : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export function Tool({ title, subtitle, onClose, children }) {
  const ref = useRef(null)
  useModal(true, onClose, ref)
  return (
    <>
      <div className="gl-tool-scrim" onClick={onClose} />
      <div className="gl-tool" ref={ref} role="dialog" aria-modal="true" aria-labelledby="gl-tool-title">
        <div className="lab-top"><h2 id="gl-tool-title">{title}</h2><button className="gl-btn" type="button" onClick={onClose}>Close</button></div>
        {subtitle && <strong>{subtitle}</strong>}
        {children}
      </div>
    </>
  )
}

export function Toast({ message }) {
  return <div className={`gl-toast${message ? ' is-on' : ''}`} role="status" aria-live="polite">{message}</div>
}

// A centred window: focus moves in and stays, Escape or a click outside closes it.
export function Modal({ title, sub, onClose, footer, children }) {
  const ref = useRef(null)
  useModal(true, onClose, ref)
  return (
    <div className="gx-scrim" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="gx-modal" ref={ref} role="dialog" aria-modal="true" aria-labelledby="gx-modal-title">
        <div className="gx-modaltop">
          <div><h3 id="gx-modal-title">{title}</h3>{sub && <p>{sub}</p>}</div>
          <button className="gx-btn gx-ghost gx-sm gx-icon" type="button" aria-label="Close" onClick={onClose}>×</button>
        </div>
        {children}
        {footer && <div className="gx-modalfoot">{footer}</div>}
      </div>
    </div>
  )
}
