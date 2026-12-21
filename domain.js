// Pure GPU Lab logic: no React, no network.

export const DEFAULT_FILTERS = { q: '', price: '', country: '', sort: 'price', vram: 0, gpus: 0, region: '', reliable: false, now: true, spot: false }

// Region chips: Europe, North America, Asia. Lium sometimes gives only a continent name.
const REGION_CODES = {
  eu: 'AL AT BA BE BG BY CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT LT LU LV MD ME MK MT NL NO PL PT RO RS SE SI SK UA',
  na: 'US CA MX',
  as: 'AE AZ BD CN GE HK ID IL IN JP KG KR KZ MN MY PH QA SA SG TH TR TW UZ VN',
}
export const REGIONS = [['eu', 'Europe'], ['na', 'North America'], ['as', 'Asia']]
export function regionOf(cc, country) {
  for (const [id, codes] of Object.entries(REGION_CODES)) if (cc && codes.split(' ').includes(cc)) return id
  if (/europe/i.test(country)) return 'eu'
  if (/asia/i.test(country)) return 'as'
  if (/north america/i.test(country)) return 'na'
  return ''
}
export const RELIABLE_PCT = 95

// Setup choices map to Lium's public templates.
export const SETUPS = [
  { id: 'pytorch', template: 'cbc0ffdc-aa35-441a-abaa-170a87c51a64', name: 'PyTorch + CUDA', desc: 'PyTorch 2.11 · CUDA 12.8. Good for any training script.' },
  { id: 'axolotl', template: '17bf739a-3262-4de5-ac4c-29ff26b8ff0c', name: 'Axolotl fine-tuning', desc: 'Ready for LoRA and full fine-tunes of open models.' },
  { id: 'vllm', template: '1970deac-56a0-44bc-973b-3a4c9e39ac6b', name: 'vLLM server', desc: 'Serve a model with an OpenAI-style endpoint.' },
  { id: 'llamacpp', template: 'bbc3b3eb-5210-4b6e-8ebc-9a561d42ad78', name: 'llama.cpp', desc: 'Run quantised models, light on GPU memory.' },
  { id: 'cuda', template: '30612657-5da8-4c89-84af-0edd12bbc47c', name: 'CUDA toolkit', desc: 'CUDA 13 with nvcc. Needs a CUDA 13 driver.' },
]
export const TTLS = [1, 2, 4, 8, 24]

export function normalize(x) {
  return {
    id: x.id, g: x.gpu_model, n: x.gpu_count, a: x.available_gpu_count, m: x.min_rentable_gpu_count || 1,
    p: x.price_per_gpu_hour, v: x.gpu_memory_gb, c: x.cpu_count, r: x.ram_gb, d: x.disk_gb, cc: x.country_code,
    co: x.country || '', ci: x.city || '', rel: x.reliability_score ?? x.node_reliability_pct ?? null, t: x.tier,
    now: x.available_now, dl: x.network_download_mbps, cuda: parseFloat(x.cuda_driver) || null,
    region: regionOf(x.country_code, x.country || ''),
  }
}

export const money = (v, d = 2) => '$' + Number(v || 0).toFixed(d)

export function isRentable(x) {
  return x.now && x.a >= Math.max(1, x.m)
}

export function filterNodes(nodes, f) {
  const q = f.q.trim().toLowerCase().replace(/\s+/g, ' ')
  const list = nodes.filter((x) => {
    if (f.now && !x.now) return false
    if (!f.spot && x.t === 'spot') return false
    if (f.vram && x.v < f.vram) return false
    if (f.gpus && x.a < f.gpus) return false
    if (f.region && x.region !== f.region) return false
    if (f.reliable && !(x.rel >= RELIABLE_PCT)) return false
    if (f.price && x.p > Number(f.price)) return false
    if (f.country && x.cc !== f.country) return false
    if (q) {
      const g = x.g.toLowerCase()
      if (!g.includes(q) && !g.replace(/ /g, '').includes(q.replace(/ /g, ''))) return false
    }
    return true
  })
  const by = {
    price: (a, b) => a.p - b.p,
    vram: (a, b) => b.v - a.v || a.p - b.p,
    rel: (a, b) => (b.rel || 0) - (a.rel || 0) || a.p - b.p,
    dl: (a, b) => (b.dl || 0) - (a.dl || 0),
  }[f.sort]
  return list.sort(by)
}

export function marketStats(nodes) {
  const avail = nodes.filter((x) => x.now)
  const cheapest = (pred) => avail.filter(pred).sort((a, b) => a.p - b.p)[0]
  return {
    count: avail.length,
    models: new Set(avail.map((x) => x.g)).size,
    c24: cheapest((x) => x.v >= 24 && x.t !== 'spot'),
    h100: cheapest((x) => /H100/.test(x.g) && x.t !== 'spot'),
  }
}

