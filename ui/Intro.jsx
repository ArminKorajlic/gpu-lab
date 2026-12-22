import React from 'react'

// The first thing a new owner sees: one line, two choices.
export function Intro({ onSetUp, onLookAround }) {
  return (
    <section className="gx-intro" aria-labelledby="gx-intro-title">
      <h1 id="gx-intro-title">Train models from your Möbius chat</h1>
      <div className="gx-intro-acts">
        <button className="gx-btn gx-lg gx-primary" type="button" onClick={onSetUp}>Set up</button>
        <button className="gx-btn gx-lg" type="button" onClick={onLookAround}>Look around first</button>
      </div>
    </section>
  )
}
