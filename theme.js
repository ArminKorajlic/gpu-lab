// GPU Lab stylesheet, ported from the approved v8 Pages preview.
export const CSS = String.raw`
* { box-sizing: border-box; }
.gl-app { position: fixed; inset: 0; display: flex; flex-direction: column; overflow: hidden; background: var(--bg); color: var(--text); font-family: var(--font);
  --border-light: color-mix(in srgb, var(--border) 70%, transparent);
  --hover-wash: color-mix(in srgb, var(--text) 6%, transparent);
  --mono: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  --gl-btn-fill: var(--btn-fill, var(--surface-2)); --gl-sel: var(--sel-fill, var(--surface-2));
  --gl-strong: var(--strong-fill, var(--text)); --gl-strong-fg: var(--strong-fg, var(--bg));
  --gl-focus: var(--focus-edge, var(--muted)); --gl-edge: var(--btn-edge, var(--border)); }
/* Scrolling areas keep scrolling by wheel, touch and keys, but show no scrollbar. */
.gl-noscrollbar { overflow-y: auto; scrollbar-width: none; -ms-overflow-style: none; overscroll-behavior: contain; }
.gl-noscrollbar::-webkit-scrollbar { display: none; }
button, input, select { font: inherit; color: inherit; }
a { color: inherit; text-decoration: underline; text-underline-offset: 2px; }
.gl-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }


.gl-root { flex: 1; min-height: 0; width: 100%; max-width: 1640px; margin: 0 auto; padding: 18px 20px 16px; display: flex; flex-direction: column; }

/* Header: the same pattern as the other Möbius apps (title + one-line status, actions right). */
.gl-head { display: flex; align-items: center; gap: 14px; justify-content: space-between; flex-wrap: wrap; }
.gl-title h1 { margin: 0; font-size: 21px; font-weight: 700; letter-spacing: -.01em; }
.gl-title p { margin: 3px 0 0; font-size: 13px; color: var(--muted); }
.gl-actions { display: flex; gap: 8px; align-items: center; }

.gl-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 40px; padding: 0 15px;
  border-radius: 12px; border: 1px solid var(--gl-edge); background: var(--gl-btn-fill); font-weight: 600; font-size: 14px; cursor: pointer;
  text-decoration: none; white-space: nowrap; }
.gl-btn:hover { background: color-mix(in srgb, var(--gl-btn-fill) 88%, var(--text)); }
.gl-btn:focus-visible, .gl-chip:focus-visible, .gl-tab:focus-visible, .gl-opt:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.gl-btn.is-strong { background: var(--gl-strong); color: var(--gl-strong-fg); border-color: transparent; }
.gl-btn.is-strong:hover { opacity: .9; }
.gl-btn.is-ghost { background: transparent; }
.gl-btn.is-ghost:hover { background: var(--hover-wash); }
.gl-btn.is-danger { background: var(--danger-fill); color: var(--accent-fg); border-color: transparent; }
.gl-btn.is-icon { width: 40px; padding: 0; }
.gl-btn.is-sm { min-height: 34px; padding: 0 12px; font-size: 13px; border-radius: 10px; }
.gl-btn svg { width: 16px; height: 16px; flex: none; }

.gl-pill { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 14px; border-radius: 12px;
  border: 1px solid var(--border); background: var(--surface); font-size: 13.5px; cursor: pointer; }
.gl-pill strong { font-size: 15px; font-variant-numeric: tabular-nums; }
.gl-pill span { color: var(--muted); }

/* Tabs */
.gl-tabs { display: flex; gap: 6px; margin: 10px 0 14px; border-bottom: 1px solid var(--border-light); }
.gl-tab { position: relative; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 14px;
  border: 0; background: none; color: var(--muted); font-size: 14.5px; font-weight: 500; cursor: pointer; border-radius: 10px 10px 0 0; }
.gl-tab:hover { color: var(--text); background: var(--hover-wash); }
.gl-tab[aria-selected="true"] { color: var(--text); font-weight: 650; }
.gl-tab[aria-selected="true"]::after { content: ""; position: absolute; left: 10px; right: 10px; bottom: -1px; height: 2px; border-radius: 2px; background: var(--text); }
.gl-badge { min-width: 20px; height: 20px; padding: 0 6px; border-radius: 10px; background: var(--accent-fill); color: var(--accent-fg);
  font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; }

.gl-panel { flex: 1; min-height: 0; padding-bottom: 8px; }
.gl-panel[hidden] { display: none !important; }
.gl-panel.gl-market { display: flex; flex-direction: column; overflow: hidden; padding-bottom: 0; }

/* Market */

.gl-stats { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:12px }
.gl-stat { text-align:start; display:flex; align-items:center; gap:9px; background:none; border:none; font-size:.875rem; color:var(--muted) }
button.gl-stat { min-height:44px; padding:0 14px; cursor:pointer; border:1px solid var(--border); border-radius:10px; background:var(--surface) }
button.gl-stat:hover { background:var(--surface-2) }
.gl-stat b { color:var(--text); font-variant-numeric:tabular-nums }
.gl-stat:last-child { margin-inline-start:auto; font-size:.8125rem }
.gl-live { display:flex; align-items:center; gap:6px }
.gl-ftoggle { display:none }
.gl-clear { margin-inline-start:auto }
.gl-list { container:offers / inline-size; scroll-padding-block:50px }
.gl-list:focus-visible { outline:2px solid var(--accent); outline-offset:-3px }
.gl-live i { width: 8px; height: 8px; border-radius: 50%; background: var(--muted); display: inline-block; }
.gl-live.is-live i { background: var(--green); box-shadow: 0 0 0 3px color-mix(in srgb, var(--green) 25%, transparent); }

.gl-filters { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: 10px; }
.gl-search { flex: 1 1 220px; display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 12px; border-radius: 12px;
  background: var(--surface); border: 1px solid var(--border); }
.gl-search:focus-within { border-color: var(--gl-focus); box-shadow: 0 0 0 1px var(--gl-focus); }
.gl-search svg { width: 16px; height: 16px; color: var(--muted); flex: none; }
.gl-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; font-size: 16px; }
.gl-select { min-height: 44px; padding: 0 34px 0 12px; border-radius: 12px; border: 1px solid var(--border); background: var(--surface);
  font-size: 14px; appearance: none; cursor: pointer;
  background-image: linear-gradient(45deg, transparent 50%, var(--muted) 50%), linear-gradient(135deg, var(--muted) 50%, transparent 50%);
  background-position: calc(100% - 17px) 18px, calc(100% - 12px) 18px; background-size: 5px 5px; background-repeat: no-repeat; }
.gl-select:focus { outline: 0; border-color: var(--gl-focus); box-shadow: 0 0 0 1px var(--gl-focus); }
.gl-chips { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 6px; }
.gl-chips > span { font-size: 12.5px; color: var(--muted); margin-right: 2px; }
.gl-chip { min-height: 44px; padding: 0 12px; border-radius: 999px; border: 1px solid var(--border); background: transparent; font-size: 13px; cursor: pointer; }
.gl-chip:hover { background: var(--hover-wash); }
.gl-chip[aria-pressed="true"] { background: var(--gl-sel); border-color: var(--gl-focus); font-weight: 650; }
.gl-toggle { min-height:44px; margin-inline-start:10px; display: inline-flex; align-items: center; gap: 8px; font-size: 13.5px; cursor: pointer; user-select: none; }
.gl-toggle input { appearance: none; width: 36px; height: 22px; border-radius: 11px; background: var(--surface-2); border: 1px solid var(--border);
  position: relative; cursor: pointer; margin: 0; transition: background .15s; }
.gl-toggle input::after { content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--muted); transition: transform .15s, background .15s; }
.gl-toggle input:checked { background: var(--accent-fill); border-color: transparent; }
.gl-toggle input:checked::after { transform: translateX(14px); background: #fff; }
.gl-toggle input:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

.gl-count { font-size: 13px; color: var(--muted); margin: 0 0 8px; }
.gl-listbox { position: relative; flex: 1; min-height: 0; border: 1px solid var(--border); border-radius: 16px; overflow: hidden; background: var(--surface); }
.gl-list { height: 100%; }
/* With no scrollbar, a soft fade at the bottom says there is more to scroll. */
.gl-listbox::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 44px; pointer-events: none;
  background: linear-gradient(to bottom, transparent, var(--surface)); opacity: 1; transition: opacity .2s; }
.gl-listbox.is-end::after { opacity: 0; }

table { inline-size:100%; border-spacing:0; text-align:start; font-size:.9rem; font-variant-numeric:tabular-nums }
th,td { text-align:start; padding:8px clamp(8px,1cqi,18px); border-block-end:1px solid var(--border-light) }
thead { position:sticky; inset-block-start:0; z-index:1; background:color-mix(in srgb,var(--surface-2) 45%,var(--surface)) }
thead th { padding-block:13px; font-size:.84rem; font-weight:550; color:var(--muted) }
tbody th { font-size:1rem; position:sticky; inset-inline-start:0; background:var(--surface) }
tbody tr:is(:hover,:focus-within) :is(td,th) { background:color-mix(in srgb,var(--surface) 92%,var(--text)) }
td small { display:block; font-size:.81rem; color:var(--muted); margin-top:3px }
td:nth-child(2) { font-weight:600 }
td:nth-child(7),th:nth-child(7),td:last-child { text-align:end }
td:last-child { width:1% }
td:last-child button { min-height:44px; min-width:106px }
td:last-child button:disabled { color:var(--muted); cursor:default }
.gl-btn:disabled { opacity:.55; cursor:default }
.gl-rel { display:inline-flex; gap:6px; align-items:center }
.gl-tag { font-size: 11.5px; padding: 1px 7px; border-radius: 6px; border: 1px solid var(--border); color: var(--muted); }
.gl-tag.is-spot { border-color: color-mix(in srgb, var(--warning) 45%, var(--border)); color: var(--warning-text); }
.gl-rel i { width: 8px; height: 8px; border-radius: 50%; background: var(--green); }
.gl-rel i.is-mid { background: var(--warning); }
.gl-rel i.is-na { background: var(--border); }
.gl-price b { font-size: 16px; font-variant-numeric: tabular-nums; }
.gl-price small { display: block; color: var(--muted); font-size: 12px; margin-top: 2px; }
.gl-empty { padding: 34px 18px; text-align: center; color: var(--muted); font-size: 14px; }

/* My machines */
.gl-mhead { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 12px; flex-wrap: wrap; }
.gl-mhead p { margin: 0; color: var(--muted); font-size: 13.5px; }
.gl-mhead strong { color: var(--text); }
.gl-machines { display: grid; gap: 12px; }
.gl-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 16px; }
.gl-mtop { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; flex-wrap: wrap; }
.gl-msub { margin-top: 4px; font-size: 13px; color: var(--muted); }
.gl-status { display: inline-flex; align-items: center; gap: 7px; font-size: 13px; font-weight: 600; padding: 4px 10px; border-radius: 999px; background: var(--surface-2); }
.gl-status i { width: 8px; height: 8px; border-radius: 50%; background: var(--green); }
.gl-status.is-starting i { background: transparent; border: 2px solid var(--accent); border-right-color: transparent; width: 11px; height: 11px; animation: gl-spin .9s linear infinite; }
@keyframes gl-spin { to { transform: rotate(360deg); } }
.gl-bar { height: 5px; border-radius: 3px; background: var(--surface-2); margin-top: 8px; overflow: hidden; }
.gl-bar span { display: block; height: 100%; border-radius: 3px; background: var(--accent); }
.gl-bar.is-warn span { background: var(--warning); }
.gl-mact { display: flex; gap: 8px; flex-wrap: wrap; }
.gl-mact .gl-spacer { flex: 1; }
.gl-ssh { margin-top: 12px; display: flex; align-items: center; gap: 8px; background: var(--bg); border: 1px solid var(--border-light); border-radius: 10px; padding: 8px 10px; font-family: var(--mono); font-size: 12.5px; color: var(--muted); overflow-x: auto; white-space: nowrap; }

/* Account */
.gl-acct { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.gl-acct .gl-card h2 { margin: 0 0 4px; font-size: 15px; }
.gl-acct .gl-card > p { margin: 0 0 12px; font-size: 13px; color: var(--muted); }
.gl-big { font-size: 34px; font-weight: 750; letter-spacing: -.02em; font-variant-numeric: tabular-nums; margin: 6px 0 2px; }
.gl-kv { display: flex; justify-content: space-between; gap: 10px; padding: 9px 0; border-top: 1px solid var(--border-light); font-size: 13.5px; }
.gl-kv span:first-child { color: var(--muted); }
.gl-kv span:last-child { font-variant-numeric: tabular-nums; }
.gl-limit { margin-top: 12px; }
.gl-limit-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; font-size: 13.5px; }
.gl-money { display: inline-flex; align-items: center; gap: 4px; min-height: 38px; padding: 0 10px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg); }
.gl-money input { width: 64px; border: 0; outline: 0; background: none; font-size: 16px; text-align: right; font-variant-numeric: tabular-nums; }
.gl-money:focus-within { border-color: var(--gl-focus); box-shadow: 0 0 0 1px var(--gl-focus); }
.gl-limit small { display: block; margin-top: 6px; font-size: 12px; color: var(--muted); }
.gl-tx { display: grid; grid-template-columns: 1fr auto; gap: 2px 10px; padding: 10px 0; border-top: 1px solid var(--border-light); font-size: 13.5px; }
.gl-tx small { color: var(--muted); font-size: 12px; }
.gl-tx b { font-variant-numeric: tabular-nums; font-weight: 600; text-align: right; }
.gl-tx b.is-plus { color: var(--green-text); }
.gl-conn { display: flex; gap: 10px; align-items: flex-start; font-size: 13.5px; padding: 10px 0; border-top: 1px solid var(--border-light); }
.gl-conn svg { width: 18px; height: 18px; flex: none; margin-top: 1px; }
.gl-conn .is-ok { color: var(--green); }
.gl-conn .is-no { color: var(--muted); }
.gl-conn small { display: block; color: var(--muted); font-size: 12.5px; margin-top: 2px; }

/* Rent sheet */
.gl-scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); opacity: 0; pointer-events: none; transition: opacity .2s; z-index: 20; }
.gl-scrim.is-open { opacity: 1; pointer-events: auto; }
.gl-sheet { position: fixed; top: 0; right: 0; bottom: 0; width: min(460px, 100%); background: var(--surface); border-left: 1px solid var(--border);
  transform: translateX(100%); transition: transform .24s cubic-bezier(.2,.8,.2,1); z-index: 21; display: flex; flex-direction: column; }
.gl-sheet.is-open { transform: none; }
.gl-sheet-head { padding: 18px 18px 12px; display: flex; justify-content: space-between; gap: 10px; align-items: flex-start; border-bottom: 1px solid var(--border-light); }
.gl-sheet-head h2 { margin: 0; font-size: 18px; }
.gl-sheet-head p { margin: 4px 0 0; color: var(--muted); font-size: 13px; }
.gl-sheet-body { padding: 16px 18px; overflow-y: auto; flex: 1; display: grid; gap: 18px; align-content: start; }
.gl-sec h3 { margin: 0 0 8px; font-size: 13px; font-weight: 650; }
.gl-sec > p { margin: 6px 0 0; font-size: 12.5px; color: var(--muted); }
.gl-stepper { display: inline-flex; align-items: center; border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
.gl-stepper button { width: 42px; height: 40px; border: 0; background: var(--gl-btn-fill); cursor: pointer; font-size: 18px; }
.gl-stepper button:disabled { opacity: .35; cursor: default; }
.gl-stepper output { min-width: 60px; text-align: center; font-weight: 650; font-variant-numeric: tabular-nums; }
.gl-opts { display: grid; gap: 6px; }
.gl-opt { display: flex; gap: 10px; align-items: flex-start; text-align: left; padding: 10px 12px; border-radius: 12px; border: 1px solid var(--border); background: transparent; cursor: pointer; width: 100%; }
.gl-opt:hover { background: var(--hover-wash); }
.gl-opt[aria-checked="true"] { background: var(--gl-sel); border-color: var(--gl-focus); }
.gl-opt .gl-radio { width: 18px; height: 18px; border-radius: 50%; border: 2px solid var(--border); flex: none; margin-top: 1px; }
.gl-opt[aria-checked="true"] .gl-radio { border-color: var(--text); background: radial-gradient(circle, var(--text) 0 4px, transparent 5px); }
.gl-opt b { font-size: 13.5px; display: block; }
.gl-opt small { color: var(--muted); font-size: 12.5px; }
.gl-quote { background: var(--bg); border: 1px solid var(--border-light); border-radius: 14px; padding: 4px 14px; }
.gl-quote .gl-kv:first-child { border-top: 0; }
.gl-quote .gl-kv.is-total span { color: var(--text); font-weight: 700; }
.gl-note { display: flex; gap: 9px; align-items: flex-start; font-size: 12.5px; padding: 10px 12px; border-radius: 12px; background: var(--surface-2); }
.gl-note svg { width: 16px; height: 16px; flex: none; margin-top: 1px; }
.gl-note.is-ok svg { color: var(--green); }
.gl-note.is-warn svg { color: var(--warning); }
.gl-note.is-info svg { color: var(--muted); }
.gl-sheet-foot { padding: 14px 18px; border-top: 1px solid var(--border-light); display: flex; gap: 8px; }
.gl-sheet-foot .gl-btn { flex: 1; min-height: 46px; }

/* Dialog + toast */
.gl-dialog { position: fixed; inset: 0; display: grid; place-items: center; z-index: 30; padding: 18px; pointer-events: none; }
.gl-dialog[hidden] { display: none; }
.gl-dialog-box { pointer-events: auto; width: min(400px, 100%); background: var(--surface); border: 1px solid var(--border); border-radius: 18px; padding: 20px; box-shadow: 0 20px 60px rgba(0,0,0,.45); }
.gl-dialog-box h2 { margin: 0 0 6px; font-size: 17px; }
.gl-dialog-box p { margin: 0 0 16px; font-size: 13.5px; color: var(--muted); line-height: 1.45; }
.gl-dialog-box .gl-row2 { display: flex; gap: 8px; justify-content: flex-end; }
.gl-toast { position: fixed; left: 50%; bottom: 22px; transform: translate(-50%, 20px); opacity: 0; transition: all .2s; z-index: 40;
  background: var(--gl-strong); color: var(--gl-strong-fg); padding: 11px 16px; border-radius: 12px; font-size: 13.5px; font-weight: 600; max-width: calc(100% - 32px); }
.gl-toast.is-on { opacity: 1; transform: translate(-50%, 0); }


.gl-sheet-foot { flex-wrap:wrap }
.gl-summary { flex-basis:100%; display:flex; justify-content:space-between; font-size:.9rem }
.gl-sheet-body { min-height:0; grid-auto-rows:max-content }

@media (pointer:coarse) { .gl-btn,.gl-btn.is-sm,.gl-pill,.gl-chip { min-width:44px; min-height:44px } }
.gl-limit small { color:var(--text); font-size:.875rem }
@container offers (inline-size < 58rem) {
  table, tbody { display:block }
  thead { display:none }
  tr { display:grid; grid-template-columns:1fr auto; gap:7px; padding:14px; border-bottom:1px solid var(--border) }
  tr :is(td,th) { padding:0; border:0; position:static; width:auto }
  td:nth-child(7) { grid-area:1/2/3/3 }
  td:nth-child(7) b::after { content:" / GPU·h"; font-size:.78rem; color:var(--muted) }
  td:nth-child(2)::after { content:" per GPU" }
  td:nth-child(3)::before { content:"Free GPUs: " }
  td:nth-child(3),td:nth-child(4),td:nth-child(5) { grid-column:1/-1 }
  td:nth-child(5) small { display:inline }
  td:nth-child(5) small::before { content:", " }
  td:nth-child(6) { align-self:center }
  td:nth-child(6)::before { content:"Reliability: " }
  td:last-child { width:auto; grid-column:2; grid-row:6 }
}
@media (max-width:970px), (max-height:680px) {
  .gl-panel.gl-market { overflow-y:auto; scrollbar-width:none; display:block }
  .gl-panel.gl-market::-webkit-scrollbar { display:none }
  .gl-listbox { min-height:0 }
  .gl-list { height:auto; overflow:visible }
  .gl-listbox { overflow:clip }
  .gl-listbox::after { display:none }
}
@media (max-width:900px) {
  .gl-root { padding:10px 12px }
  .gl-head { gap:5px }
  .gl-title p, .gl-pill-sub { display:none }
  .gl-tab { padding-inline:7px; font-size:.85rem; gap:4px }
  .gl-tabs { margin:4px 0 10px; justify-content:space-between }
  .gl-stats { display:grid; grid-template-columns:1fr 1fr; gap:6px }
  .gl-stat:first-child,.gl-stat:last-child { grid-column:1/-1; margin:0; justify-content:center }
  button.gl-stat { justify-content:center; font-size:.8rem; gap:4px; padding:4px; flex-wrap:wrap }
  .gl-stat:last-child { font-size:.76rem }
  .gl-title h1 { font-size:clamp(1.1rem, 1rem + 1vw, 1.35rem) }
  .gl-filters { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:6px }
  .gl-search { min-width:0 }
  .gl-ftoggle { display:flex }
  .gl-filters label:not(.gl-search) { grid-column:1/-1 }
  .gl-select { width:100% }
  .gl-market:not(.expanded) :is(.gl-filters label:not(.gl-search),.gl-chips) { display:none }
  .gl-chip { padding:0 8px; min-width:44px }
  .gl-toggle { margin:0 }
  .gl-sheet-foot { padding:10px }
  .gl-sheet-foot .gl-btn { padding-inline:6px }
  .gl-btn,.gl-btn.is-sm,.gl-pill { min-height:44px; min-width:44px }

  .gl-acct { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .gl-sheet, .gl-scrim, .gl-toast, .gl-toggle input::after { transition: opacity .01s; }
  .gl-status.is-starting i { animation: none; }
}
.gl-machines {container: lab / inline-size; grid-template-columns:minmax(0,1fr); gap:18px}
.gl-machines article {padding:clamp(12px,1.4cqi,23px)}
.gl-mtop h2 {margin:0; font-size:1.28rem; letter-spacing:-.02em}
.gl-msub {font-size:.94rem; line-height:1.5}
.gl-mhead {align-items:center}
.gl-mhead p {line-height:1.6}
.gl-mhead .gl-btn,.gl-mact .gl-btn,.gl-tool .gl-btn {min-height:44px}
.gl-mhead .gl-btn {padding-inline:10px}
.gl-mhead .gl-btn:first-of-type {margin-inline-start:auto}
.gl-mact {align-items:center;gap:7px}
.gl-mact .gl-btn {font-weight:550; padding:0 12px}
.gl-mact .gl-btn:first-child {margin-inline-end:5px}
.gl-mact [data-act="remove"] {color:var(--danger-text)}
.lab-summary,.lab-row,.lab-line,.lab-top {display:flex;align-items:center; flex-wrap:wrap;gap:10px;justify-content:space-between}
.lab-summary {margin-block:14px; padding-block:12px; border-block:1px solid var(--border); font-size:.94rem}
.lab-summary span,.lab-caption,.lab-sub {color:var(--muted);font-size:.88rem}
.lab-summary b,.lab-row b,.lab-line b {font-variant-numeric:tabular-nums}
.lab-summary b {margin-inline-start:5px;color:var(--text)}
.lab-data {display:grid;gap:12px; margin-block-end:16px}
.lab-row {display:grid;grid-template-columns:1fr 1fr; gap:14px; font-size:.9rem}
.lab-load {grid-column:1/-1}
.lab-row b {font-size:1.08rem}
.lab-row svg {display:block; inline-size:100%;height:52px;margin-top:8px;color:var(--accent)}
.lab-row progress {inline-size:100%; height:9px; display:block; accent-color:var(--accent); margin:9px 0}
.lab-row+.lab-row {border-top:1px solid var(--border); padding-top:12px}
.lab-line {gap:4px}
.lab-caption {margin-block:6px; line-height:1.45}
.lab-top {margin-bottom:12px}
.lab-top h2 {margin:0;font-size:1.3rem}
.lab-top button {margin-inline-start:auto}
.gl-tool {inline-size:min(660px,94%); max-block-size:90dvh; padding:20px; border:1px solid var(--border); border-radius:18px; color:var(--text); background:var(--surface)}
.gl-tool::backdrop {background:rgb(0 0 0 / .62)}
.gl-tool :is(pre,textarea,select,.lab-target) {display:block; color:var(--text); background:var(--bg); padding:12px; width:100%; border:1px solid var(--border); border-radius:10px; margin:8px 0 12px; font:inherit}
.gl-tool textarea {resize:vertical; font-size:16px}
.gl-tool pre {font: .92rem/1.6 var(--mono); white-space:pre-wrap; overflow-wrap:anywhere}
.gl-tool .lab-target {border-inline-start:3px solid var(--accent); overflow-wrap:anywhere;line-height:1.55}
.gl-tool .lab-file {border-bottom:1px solid var(--border);padding-block:8px; overflow-wrap:anywhere}
.gl-tool button:disabled {opacity:.55}
.gl-tool label {display:block;font-weight:600;margin-top:16px}
.gl-tool .lab-reply {line-height:1.5;overflow-wrap:anywhere}
@container lab (min-width: 780px) {
  .lab-row {grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1fr);gap:clamp(20px,4cqi,72px)}
  .lab-load {grid-column:auto}
  .lab-summary {justify-content:start;gap:clamp(16px,4cqi,72px)}
}
@container lab (max-width: 640px) {
  .gl-mact {display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
  .gl-mact .gl-btn {font-size:.86rem;white-space:normal;padding:5px}
  .gl-mact .gl-btn:first-child {grid-column:1/-1;margin:0}
  .gl-mact .gl-spacer {display:none}
  .lab-summary {display:grid;grid-template-columns:1fr 1fr}
  .lab-summary b {display:block;margin:4px 0 0}
  .gl-mtop h2 {font-size:1.1rem}
  .gl-mtop {gap:6px}
}
/* GPU Lab · tema */
 .gl-app {--gl-r-card:16px;--gl-r-ctl:12px;--gl-h-ctl:44px;--gl-h-chip:44px;--gl-fs-small:13px;--gl-fs-num:20px}
.gl-root {font-size:14px}
.gl-title h1 {font-size:22px}
.gl-tabs {gap:20px;margin-block:6px 12px}
.gl-tab {padding-inline:3px}
.gl-tab[aria-selected="true"]::after {left:0;right:0}
.gl-stats {border:1px solid var(--border);border-radius:var(--gl-r-card);background:var(--surface);gap:0;overflow:clip}
button.gl-stat {border:0;border-radius:0;min-height:var(--gl-h-ctl);padding-inline:14px}
.gl-stat:last-child {padding-inline:14px}
.gl-stat b {font-size:14px}
.result-head {display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;gap:6px}
.gl-count {margin:0;font-size:13px}
.gl-seg {display:flex;gap:2px;padding:2px;border:1px solid var(--border);border-radius:var(--gl-r-ctl);background:var(--surface)}
.gl-seg button {cursor:pointer;min-height:calc(var(--gl-h-ctl) - 6px);position:relative;padding-inline:12px;border-radius:9px;color:var(--muted);background:none;border:0;font-size:13px}
.gl-seg button::after {content:"";position:absolute;inset:-3px 0}
.gl-seg [aria-pressed=true] {background:var(--gl-sel);box-shadow:inset 0 0 0 1px var(--gl-edge);color:var(--text);font-weight:600}
.gl-listbox:has(.gl-grid) {background:var(--bg);border:none;border-radius:0}
.gl-grid {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:2px}
.gl-model {display:flex;flex-direction:column;text-align:start;padding:14px;cursor:pointer;background:var(--surface);border:1px solid var(--border);border-radius:var(--gl-r-card)}
.gl-model:hover {border-color:var(--muted)}
.gl-model[aria-expanded=true] {border-color:var(--text)}
.gl-model[aria-expanded=true] .gl-card-h span {transform:rotate(180deg)}
.gl-card-h {display:flex;align-items:flex-start;justify-content:space-between;gap:8px;width:100%}
.gl-card-h b {font-size:15px;font-weight:600;overflow-wrap:anywhere}
.gl-card-sub,.gl-card-price {font-size:var(--gl-fs-small);color:var(--muted)}
.gl-card-sub {margin:5px 0 12px}
.gl-card-price {margin-top:auto}
.gl-card-price strong {color:var(--text);font-size:var(--gl-fs-num);line-height:28px;font-weight:600;font-variant-numeric:tabular-nums}
.gl-model-offers {grid-column:1/-1;background:var(--surface);border:1px solid var(--border);border-radius:var(--gl-r-card);overflow:clip}
@container offers (width > 640px) {.gl-grid {grid-template-columns:repeat(3,minmax(0,1fr))}}
@container offers (width > 920px) {.gl-grid {grid-template-columns:repeat(4,minmax(0,1fr))}}
@container offers (width > 1320px) {.gl-grid {grid-template-columns:repeat(5,minmax(0,1fr))}}
.gl-btn,.gl-search,.gl-select,.gl-mhead .gl-btn,.gl-mact .gl-btn,td:last-child button {min-height:var(--gl-h-ctl)}
.gl-chip,.gl-toggle {min-height:var(--gl-h-chip)}
.gl-opt {min-height:44px;align-items:center;padding:8px 10px}
.gl-opt[aria-checked=false] small {display:none}
.gl-sheet-body {gap:13px}
.gl-sheet-foot {background:var(--surface)}
.gl-summary strong {font-size:18px}
.gl-machines {gap:0;border:1px solid var(--border);background:var(--surface);border-radius:var(--gl-r-card)}
.gl-machines article {position:relative;padding:14px}
.gl-machines article+article {border-top:1px solid var(--border)}
.rental {display:grid;align-items:center;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 8px;font-variant-numeric:tabular-nums}
.rental span {color:var(--muted);font-size:13px}
.rental strong {display:block;margin-top:5px;font-size:14px}
.identity {grid-column:1/-1}
.identity i {display:inline-block;width:8px;height:8px;background:var(--green);border-radius:50%;margin-right:7px}
.identity h2 {margin:0 0 4px;font-size:16px}
.trend svg {display:block;width:100%;height:25px}
.trend b {color:var(--text)}
.quick {float:left;display:flex;gap:6px;width:calc(100% - 78px);margin-top:12px}
.quick button {flex:1 1 auto;padding:0 6px;font-size:13px}
.gl-machines summary {cursor:pointer;margin:12px 0 0 auto;width:70px;line-height:var(--gl-h-ctl);font-size:13px;font-weight:600}
.gl-machines details[open] summary {text-decoration:underline;text-underline-offset:4px}
.gl-mact .gl-btn:first-child {grid-column:auto;margin:0}
.gl-mact .gl-btn:last-child {margin-inline-start:auto}
.lab-summary {margin:12px 0}
.lab-row progress {background:var(--surface-2);border:none;border-radius:9px;overflow:clip}
.lab-row progress::-webkit-progress-bar {background:var(--surface-2)}
.lab-row progress::-webkit-progress-value {background:var(--accent)}
@container lab (min-width:930px) {
  .rental {grid-template-columns:1.55fr 1.15fr .8fr .8fr;gap:20px;padding-right:320px}
  .identity,.quick {grid-column:auto}
  .quick {width:auto;margin:0;position:absolute;right:104px;top:14px}
  .quick button {padding:0 14px}
  .gl-machines summary {position:absolute;right:14px;top:14px;margin:0}
}
@media(min-width:971px) and (pointer:fine) {
   .gl-app {--gl-h-ctl:40px;--gl-h-chip:36px}
  .gl-stats {margin-bottom:10px}
  .gl-filters {margin-bottom:6px}
  .gl-chips {margin:0}
  .gl-stat+.gl-stat:not(:last-child) {border-inline-start:1px solid var(--border)}
  .gl-count {margin-right:10px}
  td,tbody th {padding-block:6px}
  .gl-seg button {min-height:30px}
}
@media(max-width:900px) {
  .gl-stats {grid-template-columns:1fr 1fr}
  button.gl-stat {padding:0 3px}
  .gl-stat:last-child {padding:6px 0;border-top:1px solid var(--border)}
  .gl-stat:first-child {border-bottom:1px solid var(--border)}
  .gl-model {padding:11px}
  .gl-card-price strong {font-size:17px}
  .gl-mhead {gap:6px}
  .gl-mhead p {flex:1 0 100%}
  .gl-mhead .gl-btn:first-of-type {margin-inline-start:0}
  .gl-acct {grid-template-columns:minmax(0,1fr)}
  .gl-tab {font-size:13px}
  .gl-tabs {gap:4px}
  .gl-seg button {padding-inline:8px}
}

.detail-body {clear:both}
.gl-model:focus-visible {outline:2px solid var(--accent);outline-offset:-3px}

/* Real-app additions */
.gl-tool { position: fixed; inset: 0; margin: auto; height: fit-content; z-index: 31; }
.gl-tool-scrim { position: fixed; inset: 0; background: rgb(0 0 0 / .62); z-index: 30; }
.gl-banner { display:flex; gap:10px; align-items:center; flex-wrap:wrap; padding:10px 14px; margin-bottom:12px; border:1px solid var(--border); border-radius:14px; background:var(--surface); font-size:13.5px }
.gl-banner svg { width:18px; height:18px; flex:none; color:var(--warning) }
.gl-banner span { flex:1 1 220px }
.gl-empty-card { padding:28px 18px; text-align:center; color:var(--muted); font-size:14px; display:grid; gap:12px; justify-items:center }
.gl-empty-card h3 { margin:0; color:var(--text); font-size:16px }
.gl-key { margin-top:10px; display:grid; gap:8px }
.gl-key textarea { width:100%; min-height:84px; padding:10px; border-radius:10px; border:1px solid var(--border); background:var(--bg); color:var(--text); font:13px/1.4 var(--mono); resize:vertical }
.gl-key textarea:focus { outline:0; border-color:var(--gl-focus) }
.gl-keyrow { font:12.5px var(--mono); color:var(--muted); overflow-wrap:anywhere; padding:8px 0; border-top:1px solid var(--border-light) }
.gl-status.is-bad i { background: var(--danger) }
.gl-status.is-wait i { background: var(--warning) }
.gl-spin { width:14px; height:14px; border-radius:50%; border:2px solid var(--border); border-top-color:var(--accent); animation: gl-spin .9s linear infinite; display:inline-block }
.gl-logs { max-height: 50vh; overflow:auto }
@media (prefers-reduced-motion: reduce) { .gl-spin { animation:none } }

/* Header concept A: one-line bar */
.gl-head.is-bar { flex-wrap: nowrap; gap: 12px; margin-bottom: 14px }
.gl-brand { display:flex; align-items:center; gap:10px; min-height:44px; flex:none }
.gl-brand img { width:36px; height:36px; border-radius:10px; display:block }
.gl-brand span { font-size:13px; font-weight:600; color:var(--muted); letter-spacing:.01em }
.gl-vr { width:1px; height:22px; background:var(--border); flex:none }
.gl-tabs.is-inline { border:0; margin:0; gap:4px; flex:1; min-width:0 }
.gl-tabs.is-inline .gl-tab { padding:0 12px; border-radius:10px; min-height:40px }
.gl-tabs.is-inline .gl-tab[aria-selected="true"] { background:var(--gl-sel); box-shadow:inset 0 0 0 1px var(--gl-edge) }
.gl-tabs.is-inline .gl-tab[aria-selected="true"]::after { display:none }
.gl-actions .gl-live { font-size:12.5px; color:var(--muted); white-space:nowrap; margin-right:4px }
.gl-chips > .gl-vr { margin:0 6px }
.result-head { margin-top:14px }
.gl-count b { color:var(--text); font-variant-numeric:tabular-nums }
@media (max-width:900px) {
  .gl-head.is-bar { flex-wrap:wrap; row-gap:6px }
  .gl-head.is-bar .gl-vr { display:none }
  .gl-tabs.is-inline { order:3; flex-basis:100%; justify-content:space-between }
  .gl-actions { margin-left:auto }
  .gl-actions .gl-live span { display:none }
  .gl-chips > .gl-vr { display:none }
}

/* Header concept A: one-line bar */
.gl-head.is-bar { flex-wrap: nowrap; gap: 12px; margin-bottom: 14px }
.gl-brand { display:flex; align-items:center; gap:10px; min-height:44px; flex:none }
.gl-brand img { width:36px; height:36px; border-radius:10px; display:block }
.gl-brand span { font-size:13px; font-weight:600; color:var(--muted); letter-spacing:.01em }
.gl-vr { width:1px; height:22px; background:var(--border); flex:none }
.gl-tabs.is-inline { border:0; margin:0; gap:4px; flex:1; min-width:0 }
.gl-tabs.is-inline .gl-tab { padding:0 12px; border-radius:10px; min-height:40px }
.gl-tabs.is-inline .gl-tab[aria-selected="true"] { background:var(--gl-sel); box-shadow:inset 0 0 0 1px var(--gl-edge) }
.gl-tabs.is-inline .gl-tab[aria-selected="true"]::after { display:none }
.gl-actions .gl-live { font-size:12.5px; color:var(--muted); white-space:nowrap; margin-right:4px }
.gl-chips > .gl-vr { margin:0 6px }
.result-head { margin-top:14px }
.gl-count b { color:var(--text); font-variant-numeric:tabular-nums }
@media (max-width:900px) {
  .gl-head.is-bar { flex-wrap:wrap; row-gap:6px }
  .gl-head.is-bar .gl-vr { display:none }
  .gl-tabs.is-inline { order:3; flex-basis:100%; justify-content:space-between }
  .gl-actions { margin-left:auto }
  .gl-actions .gl-live span { display:none }
  .gl-chips > .gl-vr { display:none }
}


/* Filter chip groups */
.gl-chiprows { gap: 6px 18px }
.gl-chipgroup { display:flex; gap:6px; flex-wrap:wrap; align-items:center }
.gl-chipgroup > span { font-size:12.5px; color:var(--muted); margin-right:2px }
.gl-chips .gl-toggle:first-child { margin-inline-start:0 }

/* Top bar: brand glow (no divider; a faint violet light fades into the page) */
.gl-app::before { content:""; position:absolute; left:-10%; right:-10%; top:-140px; height:300px; z-index:0; pointer-events:none;
  background:
    radial-gradient(55% 70% at 18% 35%, color-mix(in srgb, var(--accent) 26%, transparent), transparent 70%),
    radial-gradient(40% 60% at 88% 25%, color-mix(in srgb, var(--accent) 13%, transparent), transparent 70%); }
.gl-root { position:relative; z-index:1 }
.gl-head.is-bar { padding-block: 4px 6px }
@media (max-width:900px) { .gl-chiprows { gap:6px 12px } }


/* Filter pills: shorter, wider capsules; selected = soft fill + quiet inner ring
   (a bright 1px outline on a round shape looks jagged when the screen is scaled) */
.gl-chips { margin-top: 12px }
.gl-chips + .gl-chips { margin-top: 10px }
.gl-chip { min-height: 30px; padding: 0 13px; min-width: 46px; display: inline-flex; align-items: center; justify-content: center;
  border: 0; box-shadow: inset 0 0 0 1px var(--border); line-height: 1; font-size: 13px }
.gl-chip[aria-pressed="true"] { background: color-mix(in srgb, var(--text) 13%, var(--surface)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--text) 22%, transparent); font-weight: 650 }
.gl-chip:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px }
.gl-chips .gl-toggle { min-height: 32px }
@media (pointer: coarse) { .gl-chip { min-height: 38px; min-width: 48px } }
.gl-head.is-bar { margin-bottom: 16px }


/* Welcome setup */
.gl-welcome { position:relative; z-index:1; height:100%; overflow-y:auto; padding:28px 18px 0 }
.gl-welcome-in { max-width:620px; margin:0 auto; min-height:100%; display:flex; flex-direction:column }
.gl-welcome-hello { text-align:center; margin-bottom:20px }
.gl-welcome-hello img { border-radius:14px; display:block; margin:0 auto }
.gl-welcome-hello h1 { margin:14px 0 6px; font-size:24px; letter-spacing:-.01em }
.gl-welcome-hello p { margin:0; color:var(--muted); font-size:14px }
.gl-steps { display:grid; gap:8px }
.gl-step { display:grid; grid-template-columns:28px 1fr auto; gap:12px; align-items:center; padding:12px 14px; border-radius:14px; background:var(--surface); box-shadow:inset 0 0 0 1px var(--border) }
.gl-step-num { width:28px; height:28px; border-radius:50%; display:grid; place-items:center; font-size:12.5px; font-weight:700; background:var(--surface-2); color:var(--muted) }
.gl-step.is-done .gl-step-num { background:color-mix(in srgb, var(--green) 22%, transparent); color:var(--green-text, var(--green)) }
.gl-step.is-done { opacity:.8 }
.gl-step-text h3 { margin:0; font-size:14px }
.gl-step-text p { margin:2px 0 0; color:var(--muted); font-size:12.5px }
.gl-step.is-skipped h3 { color:var(--muted) }
.gl-step-acts { display:flex; gap:8px; align-items:center; flex-wrap:wrap; justify-content:flex-end }
.gl-step-ok { display:inline-flex; align-items:center; gap:6px; color:var(--green-text, var(--green)); font-weight:650; font-size:13px }
.gl-step-tag { font-size:12px; color:var(--muted); font-weight:600 }
.gl-link { font-size:12.5px; color:var(--muted) }
.gl-step-paste { padding:12px 14px; border-radius:14px; background:var(--surface); box-shadow:inset 0 0 0 1px var(--border); display:grid; gap:8px }
.gl-step-paste textarea { width:100%; min-height:72px; padding:10px; border-radius:10px; border:1px solid var(--border); background:var(--bg); color:var(--text); font:13px/1.4 var(--mono); resize:vertical }
.gl-welcome-foot { position:sticky; bottom:0; margin-top:auto; display:flex; align-items:center; gap:10px; padding:16px 0 18px;
  background:linear-gradient(transparent, var(--bg) 30%) }
.gl-welcome-foot small { flex:1; text-align:center; color:var(--muted); font-size:12.5px }
.gl-steps + .gl-welcome-foot { margin-top:18px }
.gl-finish { display:inline-flex; align-items:center; min-height:38px; padding:0 13px; border-radius:12px; border:0; cursor:pointer; font-weight:600; font-size:13px; white-space:nowrap;
  background:color-mix(in srgb, var(--accent) 16%, var(--surface)); box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--accent) 40%, transparent) }
.gl-finish:focus-visible { outline:2px solid var(--accent); outline-offset:2px }
.gl-setup-row { align-items:center }
.gl-setup-row small { display:block; color:var(--muted); font-size:12px; margin-top:2px }
.gl-setup-row .gl-step-ok, .gl-setup-row .gl-step-tag { white-space:nowrap }
@media (max-width:640px) {
  .gl-step { grid-template-columns:28px 1fr }
  .gl-step-acts { grid-column:2; justify-content:flex-start }
  .gl-welcome-foot small { display:none }
  .gl-welcome-foot .is-strong { margin-left:auto }
}


/* ===== Simplified layout (mockup v4) ===== */
.gl-root.gx { display:block; overflow-y:auto; padding:0; max-width:none; scrollbar-width:none }
.gl-root.gx::-webkit-scrollbar { display:none }
.gx { --gx-panel: color-mix(in srgb, var(--surface) 65%, var(--bg)); --gx-line: color-mix(in srgb, var(--border) 60%, transparent);
  --gx-faint: color-mix(in srgb, var(--muted) 70%, var(--bg)); --gx-sel: color-mix(in srgb, var(--text) 10%, var(--surface)); font-size:14px }
.gx-col { max-width:1040px; margin:0 auto; padding:14px 20px 32px }
.gx-hdr { display:flex; align-items:center; gap:10px; min-height:48px; margin-bottom:18px; position:relative; z-index:3 }
.gx-brand { display:flex; align-items:center; gap:8px; margin-right:6px } .gx-brand img { border-radius:8px; display:block } .gx-brand span { font-weight:650 }
.gx-seg { display:flex; gap:2px; padding:3px; border-radius:11px; background:var(--gx-panel); box-shadow:inset 0 0 0 1px var(--border) }
.gx-seg button { min-height:32px; padding:0 12px; border:0; border-radius:8px; background:none; color:var(--muted); font-size:13px; font-weight:550; cursor:pointer }
.gx-seg button[aria-selected="true"] { background:var(--gx-sel); color:var(--text); box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--text) 12%, transparent) }
.gx-seg button:focus-visible, .gx-btn:focus-visible, .gx-chip:focus-visible, .gx-row:focus-visible, .gx-mrow:focus-visible, .gx-fold:focus-visible, .gx-switch:focus-visible { outline:2px solid var(--accent); outline-offset:2px }
.gx-sp { flex:1 }
.gx-live { display:inline-flex; align-items:center; gap:6px; font-size:12px; color:var(--muted); white-space:nowrap }
.gx-live i { width:7px; height:7px; border-radius:50%; background:var(--muted) }
.gx-live.is-live i { background:var(--green); box-shadow:0 0 0 3px color-mix(in srgb, var(--green) 22%, transparent) }
.gx-bal { display:inline-flex; align-items:center; gap:6px; height:34px; padding:0 12px; border:0; border-radius:10px; background:var(--gx-panel); box-shadow:inset 0 0 0 1px var(--border); color:var(--muted); font-size:12.5px; cursor:pointer; white-space:nowrap }
.gx-bal b { color:var(--text); font-size:13.5px; font-variant-numeric:tabular-nums }
.gx-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; height:34px; padding:0 13px; border:0; border-radius:10px; background:var(--gx-panel);
  box-shadow:inset 0 0 0 1px var(--border); color:var(--text); font-weight:600; font-size:13px; cursor:pointer; white-space:nowrap; text-decoration:none }
.gx-btn:hover { background:color-mix(in srgb, var(--text) 6%, var(--gx-panel)) } .gx-btn:disabled { opacity:.45; cursor:default }
.gx-primary { background:var(--strong-fill, var(--text)); color:var(--strong-fg, var(--bg)); box-shadow:none } .gx-primary:hover { background:var(--strong-fill, var(--text)); opacity:.9 }
.gx-ghost { background:none; box-shadow:none; color:var(--muted) } .gx-ghost:hover { color:var(--text) }
.gx-sm { height:28px; padding:0 10px; font-size:12.5px; border-radius:8px } .gx-icon { width:34px; padding:0 } .gx-sm.gx-icon { width:28px }
.gx-danger { color:var(--danger-text, var(--danger)) }
.gx-muted { color:var(--muted) } .gx-small { font-size:12.5px; margin:0 } .gx-err { color:var(--danger-text, var(--danger)) }
.gx-row { display:flex; gap:8px; align-items:center; flex-wrap:wrap }
.gx-panel { border-radius:14px; background:var(--gx-panel); box-shadow:inset 0 0 0 1px var(--border) }
.gx-show-sm { display:none }
/* Market */
.gx-tool { display:flex; gap:8px; align-items:center; position:relative; margin-bottom:10px }
.gx-search { flex:1; display:flex; align-items:center; gap:8px; height:36px; padding:0 12px; border-radius:10px; background:var(--gx-panel); box-shadow:inset 0 0 0 1px var(--border); color:var(--muted) }
.gx-search:focus-within { box-shadow:inset 0 0 0 1px var(--focus-edge, var(--muted)) }
.gx-search input { flex:1; min-width:0; border:0; outline:0; background:none; color:var(--text); font-size:16px }
.gx-search kbd { font:11px var(--mono); padding:1px 5px; border-radius:5px; box-shadow:inset 0 0 0 1px var(--border) }
.gx-count { min-width:17px; height:17px; padding:0 5px; border-radius:9px; background:var(--accent-fill); color:var(--accent-fg, #fff); font-size:10.5px; font-weight:700; display:inline-grid; place-items:center }
.gx-sort select { height:34px; padding:0 30px 0 12px; border:0; border-radius:10px; background:var(--gx-panel); box-shadow:inset 0 0 0 1px var(--border); color:var(--text); font-size:13px; font-weight:600; appearance:none; cursor:pointer;
  background-image:linear-gradient(45deg,transparent 50%,var(--muted) 50%),linear-gradient(135deg,var(--muted) 50%,transparent 50%); background-position:calc(100% - 15px) 15px,calc(100% - 10px) 15px; background-size:5px 5px; background-repeat:no-repeat }
.gx-pop { position:absolute; top:42px; right:0; z-index:6; width:min(360px,100%); padding:14px; border-radius:14px; background:var(--surface); box-shadow:inset 0 0 0 1px var(--border),0 18px 50px rgb(0 0 0 / .4); display:grid; gap:12px }
.gx-pop h4 { margin:0 0 6px; font-size:11px; letter-spacing:.06em; text-transform:uppercase; color:var(--muted); font-weight:600 }
.gx-chips { display:flex; gap:5px; flex-wrap:wrap }
.gx-chip { height:28px; padding:0 10px; border:0; border-radius:8px; background:none; box-shadow:inset 0 0 0 1px var(--border); color:var(--text); font-size:12.5px; cursor:pointer }
.gx-chip[aria-pressed="true"] { background:var(--strong-fill, var(--text)); color:var(--strong-fg, var(--bg)); box-shadow:none; font-weight:600 }
.gx-switches { display:grid; gap:4px }
.gx-switch { display:flex; justify-content:space-between; align-items:center; gap:10px; min-height:32px; border:0; background:none; padding:0; color:var(--text); font-size:13px; cursor:pointer; text-align:left }
.gx-switch i { flex:none; width:32px; height:19px; border-radius:10px; background:var(--surface-2); box-shadow:inset 0 0 0 1px var(--border); position:relative }
.gx-switch i::after { content:""; position:absolute; top:3px; left:3px; width:13px; height:13px; border-radius:50%; background:var(--muted); transition:left .15s }
.gx-switch.is-on i { background:var(--accent-fill); box-shadow:none } .gx-switch.is-on i::after { left:16px; background:#fff }
.gx-popfoot { display:flex; justify-content:space-between; padding-top:10px; border-top:1px solid var(--gx-line) }
.gx-meta { display:flex; justify-content:space-between; font-size:12px; color:var(--muted); margin:0 2px 8px }
.gx-table { border-radius:14px; background:var(--gx-panel); box-shadow:inset 0 0 0 1px var(--border); overflow:hidden }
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
.gx-row:hover .gx-go .gx-btn:not(:disabled) { background:var(--strong-fill, var(--text)); color:var(--strong-fg, var(--bg)); box-shadow:none }
.gx-tag { font-size:10.5px; font-weight:700; padding:1px 6px; border-radius:5px; box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--warning) 50%, var(--border)); color:var(--warning-text, var(--warning)); margin-left:6px; vertical-align:2px }
.gx-emptyrow { padding:30px 16px; text-align:center; color:var(--muted); display:flex; gap:10px; justify-content:center; align-items:center }
.gx-side { position:fixed; top:0; right:0; bottom:0; z-index:15; width:min(380px,100%); background:var(--surface); box-shadow:-1px 0 0 var(--border),-24px 0 50px rgb(0 0 0 / .3);
  padding:18px; display:flex; flex-direction:column; gap:14px; overflow-y:auto; animation:gx-in .18s ease-out }
@keyframes gx-in { from { transform:translateX(24px); opacity:0 } }
.gx-sidetop { display:flex; justify-content:space-between; align-items:flex-start; gap:10px } .gx-sidetop h3 { margin:0; font-size:18px } .gx-sidetop p { margin:2px 0 0; color:var(--muted); font-size:13px }
.gx-bigp { font-size:28px; font-weight:700; font-variant-numeric:tabular-nums } .gx-bigp small { font-size:13px; color:var(--muted); font-weight:500 }
.gx-specs { display:grid; grid-template-columns:1fr 1fr; gap:1px; background:var(--gx-line); border-radius:12px; overflow:hidden; box-shadow:inset 0 0 0 1px var(--border) }
.gx-specs div { background:var(--surface); padding:10px 12px }
.gx-specs small, .gx-facts small, .gx-stats small, .gx-pick small { display:block; color:var(--muted); font-size:11px; text-transform:uppercase; letter-spacing:.05em }
.gx-specs b, .gx-facts b { font-weight:600; font-size:13.5px; font-variant-numeric:tabular-nums }
.gx-sidecta { margin-top:auto; display:grid; gap:8px } .gx-sidecta .gx-btn { height:40px }
/* My machines */
.gx-stats { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); border-radius:14px; background:var(--gx-panel); box-shadow:inset 0 0 0 1px var(--border); margin-bottom:12px }
.gx-stats div { padding:12px 16px } .gx-stats div + div { border-left:1px solid var(--gx-line) } .gx-stats b { font-size:20px; font-variant-numeric:tabular-nums }
.gx-mwrap + .gx-mwrap { border-top:1px solid var(--gx-line) }
.gx-mrow { display:grid; grid-template-columns:minmax(0,1.8fr) minmax(0,1.2fr) 84px 100px auto; gap:14px; align-items:center; padding:10px 14px; min-height:60px; cursor:pointer }
.gx-mrow:hover, .gx-mwrap.is-open .gx-mrow { background:color-mix(in srgb, var(--text) 3%, transparent) }
.gx-mrow small { display:block; color:var(--muted); font-size:12px }
.gx-name b { display:flex; align-items:center; gap:7px; font-weight:600 }
.gx-dot { width:7px; height:7px; border-radius:50%; background:var(--green); flex:none } .gx-dot.is-starting { background:var(--accent) } .gx-dot.is-bad { background:var(--danger) } .gx-dot.is-wait { background:var(--warning) }
.gx-v { font-weight:600; font-variant-numeric:tabular-nums }
.gx-spark { color:var(--accent) } .gx-spark svg { display:block; width:100%; height:22px }
.gx-acts { display:flex; gap:6px; justify-content:flex-end; align-items:center }
.gx-chev { display:inline-grid; place-items:center; width:26px; height:26px; color:var(--muted); transition:transform .18s }
.gx-mwrap.is-open .gx-chev { transform:rotate(180deg) }
.gx-mdet { padding:4px 14px 16px; display:grid; gap:14px }
.gx-facts { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:1px; background:var(--gx-line); border-radius:12px; overflow:hidden; box-shadow:inset 0 0 0 1px var(--border) }
.gx-facts div { background:var(--gx-panel); padding:10px 12px; min-width:0 } .gx-facts b { display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.gx-gpus { display:grid; gap:8px }
.gx-gpu { display:grid; grid-template-columns:110px minmax(0,1fr) 48px 160px; gap:12px; align-items:center; font-size:12.5px } .gx-gpu b { text-align:right; font-variant-numeric:tabular-nums }
.gx-gpu .gx-spark svg { height:26px }
.gx-memw { display:grid; gap:4px; color:var(--muted); font-size:11.5px }
.gx-membar { height:6px; border-radius:3px; background:var(--surface-2); overflow:hidden } .gx-membar i { display:block; height:100%; border-radius:3px; background:var(--accent) }
.gx-membar.is-warn i { background:var(--warning) }
.gx-ssh { display:flex; align-items:center; gap:8px; padding:6px 6px 6px 12px; border-radius:10px; background:var(--bg); box-shadow:inset 0 0 0 1px var(--border); font:12px var(--mono); color:var(--muted) }
.gx-ssh span { flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.gx-mact { display:flex; gap:8px; align-items:center }
.gx-notice { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 14px; margin-bottom:12px; border-radius:12px; font-size:13px;
  background:color-mix(in srgb, var(--accent) 10%, var(--gx-panel)); box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--accent) 30%, transparent) }
.gx-empty { padding:40px 20px; text-align:center } .gx-empty h3 { margin:0 0 6px; font-size:18px } .gx-empty > p { color:var(--muted); margin:0 auto 18px; max-width:420px }
.gx-picks { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; margin-top:22px; text-align:left }
.gx-pick { padding:14px; border:0; border-radius:12px; background:var(--surface); box-shadow:inset 0 0 0 1px var(--border); color:var(--text); cursor:pointer; text-align:left }
.gx-pick:hover { box-shadow:inset 0 0 0 1px var(--muted) } .gx-pick b { display:block; font-size:15px; margin:4px 0 2px } .gx-pick span { color:var(--muted); font-size:13px }
/* Account */
.gx-acct { display:grid; grid-template-columns:1.1fr 1fr; gap:12px; align-items:start }
.gx-stack { display:grid; gap:10px }
.gx-box { padding:16px } .gx-box h3 { margin:0 0 2px; font-size:14px } .gx-box > p { margin:0; color:var(--muted); font-size:12.5px }
.gx-big { font-size:34px; font-weight:700; letter-spacing:-.02em; margin:8px 0 4px; font-variant-numeric:tabular-nums }
.gx-kv { display:flex; justify-content:space-between; align-items:center; gap:10px; padding:9px 0; border-top:1px solid var(--gx-line); font-size:13px }
.gx-kv > span:first-child { color:var(--muted) }
.gx-ok { display:inline-flex; align-items:center; gap:5px; color:var(--green-text, var(--green)); font-weight:600 }
.gx-fold { display:flex; justify-content:space-between; align-items:center; gap:10px; width:100%; padding:13px 16px; border:0; border-radius:14px; background:var(--gx-panel);
  box-shadow:inset 0 0 0 1px var(--border); color:var(--text); font-weight:600; font-size:13.5px; cursor:pointer; text-align:left }
.gx-fold:hover { box-shadow:inset 0 0 0 1px var(--muted) } .gx-fold span { display:inline-flex; align-items:center; gap:6px; color:var(--muted); font-weight:400; font-size:12.5px }
.gx-scrim { position:fixed; inset:0; z-index:30; background:rgb(0 0 0 / .55); display:grid; place-items:center; padding:20px; animation:gx-fade .14s ease-out }
@keyframes gx-fade { from { opacity:0 } }
.gx-modal { width:min(520px,100%); max-height:calc(100% - 40px); overflow:auto; border-radius:16px; background:var(--surface); box-shadow:inset 0 0 0 1px var(--border),0 30px 80px rgb(0 0 0 / .5); padding:18px; display:grid; gap:14px }
.gx-modal > * { min-width:0 }
.gx-keyrow > div { flex:1 }
.gx-kv > span:last-child { text-align:right }
.gx-modaltop { display:flex; justify-content:space-between; align-items:flex-start; gap:10px } .gx-modaltop h3 { margin:0; font-size:17px } .gx-modaltop p { margin:2px 0 0; color:var(--muted); font-size:13px }
.gx-modaltop .gx-icon { font-size:18px }
.gx-modalfoot { display:flex; justify-content:flex-end; gap:8px; padding-top:12px; border-top:1px solid var(--gx-line) }
.gx-lim { display:grid; gap:6px } .gx-limrow { display:flex; justify-content:space-between; align-items:center; font-size:13px } .gx-lim small { color:var(--muted); font-size:12px }
.gx-money { display:inline-flex; align-items:center; gap:4px; height:32px; padding:0 10px; border-radius:8px; background:var(--bg); box-shadow:inset 0 0 0 1px var(--border); color:var(--muted) }
.gx-money input { width:64px; border:0; outline:0; background:none; text-align:right; font-size:16px; color:var(--text); font-variant-numeric:tabular-nums }
.gx-keyrow { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 12px; border-radius:10px; box-shadow:inset 0 0 0 1px var(--border) }
.gx-keyrow > div { min-width:0 } .gx-keyrow b { font-size:13px } .gx-keyrow small { display:block; font:11.5px var(--mono); color:var(--muted); overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.gx-keyright, .gx-confirm { display:inline-flex; align-items:center; gap:8px; flex:none; font-size:12.5px }
.gx-hist { width:100%; border-collapse:collapse; font-size:13px }
.gx-hist th { text-align:left; font-size:11px; letter-spacing:.05em; text-transform:uppercase; color:var(--muted); font-weight:600; padding:6px 8px }
.gx-hist td { padding:9px 8px; border-top:1px solid var(--gx-line); font-variant-numeric:tabular-nums } .gx-hist td:last-child, .gx-hist th:last-child { text-align:right }
@media (max-width:820px) {
  .gx-col { padding:10px 12px 28px }
  .gx-hdr { flex-wrap:wrap; row-gap:8px } .gx-seg { order:5; flex-basis:100% } .gx-seg button { flex:1 }
  .gx-hide-sm { display:none !important } .gx-show-sm { display:inline-flex }
  .gx-tr { grid-template-columns:minmax(0,1fr) 78px 60px } .gx-gpu-name small.gx-show-sm { display:block; flex-basis:100% }
  .gx-mrow { grid-template-columns:minmax(0,1fr) auto } .gx-facts { grid-template-columns:1fr 1fr }
  .gx-gpu { grid-template-columns:80px minmax(0,1fr) 40px } .gx-gpu .gx-memw { grid-column:1/-1 }
  .gx-picks, .gx-acct { grid-template-columns:1fr } .gx-stats b { font-size:17px } .gx-stats div { padding:10px 12px }
}
@media (prefers-reduced-motion: reduce) { .gx-side, .gx-scrim { animation:none } .gx-chev, .gx-switch i::after { transition:none } }

`
