import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Search } from '@openai/apps-sdk-ui/components/Icon'
import { DEFAULT_FILTERS, REGIONS, RELIABLE_PCT, filterNodes, isRentable, money, placeName } from '../domain.js'
import { Chips, CloseButton, NoPrices, Select, Switch } from './Controls.jsx'
import { useDismiss } from './Overlays.jsx'

const SORTS = [['price', 'Cheapest'], ['vram', 'Most memory'], ['rel', 'Most reliable'], ['dl', 'Fastest download']]
const CHIP_FILTERS = [
  ['vram', 'GPU memory', [0, 16, 24, 48, 80].map((v) => [v, v ? `${v} GB+` : 'Any'])],
  ['gpus', 'GPUs per machine', [0, 2, 4, 8].map((v) => [v, v ? `${v}+` : 'Any'])],
  ['price', 'Max price / GPU·h', [['', 'Any'], ['0.25', '$0.25'], ['0.5', '$0.50'], ['1', '$1'], ['3', '$3']]],
  ['region', 'Region', [['', 'All'], ...REGIONS]],
]
const SWITCH_FILTERS = [
  ['now', 'Available now'],
  ['reliable', `Reliable only (${RELIABLE_PCT}%+)`],
  ['spot', 'Include Spot · cheaper, can be interrupted'],
]
// Search and sort stay in the toolbar, so clearing filters leaves them alone.
const FILTER_KEYS = [...CHIP_FILTERS, ...SWITCH_FILTERS].map(([key]) => key)
const NO_FILTERS = Object.fromEntries(FILTER_KEYS.map((key) => [key, DEFAULT_FILTERS[key]]))

const reliabilityText = (percent) => (percent == null ? 'New' : `${Math.round(percent)}%`)

function Reliability({ percent }) {
  const tone = percent == null ? 'is-na' : percent >= RELIABLE_PCT ? '' : 'is-mid'
  return <span className="gx-rel"><i className={tone} />{reliabilityText(percent)}</span>
}

const SpotTag = ({ node }) => node.spot && <span className="gx-tag">Spot</span>

function Filters({ filters, set, count }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(ref, close, { active: open })
  const changed = FILTER_KEYS.filter((key) => filters[key] !== DEFAULT_FILTERS[key]).length
  return (
    <div ref={ref}>
      <button className="gx-btn" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        Filters{changed > 0 && <span className="gx-count">{changed}</span>}
      </button>
      {open && (
        <div className="gx-pop" role="dialog" aria-label="Filters">
          {CHIP_FILTERS.map(([key, label, options]) => (
            <div key={key}><h3>{label}</h3><Chips label={label} value={filters[key]} options={options} onPick={(value) => set({ [key]: value })} /></div>
          ))}
          <div>{SWITCH_FILTERS.map(([key, label]) => <Switch key={key} on={filters[key]} label={label} onToggle={(on) => set({ [key]: on })} />)}</div>
          <div className="gx-popfoot">
            <button className="gx-btn gx-ghost gx-sm" type="button" onClick={() => set(NO_FILTERS)}>Clear</button>
            <button className="gx-btn gx-primary gx-sm" type="button" onClick={close}>Show {count}</button>
          </div>
        </div>
      )}
    </div>
  )
}

function SearchBox({ value, onChange }) {
  const ref = useRef(null)
  useEffect(() => {
    const slash = (e) => {
      if (e.key !== '/' || /input|textarea|select/i.test(document.activeElement?.tagName)) return
      e.preventDefault()
      ref.current?.focus()
    }
    document.addEventListener('keydown', slash)
    return () => document.removeEventListener('keydown', slash)
  }, [])
  return (
    <label className="gx-search">
      <Search width={15} height={15} />
      <input ref={ref} type="search" aria-label="Search GPUs" placeholder="Search GPUs" autoComplete="off" inputMode="search" enterKeyHint="search"
        value={value} onChange={(e) => onChange(e.target.value)} />
      <kbd className="gx-hide-sm">/</kbd>
    </label>
  )
}

