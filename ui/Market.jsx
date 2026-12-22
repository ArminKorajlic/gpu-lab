import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Search, X } from '@openai/apps-sdk-ui/components/Icon'
import { DEFAULT_FILTERS, REGIONS, filterNodes, isRentable, money } from '../domain.js'

const SORTS = [['price', 'Cheapest'], ['vram', 'Most memory'], ['rel', 'Most reliable'], ['dl', 'Fastest download']]
// Filters that live in the popover (search and sort stay in the toolbar).
const POP_KEYS = ['vram', 'gpus', 'price', 'region', 'reliable', 'spot', 'now']

function Rel({ r }) {
  return <span className="gx-rel"><i className={r == null ? 'is-na' : r >= 95 ? '' : 'is-mid'} />{r == null ? 'New' : `${Math.round(r)}%`}</span>
}

function Chips({ value, options, onPick }) {
  return (
    <div className="gx-chips">
      {options.map(([v, label]) => (
        <button key={String(v)} type="button" className="gx-chip" aria-pressed={value === v} onClick={() => onPick(v)}>{label}</button>
      ))}
    </div>
  )
}

function Switch({ on, label, onToggle }) {
  return (
    <button type="button" className={`gx-switch${on ? ' is-on' : ''}`} role="switch" aria-checked={on} onClick={onToggle}>
      <span>{label}</span><i aria-hidden="true" />
    </button>
  )
}

function FiltersPopover({ f, set, count, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    const away = (e) => { if (ref.current && !ref.current.contains(e.target) && !e.target.closest('[data-filters-btn]')) onClose() }
    const esc = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc) }
  }, [onClose])
  return (
    <div className="gx-pop" ref={ref} role="dialog" aria-label="Filters">
      <div><h4>GPU memory</h4><Chips value={f.vram} onPick={(vram) => set({ vram })} options={[0, 16, 24, 48, 80].map((v) => [v, v ? `${v} GB+` : 'Any'])} /></div>
      <div><h4>GPUs per machine</h4><Chips value={f.gpus} onPick={(gpus) => set({ gpus })} options={[0, 2, 4, 8].map((v) => [v, v ? `${v}+` : 'Any'])} /></div>
      <div><h4>Max price / GPU·h</h4><Chips value={f.price} onPick={(price) => set({ price })} options={[['', 'Any'], ['0.25', '$0.25'], ['0.5', '$0.50'], ['1', '$1'], ['3', '$3']]} /></div>
      <div><h4>Region</h4><Chips value={f.region} onPick={(region) => set({ region, country: '' })} options={[['', 'All'], ...REGIONS.map(([id, l]) => [id, l === 'North America' ? 'N. America' : l])]} /></div>
      <div className="gx-switches">
        <Switch on={f.now} label="Available now" onToggle={() => set({ now: !f.now })} />
        <Switch on={f.reliable} label="Reliable only (95%+)" onToggle={() => set({ reliable: !f.reliable })} />
        <Switch on={f.spot} label="Include Spot · cheaper, can be interrupted" onToggle={() => set({ spot: !f.spot })} />
      </div>
      <div className="gx-popfoot">
        <button className="gx-btn gx-ghost gx-sm" type="button" onClick={() => set(Object.fromEntries(POP_KEYS.map((k) => [k, DEFAULT_FILTERS[k]])))}>Clear</button>
        <button className="gx-btn gx-primary gx-sm" type="button" onClick={onClose}>Show {count}</button>
      </div>
    </div>
  )
}

function SidePanel({ node, onClose, onRent }) {
  const ref = useRef(null)
  useEffect(() => {
    // An outside click only closes the panel; it never also selects the row underneath.
    const away = (e) => {
      if (ref.current && !ref.current.contains(e.target)) { e.preventDefault(); e.stopPropagation(); onClose() }
    }
    const esc = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('click', away, true)
    document.addEventListener('keydown', esc)
    ref.current?.querySelector('button')?.focus()
    return () => { document.removeEventListener('click', away, true); document.removeEventListener('keydown', esc) }
  }, [node, onClose])
  const specs = [
    ['Memory', `${node.v} GB`], ['Free GPUs', `${node.a} of ${node.n}`], ['CPU', `${node.c} cores`], ['RAM', `${node.r} GB`],
    ['Disk', `${Math.round(node.d)} GB`], ['Download', node.dl ? `${Math.round(node.dl)} Mbit/s` : '—'],
    ['Reliability', node.rel == null ? 'New' : `${Math.round(node.rel)}%`], ['CUDA', node.cuda ? String(node.cuda) : '—'],
  ]
  const min = Math.max(1, node.m)
  return (
    <aside className="gx-side" ref={ref} role="dialog" aria-label={`${node.g} details`}>
      <div className="gx-sidetop">
        <div><h3>{node.g}{node.t === 'spot' && <span className="gx-tag">Spot</span>}</h3><p>{[node.ci, node.co].filter(Boolean).join(', ')}</p></div>
        <button className="gx-btn gx-ghost gx-sm gx-icon" type="button" aria-label="Close" onClick={onClose}><X width={15} height={15} /></button>
      </div>
      <div className="gx-bigp">{money(node.p)} <small>per GPU-hour</small></div>
      {min > 1 && <p className="gx-muted gx-small">Rented as {min} GPUs at least · {money(node.p * min)}/h</p>}
      <div className="gx-specs">{specs.map(([k, v]) => <div key={k}><small>{k}</small><b>{v}</b></div>)}</div>
      <div className="gx-sidecta">
        <button className="gx-btn gx-primary" type="button" disabled={!isRentable(node)} onClick={() => onRent(node)}>
          {isRentable(node) ? 'Configure and rent' : 'Not available right now'}
        </button>
        <button className="gx-btn" type="button" onClick={onClose}>Close</button>
      </div>
    </aside>
  )
}

