// The owner's rented machines, their live GPU use, and changing them. Every
// change that costs money or deletes files asks first.
import { useCallback, useState } from 'react'
import { averageUse, clock, isRunning, money, podRemovalAt, readGpuUsage } from './domain.js'
import { reportError, signal, usePolling } from './host.js'

const HISTORY = 40
const HOUR = 3600e3
const push = (values = [], value) => [...values, value || 0].slice(-HISTORY)

export function usePods(lium, active) {
  const [pods, setPods] = useState([])
  const [state, setState] = useState('loading') // loading | ok | balance | error
  const load = useCallback(async () => {
    try {
      const list = await lium.pods()
      setPods(Array.isArray(list) ? list : [])
      setState('ok')
    } catch (e) {
      const noBalance = e.status === 402 || e.code === 'BALANCE_REQUIRED'
      if (noBalance) setPods([])
      setState(noBalance ? 'balance' : 'error')
    }
  }, [lium])
  usePolling(load, 15000, active && state !== 'balance')
  return { list: pods, state, load }
}

const addReading = (old, gpus) => ({
  gpus,
  average: push(old?.average, averageUse(gpus)),
  each: Object.fromEntries(gpus.map((g) => [g.index, push(old?.each[g.index], g.util)])),
})

// {pod id: {gpus, average, each}}: the newest reading and the recent past.
export function useGpuUsage(lium, pods, active) {
  const [usage, setUsage] = useState({})
  const running = pods.filter(isRunning)
  const poll = async () => {
    const answers = await Promise.allSettled(running.map((pod) => lium.gpuUsage(pod)))
    const read = running.flatMap((pod, i) => (answers[i].status === 'fulfilled' ? [[pod.id, readGpuUsage(answers[i].value)]] : []))
    setUsage((old) => ({ ...old, ...Object.fromEntries(read.map(([id, gpus]) => [id, addReading(old[id], gpus)])) }))
  }
  usePolling(poll, 10000, active && running.length > 0)
  return usage
}

function rentBody(choice, sshKeys) {
  return {
    pod_name: choice.name,
    template_id: choice.setup.template,
    gpu_count: choice.gpus,
    user_public_key: (sshKeys || []).map((k) => k.public_key).filter(Boolean),
    termination_hours: choice.ttl,
    enable_jupyter: choice.jupyter,
    expected_price_per_gpu_hour: choice.node.price,
  }
}

function rentQuestion(choice, { lium, sshKeys, saveGuard, onRented }) {
  const gpu = `${choice.gpus} × ${choice.node.gpu}`
  return {
    title: `Rent ${gpu}?`,
    text: `${choice.over ? choice.over + ' ' : ''}Up to ${money(choice.max)}. Stops by itself after ${choice.ttl} h.`,
    label: 'Rent',
    done: `${choice.name} is starting`,
    run: async () => {
      const id = crypto.randomUUID()
      await lium.rent(choice.node.id, rentBody(choice, sshKeys), id)
      const entry = { id, at: new Date().toISOString(), name: choice.name, gpu, max: choice.max, ttl: choice.ttl }
      saveGuard((g) => ({ ...g, ledger: [...g.ledger, entry].slice(-200) }))
      signal('item_created', { type: 'rental' })
      onRented()
    },
  }
}

function endQuestion(pod, { lium }) {
  return {
    title: `End ${pod.pod_name}?`,
    text: `Its files are deleted for good. Cost so far: ${money(pod.spend_to_date)}.`,
    label: 'End rental',
    danger: true,
    done: `${pod.pod_name} is ending`,
    run: async () => {
      await lium.end(pod)
      signal('item_deleted')
    },
  }
}

function extendQuestion(pod, { lium }) {
  const stopsAt = new Date(Math.max(podRemovalAt(pod)?.getTime() || 0, Date.now()) + HOUR)
  return {
    title: `Extend ${pod.pod_name} by 1 hour?`,
    text: `Up to ${money(pod.price)} more. Stops at ${clock(stopsAt)}.`,
    label: 'Extend',
    done: 'Auto-stop extended by 1 hour',
    run: () => lium.scheduleRemoval(pod, stopsAt.toISOString()),
  }
}

// One question at a time; `onChanged` runs after a yes went through.
export function useRentalActions({ say, onChanged, ...context }) {
  const [question, setQuestion] = useState(null)
  const [busy, setBusy] = useState(false)
  const confirm = async () => {
    setBusy(true)
    try {
      await question.run()
      say(question.done)
      onChanged()
    } catch (e) {
      reportError(e, 'action')
      say(e.code === 'price_changed' ? 'The price changed, so nothing was rented. Review it again.' : e.message)
    }
    setQuestion(null)
    setBusy(false)
  }
  return {
    question, busy, confirm,
    cancel: () => { if (!busy) setQuestion(null) },
    rent: (choice) => setQuestion(rentQuestion(choice, context)),
    end: (pod) => setQuestion(endQuestion(pod, context)),
    extend: (pod) => setQuestion(extendQuestion(pod, context)),
  }
}
