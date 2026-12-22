import React from 'react'

// The first thing a new owner sees: one line, two choices.
export function Intro({ onSetUp, onLookAround }) {
  return (
    <section className="gl-intro" aria-labelledby="gl-intro-title">
      <h1 id="gl-intro-title">Train models from your Möbius chat</h1>
      <div className="gl-intro-acts">
        <button className="gl-btn is-strong" type="button" onClick={onSetUp}>Set up</button>
        <button className="gl-btn" type="button" onClick={onLookAround}>Look around first</button>
      </div>
    </section>
  )
}