export function NodeRow({ node: x, selected, onOpen, onRent }) {
  return (
    <div className={`gx-tr gx-row${selected ? ' is-sel' : ''}`} role="row" tabIndex={0}
      onClick={() => onOpen(x)} onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) onOpen(x) }}>
      <span className="gx-gpu-name" role="cell"><b>{x.g}</b>{x.t === 'spot' && <span className="gx-tag">Spot</span>}<small>{x.a} free</small><small className="gx-show-sm">{x.v} GB · {x.ci || x.co}</small></span>
      <span role="cell" className="gx-hide-sm gx-mem">{x.v} GB</span>
      <span role="cell" className="gx-hide-sm gx-loc"><span className="gx-cc">{x.cc || '··'}</span><span>{x.ci || x.co}</span></span>
      <span role="cell" className="gx-hide-sm"><Rel r={x.rel} /></span>
      <span role="cell" className="gx-pr">{money(x.p)}<small>/h</small></span>
      <span role="cell" className="gx-go">
        <button className="gx-btn gx-sm" type="button" disabled={!isRentable(x)}
          onClick={(e) => { e.stopPropagation(); onRent(x) }}>{isRentable(x) ? 'Rent' : 'Busy'}</button>
      </span>
    </div>
  )
}

export function Market({ nodes, feedState, onRefresh, onRent }) {
  const [f, setF] = useState(DEFAULT_FILTERS)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const searchRef = useRef(null)
  const list = useMemo(() => filterNodes(nodes, f), [nodes, f])
  const total = nodes.filter((x) => x.now).length
  const count = POP_KEYS.filter((k) => f[k] !== DEFAULT_FILTERS[k]).length
  const set = (patch) => setF((prev) => ({ ...prev, ...patch }))
  const node = selected && nodes.find((x) => x.id === selected)

  useEffect(() => {
    const slash = (e) => {
      if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement?.tagName || '')) { e.preventDefault(); searchRef.current?.focus() }
    }
    document.addEventListener('keydown', slash)
    return () => document.removeEventListener('keydown', slash)
  }, [])

  return (
    <section role="tabpanel" aria-label="Market">
      <div className="gx-tool">
        <label className="gx-search">
          <Search width={15} height={15} />
          <span className="gl-sr">Search GPUs</span>
          <input ref={searchRef} type="search" placeholder="Search GPUs" autoComplete="off" inputMode="search" enterKeyHint="search"
            value={f.q} onChange={(e) => set({ q: e.target.value })} />
          <kbd className="gx-hide-sm">/</kbd>
        </label>
        <button className="gx-btn" type="button" data-filters-btn aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}>
          Filters{count > 0 && <span className="gx-count">{count}</span>}
        </button>
        <label className="gx-sort">
          <span className="gl-sr">Sort</span>
          <select value={f.sort} onChange={(e) => set({ sort: e.target.value })}>
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        {filtersOpen && <FiltersPopover f={f} set={set} count={list.length} onClose={() => setFiltersOpen(false)} />}
      </div>

      <div className="gx-meta"><span>{list.length} of {total} machines</span><span className="gx-hide-sm">Click a row for details</span></div>

      <div className="gx-table" role="table" aria-label="GPU machines">
        <div className="gx-tr gx-th" role="row">
          <span role="columnheader">GPU</span><span role="columnheader" className="gx-hide-sm">Memory</span>
          <span role="columnheader" className="gx-hide-sm">Location</span><span role="columnheader" className="gx-hide-sm">Reliability</span>
          <span role="columnheader" className="gx-pr">Price</span><span role="columnheader"><span className="gl-sr">Rent</span></span>
        </div>
        {feedState === 'loading' && !nodes.length ? <div className="gx-emptyrow"><span className="gl-spin" /> Loading Lium prices…</div>
          : feedState === 'error' && !nodes.length ? <div className="gx-emptyrow">Lium prices didn't load. <button className="gx-btn gx-sm" type="button" onClick={onRefresh}>Try again</button></div>
            : !list.length ? <div className="gx-emptyrow">No matches. <button className="gx-btn gx-sm" type="button" onClick={() => setF(DEFAULT_FILTERS)}>Clear filters</button></div>
              : list.map((x) => <NodeRow key={x.id} node={x} selected={selected === x.id} onOpen={(n) => setSelected(n.id)} onRent={onRent} />)}
      </div>

      {node && <SidePanel node={node} onClose={() => setSelected(null)} onRent={(n) => { setSelected(null); onRent(n) }} />}
    </section>
  )
}