export function countries(nodes) {
  const map = new Map()
  nodes.forEach((x) => { if (x.cc) map.set(x.cc, x.co) })
  return [...map].sort((a, b) => a[1].localeCompare(b[1]))
}

export function groupByModel(list) {
  const groups = new Map()
  for (const x of list) {
    if (!groups.has(x.g)) groups.set(x.g, [])
    groups.get(x.g).push(x)
  }
  return [...groups]
}

export function quote(node, gpus, ttl, balance) {
  const perH = node.p * gpus
  const max = perH * ttl
  return { perH, max, after: balance == null ? null : balance - max }
}

// Spending guard: limits the owner sets; "started" is what GPU Lab itself
// started (most each rental could cost), counted per day and month.
export const DEFAULT_GUARD = { day: 15, mon: 150, one: 5 }

export function guardUsage(ledger, now = new Date()) {
  const day = now.toISOString().slice(0, 10)
  const mon = day.slice(0, 7)
  let today = 0, month = 0
  for (const e of ledger || []) {
    if (e.at?.startsWith(mon)) month += e.max
    if (e.at?.startsWith(day)) today += e.max
  }
  return { today, month }
}

export function guardCheck(max, limits, usage) {
  if (max > limits.one) return `Over your ${money(limits.one)} per-rental limit.`
  if (max > limits.day - usage.today) return `Goes past your daily limit (${money(Math.max(0, limits.day - usage.today))} left today).`
  if (max > limits.mon - usage.month) return 'Goes past your monthly limit.'
  return ''
}

export function duration(seconds) {
  const s = Math.max(0, Math.floor(seconds))
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((v) => String(v).padStart(2, '0')).join(':')
}

export function podRemovalAt(pod) {
  const iso = pod.removal_scheduled_at || pod.removal_at
  if (iso) return new Date(iso)
  if (pod.termination_hours && pod.created_at) return new Date(new Date(pod.created_at).getTime() + pod.termination_hours * 3600e3)
  return null
}

export function podLabel(pod) {
  const n = Number(pod.gpu_count) || 1
  return `${n} × ${(pod.gpu_name || 'GPU').replace(/^NVIDIA (GeForce )?/, '')}`
}

export function podState(pod) {
  const s = String(pod.status || '').toUpperCase()
  if (s === 'RUNNING') return { label: 'Running', tone: '' }
  if (s.includes('PENDING') || s.includes('CREAT') || s.includes('START')) return { label: 'Starting', tone: 'is-starting' }
  if (s.includes('FAIL') || s.includes('ERROR')) return { label: 'Failed', tone: 'is-bad' }
  if (s.includes('DELET') || s.includes('STOP')) return { label: 'Ending', tone: 'is-wait' }
  return { label: s ? s.charAt(0) + s.slice(1).toLowerCase() : 'Unknown', tone: 'is-wait' }
}

// Lium's GPU-utilization answer has no published schema; read the common shapes.
export function readGpuUsage(data) {
  const rows = Array.isArray(data) ? data : data?.gpus || data?.gpu_utilization || data?.data || data?.items || []
  return (Array.isArray(rows) ? rows : []).map((r, i) => ({
    index: r.gpu_index ?? r.index ?? i,
    util: Number(r.utilization ?? r.gpu_utilization ?? r.util ?? r.gpu_util ?? NaN),
    memUsed: Number(r.memory_used ?? r.memory_used_gb ?? r.used_memory ?? NaN),
    memTotal: Number(r.memory_total ?? r.memory_total_gb ?? r.total_memory ?? NaN),
  }))
}

export const AGENT_KEY_PATH = '/data/lium-agent/id_ed25519'
export const AGENT_KEY_NAME = 'mobius-agent'

// keyPath: where this Möbius keeps the agent's private SSH key, or null.
// A key GPU Lab created sits in app storage, readable but not private, so the
// agent copies it to a 600 file first (ssh refuses keys others can read).
export function chatDraft(pod, task, keyPath) {
  const ssh = pod.ssh_connect_cmd || pod.starting_ssh_connect_cmd
  const copy = keyPath && keyPath.endsWith('.txt') ? `Copy the Möbius agent key ${keyPath} to a private file (chmod 600) and use that. ` : ''
  const key = keyPath ? (copy ? '<that file>' : keyPath) : ''
  const connect = !keyPath ? (ssh ? `Its SSH command is: ${ssh} . ` : '')
    : copy + (ssh ? `Connect with: ${ssh} -i ${key} . ` : `Connect by SSH with the Möbius agent key once it is running. `)
  return `Use only my Lium rental "${pod.pod_name}" (pod ${pod.id}, ${podLabel(pod)}). ` + connect +
    `Manage the rental through the lium-api-key in my key vault. ${task.trim()}`
}
