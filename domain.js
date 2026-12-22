// Pure GPU Lab logic: no React, no network.

export const DEFAULT_FILTERS = { q: '', price: '', sort: 'price', vram: 0, gpus: 0, region: '', reliable: false, now: true, spot: false }

// Region chips: Europe, North America, Asia. Lium sometimes gives only a continent name.
const REGION_CODES = {
  eu: 'AL AT BA BE BG BY CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT LT LU LV MD ME MK MT NL NO PL PT RO RS SE SI SK UA',
  na: 'US CA MX',
  as: 'AE AZ BD CN GE HK ID IL IN JP KG KR KZ MN MY PH QA SA SG TH TR TW UZ VN',
}
export const REGIONS = [['eu', 'Europe'], ['na', 'North America'], ['as', 'Asia']]
function regionOf(cc, country) {
  const byCode = REGIONS.find(([id]) => cc && REGION_CODES[id].split(' ').includes(cc))
  const byName = () => REGIONS.find(([, name]) => country.toLowerCase().includes(name.toLowerCase()))
  return (byCode || byName())?.[0] || ''
}
export const RELIABLE_PCT = 95

// Setup choices map to Lium's public templates.
export const SETUPS = [
  { id: 'pytorch', template: 'cbc0ffdc-aa35-441a-abaa-170a87c51a64', name: 'PyTorch + CUDA' },
  { id: 'axolotl', template: '17bf739a-3262-4de5-ac4c-29ff26b8ff0c', name: 'Axolotl fine-tuning' },
  { id: 'vllm', template: '1970deac-56a0-44bc-973b-3a4c9e39ac6b', name: 'vLLM server' },
  { id: 'llamacpp', template: 'bbc3b3eb-5210-4b6e-8ebc-9a561d42ad78', name: 'llama.cpp' },
  { id: 'cuda', template: '30612657-5da8-4c89-84af-0edd12bbc47c', name: 'CUDA toolkit' },
]
export const TTLS = [1, 2, 4, 8, 24]

export function normalize(x) {
  const country = x.country || ''
  return {
    id: x.id, gpu: x.gpu_model, gpus: x.gpu_count, free: x.available_gpu_count, minGpus: x.min_rentable_gpu_count || 1,
    price: x.price_per_gpu_hour, memory: x.gpu_memory_gb, cpus: x.cpu_count, ram: x.ram_gb, disk: x.disk_gb,
    countryCode: x.country_code, country, city: x.city || '', region: regionOf(x.country_code, country),
    reliability: x.reliability_score ?? x.node_reliability_pct ?? null, spot: x.tier === 'spot',
    available: x.available_now, download: x.network_download_mbps, cuda: parseFloat(x.cuda_driver) || null,
  }
}

export const money = (v) => '$' + Number(v || 0).toFixed(2)
export const clock = (date) => new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(new Date(date))
export const dateStamp = (date = new Date()) => date.toISOString().slice(0, 10)
export const hoursLeft = (balance, burn) => Math.round(balance / burn)
export const gpuName = (name) => name.replace(/^(NVIDIA )?(GeForce )?/, '')
export const placeName = (city, country) => [city, country].filter((x) => typeof x === 'string' && x).join(', ')

export const isRentable = (node) => node.available && node.free >= node.minGpus

const SORT_BY = {
  price: (a, b) => a.price - b.price,
  vram: (a, b) => b.memory - a.memory || a.price - b.price,
  rel: (a, b) => (b.reliability || 0) - (a.reliability || 0) || a.price - b.price,
  dl: (a, b) => (b.download || 0) - (a.download || 0),
}

export function filterNodes(nodes, f) {
  const squash = (text) => text.toLowerCase().replace(/\s+/g, '')
  const q = squash(f.q)
  return nodes.filter((x) => (
    (!f.now || x.available)
    && (f.spot || !x.spot)
    && (!f.vram || x.memory >= f.vram)
    && (!f.gpus || x.free >= f.gpus)
    && (!f.region || x.region === f.region)
    && (!f.reliable || x.reliability >= RELIABLE_PCT)
    && (!f.price || x.price <= Number(f.price))
    && squash(x.gpu).includes(q)
  )).sort(SORT_BY[f.sort])
}

export function quote(node, gpus, ttl, balance) {
  const perHour = node.price * gpus
  const max = perHour * ttl
  return { perHour, max, short: balance != null && balance < max }
}

// Spending guard: limits the owner sets; "started" is what GPU Lab itself
// started (most each rental could cost), counted per day and month.
export const DEFAULT_GUARD = { day: 15, mon: 150, one: 5 }

export function guardUsage(ledger, now = new Date()) {
  const day = dateStamp(now)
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

export function podRemovalAt(pod) {
  const iso = pod.removal_scheduled_at || pod.removal_at
  if (iso) return new Date(iso)
  if (pod.termination_hours && pod.created_at) return new Date(new Date(pod.created_at).getTime() + pod.termination_hours * 3600e3)
  return null
}

export function podLabel(pod) {
  const n = Number(pod.gpu_count) || 1
  return `${n} × ${gpuName(pod.gpu_name || 'GPU')}`
}

const POD_STATES = [
  [/^RUNNING$/, 'Running', ''],
  [/PENDING|CREAT|START/, 'Starting', 'is-starting'],
  [/FAIL|ERROR/, 'Failed', 'is-bad'],
  [/DELET|STOP/, 'Ending', 'is-wait'],
]
export function podState(pod) {
  const status = String(pod.status || '').toUpperCase()
  const [, label, tone] = POD_STATES.find(([pattern]) => pattern.test(status)) || [null, status ? status[0] + status.slice(1).toLowerCase() : 'Unknown', 'is-wait']
  return { label, tone }
}
export const isRunning = (pod) => podState(pod).label === 'Running'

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

export function averageUse(gpus) {
  if (!gpus.length) return null
  return gpus.reduce((sum, g) => sum + (g.util || 0), 0) / gpus.length
}

// New accounts sign up through this link, so Lium credits the referral.
export const SIGNUP_URL = 'https://lium.io/register?ref=LIUM-WRDUGXQN'
export const BILLING_URL = 'https://lium.io/billing'
export const MIN_BALANCE = 10 // Lium rents nothing below this

// The cheapest free machine of each 24 GB+ model, cheapest first.
export function cheapestModels(nodes, count = 5) {
  const seen = new Set()
  return filterNodes(nodes, { ...DEFAULT_FILTERS, vram: 24 })
    .filter((node) => isRentable(node) && !seen.has(node.gpu) && seen.add(node.gpu)).slice(0, count)
}
