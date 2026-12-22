// What each rental is doing. The agent writes runs/<id>.json when it sets a
// machine up; watch-runs.py writes progress/<id>.json while it trains.
import { useState } from 'react'
import { reportError, store, usePolling } from './host.js'

export const SETUP_STEPS = ['Rent the GPU', 'Copy the dataset', 'Install the tools', 'Start training']
const POLL_MS = 15000
const STALE_MS = 10 * 60000
const START_GRACE_MS = 3 * 60000 // a new rental can take a moment to be listed

export function useRuns(visible) {
  const [runs, setRuns] = useState([])
  usePolling(() => loadRuns().then(setRuns).catch((e) => reportError(e, 'runs')), POLL_MS, visible && !!store())
  return runs
}

async function readFolder(folder) {
  const { entries } = await store().listWithStatus(folder, { includeContent: true })
  const files = entries.filter((e) => e.path?.endsWith('.json'))
  const values = await Promise.all(files.map((e) => e.content ?? store().get(e.path)))
  return new Map(files.map((e, i) => [e.path.split('/').pop().slice(0, -5), values[i]]).filter(([, v]) => v))
}

async function loadRuns() {
  const [runs, progress] = await Promise.all([readFolder('runs/'), readFolder('progress/')])
  return [...runs].map(([id, run]) => ({ ...run, id, progress: progress.get(id) || null }))
    .sort((a, b) => String(b.started_at).localeCompare(String(a.started_at)))
}

const isOver = (run) => run.state === 'done' || run.state === 'failed'

export const runOfPod = (runs, pod) => runs.find((r) => r.pod_id === pod.id && !isOver(r)) || null

// Runs with no machine any more: finished, or cut off when the rental ended.
export function pastRuns(runs, pods, podsKnown, now = Date.now()) {
  const live = new Set(pods.map((p) => p.id))
  const cutOff = (r) => podsKnown && !live.has(r.pod_id) && now - new Date(r.started_at).getTime() > START_GRACE_MS
  return runs.filter((r) => isOver(r) || cutOff(r))
}

export const isTraining = (run) => run?.state === 'training' && !(run.progress && isOver(run.progress))

export function percent(run) {
  if (run.state === 'setup') return Math.round((Number(run.step) || 0) / SETUP_STEPS.length * 100)
  const { step, steps } = run.progress || {}
  return steps > 0 ? Math.min(100, Math.round(step / steps * 100)) : null
}

function timeLeft(seconds) {
  if (seconds == null) return ''
  const minutes = Math.max(1, Math.round(seconds / 60))
  return minutes < 60 ? `, about ${minutes} min left` : `, about ${Math.round(minutes / 60)} h left`
}

export function statusText(run, now = Date.now()) {
  if (run.state === 'setup') return SETUP_STEPS[Number(run.step) || 0]
  if (run.state !== 'training') return 'Running'
  const p = run.progress
  if (!p) return 'Training is starting'
  if (p.state === 'done') return 'Saving the model'
  if (p.state === 'failed') return 'Training failed'
  const quiet = now - new Date(p.at).getTime()
  if (quiet > STALE_MS) return `${percent(run) ?? 0}%, no news for ${Math.round(quiet / 60000)} min`
  return `${percent(run) ?? 0}%${timeLeft(p.eta_s)}`
}
