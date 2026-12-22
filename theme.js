// GPU Lab's styles. Colours come from the Möbius theme; each control has one
// rule here and one component in ui/Controls.jsx or ui/Overlays.jsx.
export const CSS = String.raw`
* { box-sizing:border-box }
.gx-app { position:fixed; inset:0; overflow:hidden; background:var(--bg); color:var(--text); font:14px/normal var(--font);
  --gx-panel:color-mix(in srgb, var(--surface) 65%, var(--bg)); --gx-line:color-mix(in srgb, var(--border) 60%, transparent);
  --gx-sel:color-mix(in srgb, var(--text) 10%, var(--surface)); --gx-ring:inset 0 0 0 1px var(--border);
  --gx-strong:var(--strong-fill, var(--text)); --gx-strong-fg:var(--strong-fg, var(--bg)); --gx-danger:var(--danger-text, var(--danger)) }
/* A faint violet light behind the top bar. */
.gx-app::before { content:""; position:absolute; left:-10%; right:-10%; top:-140px; height:300px; pointer-events:none;
  background:radial-gradient(55% 70% at 18% 35%, color-mix(in srgb, var(--accent) 26%, transparent), transparent 70%),
    radial-gradient(40% 60% at 88% 25%, color-mix(in srgb, var(--accent) 13%, transparent), transparent 70%) }
.gx-root, .gx-welcome, .gx-intro { position:relative; z-index:1; height:100%; overflow-y:auto; overscroll-behavior:contain; scrollbar-width:none }
button, input, select, textarea { font:inherit; color:inherit }
a { color:inherit; text-underline-offset:2px }
.gx-app :focus-visible { outline:2px solid var(--accent); outline-offset:2px }
.gx-sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%) }
.gx-spin { display:inline-block; width:14px; height:14px; border-radius:50%; border:2px solid var(--border); border-top-color:var(--accent); animation:gx-spin .9s linear infinite }
@keyframes gx-spin { to { transform:rotate(360deg) } }

/* Controls */
.gx-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; height:34px; padding:0 13px; border:0; border-radius:10px; background:var(--gx-panel);
  box-shadow:var(--gx-ring); font-weight:600; font-size:13px; cursor:pointer; white-space:nowrap; text-decoration:none }
.gx-btn:hover { background:color-mix(in srgb, var(--text) 6%, var(--gx-panel)) }
.gx-btn:disabled { opacity:.45; cursor:default }
.gx-lg { height:42px; padding:0 18px; border-radius:12px; font-size:14px }
.gx-sm { height:28px; padding:0 10px; font-size:12.5px; border-radius:8px }
.gx-icon { width:34px; padding:0 }
.gx-danger { color:var(--gx-danger) }
.gx-primary, .gx-primary:hover { background:var(--gx-strong); color:var(--gx-strong-fg); box-shadow:none }
.gx-primary:hover { opacity:.9 }
.gx-primary.gx-danger { background:var(--danger-fill); color:var(--accent-fg) }
.gx-select { appearance:none; height:34px; padding:0 30px 0 12px; border:0; border-radius:10px; box-shadow:var(--gx-ring); font-size:13px; font-weight:600; cursor:pointer;
  background:linear-gradient(45deg,transparent 50%,var(--muted) 50%) calc(100% - 15px) calc(50% + .5px) / 5px 5px no-repeat, linear-gradient(135deg,var(--muted) 50%,transparent 50%) calc(100% - 10px) calc(50% + .5px) / 5px 5px no-repeat, var(--gx-panel) }
.gx-select option { background:var(--surface) }
.gx-chips { display:flex; gap:5px; flex-wrap:wrap }
.gx-chip { height:28px; padding:0 10px; border:0; border-radius:8px; background:none; box-shadow:var(--gx-ring); font-size:12.5px; cursor:pointer }
.gx-chip[aria-pressed="true"] { background:var(--gx-strong); color:var(--gx-strong-fg); box-shadow:none; font-weight:600 }
.gx-switch { display:flex; justify-content:space-between; align-items:center; gap:10px; min-height:36px; font-size:13px; cursor:pointer }
.gx-switch input { appearance:none; flex:none; width:32px; height:19px; margin:0; border-radius:10px; background:var(--surface-2); box-shadow:var(--gx-ring); position:relative; cursor:pointer }
.gx-switch input::after { content:""; position:absolute; top:3px; left:3px; width:13px; height:13px; border-radius:50%; background:var(--muted); transition:left .15s }
.gx-switch input:checked { background:var(--accent-fill); box-shadow:none }
.gx-switch input:checked::after { left:16px; background:#fff }
.gx-search, .gx-input { height:36px; padding:0 12px; border:0; border-radius:10px; background:var(--gx-panel); box-shadow:var(--gx-ring); font-size:16px }
.gx-input { width:100% }
.gx-search { flex:1; min-width:0; display:flex; align-items:center; gap:8px; color:var(--muted) }
.gx-search input { flex:1; min-width:0; border:0; outline:0; background:none; color:var(--text) }
.gx-search:focus-within { box-shadow:inset 0 0 0 1px var(--focus-edge, var(--muted)) }
.gx-search svg { flex:none }
.gx-search kbd { font:11px var(--mono); padding:1px 5px; border-radius:5px; box-shadow:var(--gx-ring) }
.gx-btnrow.is-end { justify-content:flex-end }
.gx-empty { margin:0; padding:36px 16px; color:var(--muted); display:flex; gap:10px; justify-content:center; align-items:center }

/* Frame */
.gx-col { max-width:1040px; margin:0 auto; padding:14px 20px 32px }
.gx-hdr { display:flex; align-items:center; gap:10px; min-height:48px; margin-bottom:18px; position:relative; z-index:3 }
.gx-brand { display:flex; align-items:center; gap:8px; margin-right:6px } .gx-brand img { border-radius:8px; display:block } .gx-brand span { font-weight:650 }
.gx-seg { display:flex; gap:2px; padding:3px; border-radius:11px; background:var(--gx-panel); box-shadow:var(--gx-ring) }
.gx-seg button { min-height:32px; padding:0 12px; border:0; border-radius:8px; background:none; color:var(--muted); font-size:13px; font-weight:550; cursor:pointer }
.gx-seg button[aria-selected="true"] { background:var(--gx-sel); color:var(--text); box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--text) 12%, transparent) }
.gx-sp { flex:1 }
.gx-live { display:inline-flex; align-items:center; gap:6px; font-size:12px; color:var(--muted); white-space:nowrap }
.gx-live i { width:7px; height:7px; border-radius:50%; background:var(--muted) }
.gx-live.is-live i { background:var(--green); box-shadow:0 0 0 3px color-mix(in srgb, var(--green) 22%, transparent) }
.gx-ghost { background:none; box-shadow:none; color:var(--muted) } .gx-ghost:hover { color:var(--text) }
.gx-muted { color:var(--muted) } .gx-small { font-size:12.5px; margin:0 } .gx-err { color:var(--gx-danger) }
.gx-btnrow { display:flex; gap:8px; align-items:center; flex-wrap:wrap }
.gx-panel { border-radius:14px; background:var(--gx-panel); box-shadow:var(--gx-ring) }
.gx-show-sm { display:none }
.gx-bal { color:var(--muted); font-weight:400; font-size:12.5px } .gx-bal b { color:var(--text); font-size:13.5px; font-variant-numeric:tabular-nums }

/* Panels and dialogs */
.gx-side { position:fixed; inset:0 0 0 auto; z-index:15; width:min(380px,100%); padding:18px; display:flex; flex-direction:column; gap:14px; overflow-y:auto; background:var(--surface);
  box-shadow:-1px 0 0 var(--border),-24px 0 50px rgb(0 0 0 / .3); animation:gx-in .18s ease-out }
@keyframes gx-in { from { transform:translateX(24px); opacity:0 } }
dialog { margin:auto; border:0; color:inherit }
dialog:modal { overscroll-behavior:contain }
dialog::backdrop { background:rgb(0 0 0 / .55); overflow:hidden; overscroll-behavior:contain }
.gx-modal { width:min(520px,calc(100% - 40px)); max-width:none; max-height:calc(100% - 40px); padding:18px; border-radius:16px; background:var(--surface); box-shadow:var(--gx-ring),0 30px 80px rgb(0 0 0 / .5) }
.gx-modal[open] { display:grid; gap:14px } .gx-modal > * { min-width:0 }
.gx-modal.is-small { width:min(400px,calc(100% - 40px)) }
.gx-modalfoot { display:flex; justify-content:flex-end; gap:8px; padding-top:12px; border-top:1px solid var(--gx-line) }
.gx-top { display:flex; justify-content:space-between; align-items:flex-start; gap:10px } .gx-top h2 { margin:0; font-size:18px } .gx-top p { margin:2px 0 0; color:var(--muted); font-size:13px }
.gx-toast { inset:auto auto 22px 50%; translate:-50%; margin:0; max-width:calc(100% - 32px); padding:11px 16px; border:0; border-radius:12px; background:var(--gx-strong); color:var(--gx-strong-fg); font-size:13.5px; font-weight:600; pointer-events:none; transition:opacity .2s }
.gx-toast:popover-open { @starting-style { opacity:0 } }
/* Older browsers have no popover. */
@supports not selector(:popover-open) { .gx-toast { position:fixed; z-index:40 } .gx-toast:empty { display:none } }

/* Market */
.gx-tool { display:flex; gap:8px; align-items:center; position:relative; margin-bottom:10px }
.gx-count { min-width:17px; height:17px; padding:0 5px; border-radius:9px; background:var(--accent-fill); color:var(--accent-fg, #fff); font-size:10.5px; font-weight:700; display:inline-grid; place-items:center }
.gx-pop { position:absolute; top:calc(100% + 6px); right:0; z-index:6; width:min(360px,100%); padding:14px; border-radius:14px; background:var(--surface); box-shadow:var(--gx-ring),0 18px 50px rgb(0 0 0 / .4); display:grid; gap:12px }
.gx-pop h3 { margin:0 0 6px; font-size:11px; letter-spacing:.06em; text-transform:uppercase; color:var(--muted); font-weight:600 }
.gx-popfoot { display:flex; justify-content:space-between; padding-top:10px; border-top:1px solid var(--gx-line) }
.gx-meta { display:flex; justify-content:space-between; font-size:12px; color:var(--muted); margin:0 2px 8px }
.gx-table { border-radius:14px; background:var(--gx-panel); box-shadow:var(--gx-ring); overflow:hidden }
.gx-tr { display:grid; grid-template-columns:minmax(0,2.1fr) 70px minmax(0,1.5fr) 84px 90px 66px; gap:12px; align-items:center; padding:0 14px; min-height:48px }
.gx-th { min-height:34px; font-size:11px; letter-spacing:.06em; text-transform:uppercase; color:var(--muted); font-weight:600; border-bottom:1px solid var(--gx-line) }
.gx-row { border-top:1px solid var(--gx-line); cursor:pointer } .gx-th + .gx-row { border-top:0 }
.gx-row:hover, .gx-row.is-sel { background:color-mix(in srgb, var(--text) 4%, transparent) } .gx-row.is-sel { box-shadow:inset 2px 0 0 var(--accent) }
.gx-gpu-name { display:flex; align-items:baseline; gap:8px; min-width:0; flex-wrap:wrap } .gx-gpu-name b { font-weight:600 } .gx-gpu-name small { color:var(--muted); font-size:12px }
.gx-mem { color:var(--muted); font-variant-numeric:tabular-nums }
.gx-loc { display:flex; align-items:center; gap:8px; min-width:0; color:var(--muted) } .gx-loc span:last-child { white-space:nowrap; overflow:hidden; text-overflow:ellipsis }
.gx-cc { font:600 10.5px var(--mono); padding:2px 5px; border-radius:5px; background:var(--surface-2); color:var(--muted) }
.gx-rel { display:inline-flex; align-items:center; gap:6px; color:var(--muted); font-size:13px; font-variant-numeric:tabular-nums }
.gx-rel i { width:6px; height:6px; border-radius:50%; background:var(--green) } .gx-rel i.is-mid { background:var(--warning) } .gx-rel i.is-na { background:var(--border) }
.gx-pr { text-align:right; font-weight:650; font-variant-numeric:tabular-nums } .gx-pr small { color:var(--muted); font-weight:500; font-size:11.5px }
.gx-th .gx-pr { font-weight:600 } .gx-go { text-align:right }
.gx-row:hover .gx-go .gx-btn:not(:disabled) { background:var(--gx-strong); color:var(--gx-strong-fg); box-shadow:none }
.gx-tag { font-size:10.5px; font-weight:700; padding:1px 6px; border-radius:5px; box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--warning) 50%, var(--border)); color:var(--warning-text, var(--warning)); margin-left:6px; vertical-align:2px }
.gx-bigp { font-size:28px; font-weight:700; font-variant-numeric:tabular-nums } .gx-bigp small { font-size:13px; color:var(--muted); font-weight:500 }
.gx-sidecta { margin-top:auto; display:grid; gap:8px }
.gx-facts { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:1px; background:var(--gx-line); border-radius:12px; overflow:hidden; box-shadow:var(--gx-ring) }
.gx-facts.is-two { grid-template-columns:1fr 1fr }
.gx-facts div { padding:10px 12px; min-width:0; background:var(--gx-panel) } .gx-side .gx-facts div { background:var(--surface) }
.gx-facts b { display:block; font-weight:600; font-size:13.5px; font-variant-numeric:tabular-nums; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.gx-facts small, .gx-stats small { display:block; color:var(--muted); font-size:11px; text-transform:uppercase; letter-spacing:.05em }
.gx-more { display:block; width:100%; min-height:44px; border:0; border-top:1px solid var(--gx-line); background:none; font-size:13px; text-decoration:underline; text-underline-offset:3px; cursor:pointer }
.gx-more:focus-visible { outline-offset:-3px }

/* Rent */
.gx-sheet { height:auto; max-width:none; max-height:none; width:min(460px,100%); padding:0; gap:0; margin:0 }
.gx-sheet > .gx-top { padding:18px; border-bottom:1px solid var(--gx-line) }
.gx-sheet-body { flex:1; min-height:0; overflow-y:auto; padding:16px 18px; display:grid; gap:16px; align-content:start }
.gx-sheet-foot { display:flex; gap:8px; padding:14px 18px; border-top:1px solid var(--gx-line) } .gx-sheet-foot .gx-btn { flex:1; padding-inline:8px }
.gx-sheet .gx-select { width:100%; height:42px; font-size:14px; font-weight:400 }
.gx-sec h3 { margin:0 0 8px; font-size:13px } .gx-sec p { margin:6px 0 0; font-size:12.5px; color:var(--muted) }
.gx-stepper { display:inline-flex; align-items:center; border-radius:12px; overflow:hidden; box-shadow:var(--gx-ring) }
.gx-stepper button { width:42px; height:40px; border:0; background:var(--surface-2); font-size:18px; cursor:pointer } .gx-stepper button:disabled { opacity:.35; cursor:default }
.gx-stepper button:focus-visible { outline-offset:-2px }
.gx-stepper output { min-width:60px; text-align:center; font-weight:650; font-variant-numeric:tabular-nums }
.gx-more-options summary { line-height:44px; cursor:pointer; font-size:13px; font-weight:650 }
.gx-more-options > label:first-of-type { display:block; margin-bottom:6px; font-size:13px; color:var(--muted) } .gx-more-options .gx-input { margin-bottom:6px }
.gx-total div { display:flex; justify-content:space-between; align-items:baseline } .gx-total strong { font-size:22px } .gx-total small { color:var(--muted) }
.gx-note { display:flex; gap:9px; padding:10px 12px; border-radius:12px; background:var(--surface-2); font-size:12.5px } .gx-note svg { flex:none; color:var(--warning) }

/* My machines */
.gx-stats { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); border-radius:14px; background:var(--gx-panel); box-shadow:var(--gx-ring); margin-bottom:12px }
.gx-stats div { padding:12px 16px } .gx-stats div + div { border-left:1px solid var(--gx-line) } .gx-stats b { font-size:20px; font-variant-numeric:tabular-nums }
.gx-mwrap + .gx-mwrap { border-top:1px solid var(--gx-line) }
.gx-mrow { display:grid; grid-template-columns:minmax(0,1.15fr) minmax(0,1.5fr) minmax(0,1.3fr) 60px 88px 26px; gap:16px; align-items:center; padding:10px 14px; min-height:64px; cursor:pointer; list-style:none }
.gx-mrow::-webkit-details-marker { display:none }
.gx-mrow > * { min-width:0 }
.gx-mhead { min-height:34px; padding-block:0; color:var(--muted); font-size:12px; cursor:default }
.gx-mhead + .gx-mwrap { border-top:1px solid var(--gx-line) }
summary.gx-mrow:hover, .gx-mwrap[open] > .gx-mrow { background:color-mix(in srgb, var(--text) 3%, transparent) }
.gx-mrow small, .gx-past small { display:block; color:var(--muted); font-size:12px }
.gx-mrow b, .gx-past b { display:block; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.gx-name .gx-dot { display:inline-block; margin-right:7px; vertical-align:2px }
.gx-dot { width:7px; height:7px; border-radius:50%; background:var(--green); flex:none } .gx-dot.is-starting { background:var(--accent) } .gx-dot.is-bad { background:var(--danger) } .gx-dot.is-wait { background:var(--warning) }
.gx-v { font-weight:600; font-variant-numeric:tabular-nums }
.gx-spark { color:var(--accent) } .gx-spark svg { display:block; width:100%; height:22px }
.gx-chev { display:inline-grid; place-items:center; width:26px; height:26px; color:var(--muted); transition:transform .18s }
.gx-mwrap[open] > .gx-mrow .gx-chev { transform:rotate(180deg) }
.gx-mdet { padding:4px 14px 16px; display:grid; gap:14px }
.gx-gpus { display:grid; gap:8px }
.gx-gpu { display:grid; grid-template-columns:110px minmax(0,1fr) 48px 160px; gap:12px; align-items:center; font-size:12.5px } .gx-gpu b { text-align:right; font-variant-numeric:tabular-nums }
.gx-gpu .gx-spark svg { height:26px }
.gx-memw { display:grid; gap:4px; color:var(--muted); font-size:11.5px }
.gx-membar { height:6px; border-radius:3px; background:var(--surface-2); overflow:hidden } .gx-membar i { display:block; height:100%; border-radius:3px; background:var(--accent) }
.gx-membar.is-warn i { background:var(--warning) }
.gx-notice { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 14px; margin-bottom:12px; border-radius:12px; font-size:13px;
  background:color-mix(in srgb, var(--accent) 10%, var(--gx-panel)); box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--accent) 30%, transparent) }
.gx-ssh { display:flex; align-items:center; gap:8px; padding:6px 6px 6px 12px; border-radius:10px; background:var(--bg); box-shadow:var(--gx-ring); font:12px var(--mono); color:var(--muted) }
.gx-ssh span { flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }

/* Training: what a machine is working on, and runs that are over. */
.gx-prog { appearance:none; display:block; width:100%; height:6px; margin-top:7px; border:0 solid; border-radius:9px; overflow:clip; background:var(--surface-2) }
.gx-prog::-webkit-progress-bar { background:transparent }
.gx-prog::-webkit-progress-value { background:var(--accent); border-radius:9px }
.gx-prog::-moz-progress-bar { background:var(--accent); border-radius:9px }
.gx-two { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr)); gap:12px }
.gx-fact { padding:14px; border-radius:12px; background:var(--bg); box-shadow:var(--gx-ring) } .gx-fact h3 { margin:0 0 10px; font-size:14px }
.gx-fact dl { display:grid; grid-template-columns:auto minmax(0,1fr); gap:6px 14px; margin:0 } .gx-fact dt { color:var(--muted) } .gx-fact dd { margin:0; text-align:right; overflow-wrap:anywhere; font-variant-numeric:tabular-nums }
.gx-steps { list-style:none; margin:0; padding:0; display:grid; gap:8px; color:var(--muted) } .gx-steps li { display:flex; align-items:center; gap:10px } .gx-steps .is-ok, .gx-steps .is-now { color:var(--text) }
.gx-steps i { flex:none; width:16px; height:16px; border-radius:50%; border:1.5px solid var(--border) } .gx-steps .is-now i { border-color:var(--accent) }
.gx-steps .is-ok i { border-color:var(--green); background:radial-gradient(circle,var(--green) 0 40%,transparent 45%) }
.gx-loss { margin:12px 0 0; color:var(--accent) } .gx-loss svg { display:block; width:100%; height:64px } .gx-loss figcaption { display:flex; justify-content:space-between; margin-top:6px; font-size:12.5px; color:var(--muted) } .gx-loss b { color:var(--text) }
.gx-extra summary { line-height:32px; cursor:pointer; font-size:13px; color:var(--muted) }
.gx-sub { margin:20px 2px 8px; font-size:14px }
.gx-past .gx-btnrow { justify-content:flex-end }
.gx-past { display:grid; grid-template-columns:minmax(0,1.2fr) minmax(0,1.5fr) 60px 236px; gap:16px; align-items:center; padding:12px 14px } .gx-past + .gx-past { border-top:1px solid var(--gx-line) }

/* Account */
.gx-acct { display:grid; grid-template-columns:1.1fr 1fr; gap:12px; align-items:start }
.gx-stack { display:grid; gap:10px }
.gx-big { font-size:34px; font-weight:700; letter-spacing:-.02em; margin:8px 0 4px; font-variant-numeric:tabular-nums }
.gx-ok { display:inline-flex; align-items:center; gap:5px; color:var(--green-text, var(--green)); font-weight:600 }
.gx-fold { display:flex; justify-content:space-between; align-items:center; gap:10px; width:100%; padding:13px 16px; border:0; border-radius:14px; background:var(--gx-panel);
  box-shadow:var(--gx-ring); color:var(--text); font-weight:600; font-size:13.5px; cursor:pointer; text-align:left }
.gx-fold:hover { box-shadow:inset 0 0 0 1px var(--muted) } .gx-fold span { display:inline-flex; align-items:center; gap:6px; color:var(--muted); font-weight:400; font-size:12.5px }
.gx-lim { display:grid; gap:6px } .gx-limrow { display:flex; justify-content:space-between; align-items:center; font-size:13px } .gx-lim small { color:var(--muted); font-size:12px }
.gx-money { display:inline-flex; align-items:center; gap:4px; height:32px; padding:0 10px; border-radius:8px; background:var(--bg); box-shadow:var(--gx-ring); color:var(--muted) }
.gx-money input { width:64px; border:0; outline:0; background:none; text-align:right; font-size:16px; color:var(--text); font-variant-numeric:tabular-nums }
.gx-keyrow { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 12px; border-radius:10px; box-shadow:var(--gx-ring) }
.gx-keyrow > div { flex:1; min-width:0 } .gx-keyrow b { font-size:13px } .gx-keyrow small { display:block; font:11.5px var(--mono); color:var(--muted); overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.gx-box { padding:16px } .gx-box h2 { margin:0 0 2px; font-size:14px } .gx-box > p { margin:0; color:var(--muted); font-size:12.5px } .gx-box .gx-btnrow { margin-top:12px }
.gx-keyright { display:inline-flex; align-items:center; gap:8px; flex:none; font-size:12.5px }
.gx-paste { display:grid; gap:8px }
.gx-paste textarea { width:100%; min-height:72px; padding:10px; border:0; border-radius:10px; background:var(--bg); box-shadow:var(--gx-ring); font:13px/1.4 var(--mono); resize:vertical }
.gx-pastefoot { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap } .gx-pastefoot small { color:var(--muted); font-size:12px }
.gx-hist { width:100%; border-collapse:collapse; font-size:13px; font-variant-numeric:tabular-nums }
.gx-hist th { text-align:left; font-size:11px; letter-spacing:.05em; text-transform:uppercase; color:var(--muted); font-weight:600; padding:6px 8px }
.gx-hist td { padding:9px 8px; border-top:1px solid var(--gx-line) } .gx-hist :is(td,th):last-child { text-align:right } .gx-hist small { font-size:11.5px }

/* First screen and setup */
.gx-intro { display:grid; place-content:center; justify-items:center; gap:36px; padding:24px; text-align:center }
.gx-intro h1 { margin:0; max-width:13ch; font-size:clamp(34px,6vw,60px); line-height:1.05; letter-spacing:-.03em; text-wrap:balance }
.gx-intro-acts { display:flex; flex-wrap:wrap; justify-content:center; gap:10px } .gx-intro-acts .gx-btn { height:46px; padding:0 22px; font-size:15px }
.gx-welcome-in { max-width:620px; margin:0 auto; padding:28px 18px; display:grid; justify-items:center; gap:20px } .gx-welcome img { border-radius:14px }
.gx-welcome h1 { margin:-6px 0 0; font-size:24px; letter-spacing:-.01em }
.gx-stepcards { width:100%; display:grid; gap:8px }
.gx-step { display:grid; grid-template-columns:28px 1fr auto; gap:12px; align-items:center; padding:12px 14px; border-radius:14px; background:var(--surface); box-shadow:var(--gx-ring) }
.gx-step.is-active { box-shadow:inset 0 0 0 1px var(--muted) } .gx-step.is-done { opacity:.8 }
.gx-step h2 { margin:0; font-size:14px }
.gx-step-num { width:28px; height:28px; border-radius:50%; display:grid; place-items:center; font-size:12.5px; font-weight:700; background:var(--surface-2); color:var(--muted) }
.gx-step.is-done .gx-step-num { background:color-mix(in srgb, var(--green) 22%, transparent); color:var(--green-text, var(--green)) }
.gx-step-tag, .gx-link { font-size:12.5px; color:var(--muted) }
.gx-step-body { grid-column:2 / -1; display:grid; gap:10px } .gx-step-body p { margin:0; color:var(--muted); font-size:13px }
@media (max-width:640px) { .gx-step-body { grid-column:1 / -1 } }
@media (max-width:480px) { .gx-tool { flex-wrap:wrap } .gx-search { flex-basis:100% } .gx-tool .gx-select { flex:1 }
  .gx-intro-acts { flex-direction:column; width:min(300px,100%); justify-self:center } }

/* Small screens, touch, less motion */
@media (max-width:820px) {
  .gx-col { padding:10px 12px 28px }
  .gx-hdr { flex-wrap:wrap; row-gap:8px } .gx-seg { order:5; flex-basis:100% } .gx-seg button { flex:1 }
  .gx-hide-sm { display:none !important } .gx-show-sm { display:inline-flex }
  .gx-tr { grid-template-columns:minmax(0,1fr) 78px 60px } .gx-gpu-name small.gx-show-sm { display:block; flex-basis:100% }
  .gx-mrow { grid-template-columns:minmax(0,1fr) 26px; gap:8px } .gx-mrow > span:not(.gx-chev) { grid-column:1 } .gx-mrow .gx-chev { grid-column:2; grid-row:1 }
  .gx-mrow > .gx-v { font-size:13px } .gx-mrow > .gx-v::before { content:attr(data-label) " "; color:var(--muted); font-weight:400 }
  .gx-facts { grid-template-columns:1fr 1fr }
  .gx-gpu { grid-template-columns:80px minmax(0,1fr) 40px } .gx-gpu .gx-memw { grid-column:1/-1 }
  .gx-acct { grid-template-columns:1fr } .gx-stats b { font-size:17px } .gx-stats div { padding:10px 12px }
  .gx-past { grid-template-columns:minmax(0,1fr); gap:8px } .gx-past .gx-btnrow { justify-content:flex-start }
}
@media (pointer:coarse) { .gx-btn, .gx-select { height:44px } .gx-icon { width:44px } .gx-chip { height:38px } .gx-extra summary { line-height:44px } }
@media (prefers-reduced-motion:reduce) { .gx-side, .gx-spin { animation:none } .gx-chev, .gx-switch input::after, .gx-toast { transition:none } }
`