function SidePanel({ node, onClose, onRent }) {
  const ref = useRef(null)
  // An outside click only closes the panel; it never also picks the row underneath.
  useDismiss(ref, onClose, { swallow: true })
  useEffect(() => { ref.current.querySelector('button').focus() }, [node])
  const specs = [
    ['Memory', `${node.memory} GB`], ['Free GPUs', `${node.free} of ${node.gpus}`], ['CPU', `${node.cpus} cores`], ['RAM', `${node.ram} GB`],
    ['Disk', `${Math.round(node.disk)} GB`], ['Download', node.download ? `${Math.round(node.download)} Mbit/s` : '—'],
    ['Reliability', reliabilityText(node.reliability)], ['CUDA', node.cuda || '—'],
  ]
  return (
    <aside className="gx-side" ref={ref} role="dialog" aria-label={`${node.gpu} details`}>
      <div className="gx-top">
        <div><h2>{node.gpu}<SpotTag node={node} /></h2><p>{placeName(node.city, node.country)}</p></div>
        <CloseButton onClose={onClose} />
      </div>
      <div className="gx-bigp">{money(node.price)} <small>per GPU-hour</small></div>
      {node.minGpus > 1 && <p className="gx-muted gx-small">Rented as {node.minGpus} GPUs at least · {money(node.price * node.minGpus)}/h</p>}
      <div className="gx-facts is-two">{specs.map(([k, v]) => <div key={k}><small>{k}</small><b>{v}</b></div>)}</div>
      <div className="gx-sidecta">
        <button className="gx-btn gx-lg gx-primary" type="button" disabled={!isRentable(node)} onClick={() => onRent(node)}>
          {isRentable(node) ? 'Configure and rent' : 'Not available right now'}
        </button>
        <button className="gx-btn gx-lg" type="button" onClick={onClose}>Close</button>
      </div>
    </aside>
  )
}

export function NodeRow({ node, selected, onOpen, onRent }) {
  const place = node.city || node.country
  const free = isRentable(node)
  return (
    <div className={`gx-tr gx-row${selected ? ' is-sel' : ''}`} role="row" tabIndex={0}
      onClick={() => onOpen(node)} onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) onOpen(node) }}>
      <span className="gx-gpu-name" role="cell"><b>{node.gpu}</b><SpotTag node={node} /><small>{node.free} free</small><small className="gx-show-sm">{node.memory} GB · {place}</small></span>
      <span role="cell" className="gx-hide-sm gx-mem">{node.memory} GB</span>
      <span role="cell" className="gx-hide-sm gx-loc"><span className="gx-cc">{node.countryCode || '··'}</span><span>{place}</span></span>
      <span role="cell" className="gx-hide-sm"><Reliability percent={node.reliability} /></span>
      <span role="cell" className="gx-pr">{money(node.price)}<small>/h</small></span>
      <span role="cell" className="gx-go">
        <button className="gx-btn gx-sm" type="button" disabled={!free} onClick={(e) => { e.stopPropagation(); onRent(node) }}>{free ? 'Rent' : 'Busy'}</button>
      </span>
    </div>
  )
}

function TableHead() {
  return (
    <div className="gx-tr gx-th" role="row">
      <span role="columnheader">GPU</span><span role="columnheader" className="gx-hide-sm">Memory</span>
      <span role="columnheader" className="gx-hide-sm">Location</span><span role="columnheader" className="gx-hide-sm">Reliability</span>
      <span role="columnheader" className="gx-pr">Price</span><span role="columnheader"><span className="gx-sr">Rent</span></span>
    </div>
  )
}

export function Market({ feed, onRent }) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [selected, setSelected] = useState(null)
  const list = useMemo(() => filterNodes(feed.nodes, filters), [feed.nodes, filters])
  const available = feed.nodes.filter((node) => node.available).length
  const node = selected && feed.nodes.find((x) => x.id === selected)
  const set = (change) => setFilters((old) => ({ ...old, ...change }))
  const closePanel = useCallback(() => setSelected(null), [])
  return (
    <section role="tabpanel" aria-label="Market">
      <div className="gx-tool">
        <SearchBox value={filters.q} onChange={(q) => set({ q })} />
        <Filters filters={filters} set={set} count={list.length} />
        <Select aria-label="Sort" value={filters.sort} options={SORTS} onPick={(sort) => set({ sort })} />
      </div>
      <div className="gx-meta"><span>{list.length} of {available} machines</span><span className="gx-hide-sm">Click a row for details</span></div>
      <div className="gx-table" role="table" aria-label="GPU machines">
        <TableHead />
        {!feed.nodes.length ? <NoPrices feed={feed} />
          : !list.length ? <p className="gx-empty">No matches. <button className="gx-btn gx-sm" type="button" onClick={() => setFilters(DEFAULT_FILTERS)}>Clear filters</button></p>
            : list.map((x) => <NodeRow key={x.id} node={x} selected={selected === x.id} onOpen={(n) => setSelected(n.id)} onRent={onRent} />)}
      </div>
      {node && <SidePanel node={node} onClose={closePanel} onRent={(n) => { closePanel(); onRent(n) }} />}
    </section>
  )
}
