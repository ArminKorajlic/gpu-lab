import React from 'react'

// A small line chart of values from 0 to 100.
export function Spark({ values, height = 100, width = 300 }) {
  if (!values.length) return null
  const step = width / Math.max(1, values.length - 1)
  const pts = values.map((v, i) => `${(i * step).toFixed(1)},${(height - Math.max(0, Math.min(100, v)) * height / 100).toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
      <polyline fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" strokeWidth="1.8" points={pts} />
    </svg>
  )
}
