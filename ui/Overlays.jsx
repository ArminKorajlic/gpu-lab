import React, { useEffect, useId, useLayoutEffect, useRef } from 'react'
import { CloseButton } from './Controls.jsx'

// A native modal: the browser keeps focus inside, handles Escape and returns
// focus when it goes.
export function Dialog({ onClose, children, ...props }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  // Safari has no closedby="any", so a press on the backdrop is found by position.
  const onPointerDown = (e) => {
    const box = ref.current.getBoundingClientRect()
    const inside = e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom
    if (e.target === ref.current && !inside) onClose()
  }
  const onCancel = (e) => {
    if (e.target !== ref.current) return
    e.preventDefault()
    onClose()
  }
  return <dialog ref={ref} onCancel={onCancel} onPointerDown={onPointerDown} {...props}>{children}</dialog>
}

export function Modal({ title, sub, onClose, footer, children }) {
  const id = useId()
  return (
    <Dialog className="gx-modal" aria-labelledby={id} onClose={onClose}>
      <div className="gx-top">
        <div><h2 id={id}>{title}</h2>{sub && <p>{sub}</p>}</div>
        <CloseButton onClose={onClose} />
      </div>
      {children}
      <div className="gx-modalfoot">{footer || <button className="gx-btn gx-primary" type="button" onClick={onClose}>Done</button>}</div>
    </Dialog>
  )
}

export function Confirm({ title, text, label, danger, busy, onConfirm, onCancel }) {
  const id = useId()
  return (
    <Dialog className="gx-modal is-small" role="alertdialog" aria-labelledby={`${id}t`} aria-describedby={`${id}d`} onClose={onCancel}>
      <div className="gx-top"><div><h2 id={`${id}t`}>{title}</h2><p id={`${id}d`}>{text}</p></div></div>
      <div className="gx-btnrow is-end">
        <button className="gx-btn gx-lg" type="button" onClick={onCancel} disabled={busy}>{danger ? 'Keep it' : 'Cancel'}</button>
        <button className={`gx-btn gx-lg gx-primary${danger ? ' gx-danger' : ''}`} type="button" onClick={onConfirm} disabled={busy}>{busy ? 'Working…' : label}</button>
      </div>
    </Dialog>
  )
}

// A popover, so it also shows above an open dialog.
export function Toast({ message }) {
  const ref = useRef(null)
  useEffect(() => {
    ref.current.hidePopover?.()
    if (message) ref.current.showPopover?.()
  }, [message])
  return <div className="gx-toast" ref={ref} popover="manual" role="status" aria-live="polite">{message}</div>
}

// For panels that leave the page usable: Escape or a press outside closes
// them. With `swallow`, that press does nothing else.
export function useDismiss(ref, onClose, { active = true, swallow = false } = {}) {
  useEffect(() => {
    if (!active) return
    const pressed = swallow ? 'click' : 'pointerdown'
    const outside = (e) => {
      if (ref.current?.contains(e.target)) return
      if (swallow) { e.preventDefault(); e.stopPropagation() }
      onClose()
    }
    const escape = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener(pressed, outside, true)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener(pressed, outside, true); document.removeEventListener('keydown', escape) }
  }, [active, swallow, onClose])
}
