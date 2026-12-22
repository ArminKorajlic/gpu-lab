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

.gl-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 40px; padding: 0 15px;
  border-radius: 12px; border: 1px solid var(--gl-edge); background: var(--gl-btn-fill); font-weight: 600; font-size: 14px; cursor: pointer;
  text-decoration: none; white-space: nowrap; }
.gl-btn:hover { background: color-mix(in srgb, var(--gl-btn-fill) 88%, var(--text)); }
.gl-btn:focus-visible, .gl-chip:focus-visible, .gl-tab:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.gl-btn.is-strong { background: var(--gl-strong); color: var(--gl-strong-fg); border-color: transparent; }
.gl-btn.is-strong:hover { opacity: .9; }
.gl-btn.is-ghost { background: transparent; }
.gl-btn.is-ghost:hover { background: var(--hover-wash); }
.gl-btn.is-danger { background: var(--danger-fill); color: var(--accent-fg); border-color: transparent; }
.gl-btn.is-icon { width: 40px; padding: 0; }
.gl-btn.is-sm { min-height: 34px; padding: 0 12px; font-size: 13px; border-radius: 10px; }
.gl-btn svg { width: 16px; height: 16px; flex: none; }

/* Tabs */
.gl-tab { position: relative; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 14px;
  border: 0; background: none; color: var(--muted); font-size: 14.5px; font-weight: 500; cursor: pointer; border-radius: 10px 10px 0 0; }
.gl-tab:hover { color: var(--text); background: var(--hover-wash); }
.gl-tab[aria-selected="true"] { color: var(--text); font-weight: 650; }
.gl-tab[aria-selected="true"]::after { content: ""; position: absolute; left: 10px; right: 10px; bottom: -1px; height: 2px; border-radius: 2px; background: var(--text); }

/* Market */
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
/* With no scrollbar, a soft fade at the bottom says there is more to scroll. */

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

/* My machines */
@keyframes gl-spin { to { transform: rotate(360deg); } }
.gl-ssh { margin-top: 12px; display: flex; align-items: center; gap: 8px; background: var(--bg); border: 1px solid var(--border-light); border-radius: 10px; padding: 8px 10px; font-family: var(--mono); font-size: 12.5px; color: var(--muted); overflow-x: auto; white-space: nowrap; }

/* Account */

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
.gl-note { display: flex; gap: 9px; align-items: flex-start; font-size: 12.5px; padding: 10px 12px; border-radius: 12px; background: var(--surface-2); }
.gl-note svg { width: 16px; height: 16px; flex: none; margin-top: 1px; }
.gl-note.is-ok svg { color: var(--green); }
.gl-note.is-warn svg { color: var(--warning); }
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
  background: var(--gl-strong); color: var(--gl-strong-fg); padding: 11px 16px; border-radius: 12px; font-size: 13.5px; font-weight: 600; max-width: calc(100% - 32px);; pointer-events:none }
.gl-toast.is-on { opacity: 1; transform: translate(-50%, 0); }

.gl-sheet-foot { flex-wrap:wrap }
.gl-sheet-body { min-height:0; grid-auto-rows:max-content }

@media (pointer:coarse) { .gl-btn,.gl-btn.is-sm,.gl-chip { min-width:44px; min-height:44px } }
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
@media (max-width:900px) {
  .gl-root { padding:10px 12px }
  .gl-tab { padding-inline:7px; font-size:.85rem; gap:4px }
  .gl-search { min-width:0 }
  .gl-select { width:100% }
  .gl-chip { padding:0 8px; min-width:44px }
  .gl-toggle { margin:0 }
  .gl-sheet-foot { padding:10px }
  .gl-sheet-foot .gl-btn { padding-inline:6px }
  .gl-btn,.gl-btn.is-sm { min-height:44px; min-width:44px }
}
@media (prefers-reduced-motion: reduce) {
  .gl-sheet, .gl-scrim, .gl-toast, .gl-toggle input::after { transition: opacity .01s; }
}
@container lab (max-width: 640px) {
  .gl-mact {display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
  .gl-mact .gl-btn {font-size:.86rem;white-space:normal;padding:5px}
  .gl-mact .gl-btn:first-child {grid-column:1/-1;margin:0}
  .gl-mact .gl-spacer {display:none}
  .gl-mtop h2 {font-size:1.1rem}
  .gl-mtop {gap:6px}
}
/* GPU Lab · tema */
 .gl-app {--gl-r-card:16px;--gl-r-ctl:12px;--gl-h-ctl:44px;--gl-h-chip:44px;--gl-fs-small:13px;--gl-fs-num:20px}
.gl-root {font-size:14px}
.gl-tab {padding-inline:3px}
.gl-tab[aria-selected="true"]::after {left:0;right:0}
.result-head {display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;gap:6px}
@container offers (width > 640px) {.gl-grid {grid-template-columns:repeat(3,minmax(0,1fr))}}
@container offers (width > 920px) {.gl-grid {grid-template-columns:repeat(4,minmax(0,1fr))}}
@container offers (width > 1320px) {.gl-grid {grid-template-columns:repeat(5,minmax(0,1fr))}}
.gl-btn,.gl-search,.gl-select,td:last-child button {min-height:var(--gl-h-ctl)}
.gl-chip,.gl-toggle {min-height:var(--gl-h-chip)}
.gl-sheet-body {gap:13px}
.gl-sheet-foot {background:var(--surface)}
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
@container lab (min-width:930px) {
  .rental {grid-template-columns:1.55fr 1.15fr .8fr .8fr;gap:20px;padding-right:320px}
  .identity,.quick {grid-column:auto}
  .quick {width:auto;margin:0;position:absolute;right:104px;top:14px}
  .quick button {padding:0 14px}
  .gl-machines summary {position:absolute;right:14px;top:14px;margin:0}
}
@media(min-width:971px) and (pointer:fine) {
   .gl-app {--gl-h-ctl:40px;--gl-h-chip:36px}
  .gl-chips {margin:0}
  td,tbody th {padding-block:6px}
}
@media(max-width:900px) {
  .gl-tab {font-size:13px}
}

.detail-body {clear:both}

/* Real-app additions */
.gl-spin { width:14px; height:14px; border-radius:50%; border:2px solid var(--border); border-top-color:var(--accent); animation: gl-spin .9s linear infinite; display:inline-block }
@media (prefers-reduced-motion: reduce) { .gl-spin { animation:none } }

/* Header concept A: one-line bar */
.result-head { margin-top:14px }

/* Header concept A: one-line bar */
.result-head { margin-top:14px }

/* Filter chip groups */
.gl-chips .gl-toggle:first-child { margin-inline-start:0 }

/* Top bar: brand glow (no divider; a faint violet light fades into the page) */
.gl-app::before { content:""; position:absolute; left:-10%; right:-10%; top:-140px; height:300px; z-index:0; pointer-events:none;
  background:
    radial-gradient(55% 70% at 18% 35%, color-mix(in srgb, var(--accent) 26%, transparent), transparent 70%),
    radial-gradient(40% 60% at 88% 25%, color-mix(in srgb, var(--accent) 13%, transparent), transparent 70%); }
.gl-root { position:relative; z-index:1 }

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
.gl-step-acts { display:flex; gap:8px; align-items:center; flex-wrap:wrap; justify-content:flex-end }
.gl-step-tag { font-size:12px; color:var(--muted); font-weight:600 }
.gl-link { font-size:12.5px; color:var(--muted) }
.gl-step-paste { padding:12px 14px; border-radius:14px; background:var(--surface); box-shadow:inset 0 0 0 1px var(--border); display:grid; gap:8px }
.gl-step-paste textarea { width:100%; min-height:72px; padding:10px; border-radius:10px; border:1px solid var(--border); background:var(--bg); color:var(--text); font:13px/1.4 var(--mono); resize:vertical }
.gl-welcome-foot { position:sticky; bottom:0; margin-top:auto; display:flex; align-items:center; gap:10px; padding:16px 0 18px;
  background:linear-gradient(transparent, var(--bg) 30%) }
.gl-welcome-foot small { flex:1; text-align:center; color:var(--muted); font-size:12.5px }
.gl-steps + .gl-welcome-foot { margin-top:18px }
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
.gx-btnrow { display:flex; gap:8px; align-items:center; flex-wrap:wrap }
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
.gx-specs small, .gx-facts small, .gx-stats small { display:block; color:var(--muted); font-size:11px; text-transform:uppercase; letter-spacing:.05em }
.gx-specs b, .gx-facts b { font-weight:600; font-size:13.5px; font-variant-numeric:tabular-nums }
.gx-sidecta { margin-top:auto; display:grid; gap:8px } .gx-sidecta .gx-btn { height:40px }
/* My machines */
.gx-stats { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); border-radius:14px; background:var(--gx-panel); box-shadow:inset 0 0 0 1px var(--border); margin-bottom:12px }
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
.gx-notice { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 14px; margin-bottom:12px; border-radius:12px; font-size:13px;
  background:color-mix(in srgb, var(--accent) 10%, var(--gx-panel)); box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--accent) 30%, transparent) }
.gx-empty { padding:40px 20px; text-align:center } .gx-empty h3 { margin:0 0 6px; font-size:18px } .gx-empty > p { color:var(--muted); margin:0 auto 18px; max-width:420px }
/* Account */
.gx-acct { display:grid; grid-template-columns:1.1fr 1fr; gap:12px; align-items:start }
.gx-stack { display:grid; gap:10px }
.gx-box { padding:16px } .gx-box h3 { margin:0 0 2px; font-size:14px } .gx-box > p { margin:0; color:var(--muted); font-size:12.5px }
.gx-big { font-size:34px; font-weight:700; letter-spacing:-.02em; margin:8px 0 4px; font-variant-numeric:tabular-nums }
.gx-ok { display:inline-flex; align-items:center; gap:5px; color:var(--green-text, var(--green)); font-weight:600 }
.gx-fold { display:flex; justify-content:space-between; align-items:center; gap:10px; width:100%; padding:13px 16px; border:0; border-radius:14px; background:var(--gx-panel);
  box-shadow:inset 0 0 0 1px var(--border); color:var(--text); font-weight:600; font-size:13.5px; cursor:pointer; text-align:left }
.gx-fold:hover { box-shadow:inset 0 0 0 1px var(--muted) } .gx-fold span { display:inline-flex; align-items:center; gap:6px; color:var(--muted); font-weight:400; font-size:12.5px }
.gx-scrim { position:fixed; inset:0; z-index:30; background:rgb(0 0 0 / .55); display:grid; place-items:center; padding:20px; animation:gx-fade .14s ease-out }
@keyframes gx-fade { from { opacity:0 } }
.gx-modal { width:min(520px,100%); max-height:calc(100% - 40px); overflow:auto; border-radius:16px; background:var(--surface); box-shadow:inset 0 0 0 1px var(--border),0 30px 80px rgb(0 0 0 / .5); padding:18px; display:grid; gap:14px }
.gx-modal > * { min-width:0 }
.gx-keyrow > div { flex:1 }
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
  .gx-mrow { grid-template-columns:minmax(0,1fr) 26px; gap:8px } .gx-mrow > span:not(.gx-chev) { grid-column:1 } .gx-mrow .gx-chev { grid-column:2; grid-row:1 }
  .gx-mrow > .gx-v { font-size:13px } .gx-mrow > .gx-v::before { content:attr(data-label) " "; color:var(--muted); font-weight:400 }
  .gx-facts { grid-template-columns:1fr 1fr }
  .gx-gpu { grid-template-columns:80px minmax(0,1fr) 40px } .gx-gpu .gx-memw { grid-column:1/-1 }
  .gx-acct { grid-template-columns:1fr } .gx-stats b { font-size:17px } .gx-stats div { padding:10px 12px }
}
@media (prefers-reduced-motion: reduce) { .gx-side, .gx-scrim { animation:none } .gx-chev, .gx-switch i::after { transition:none } }

.gx-more { display:block; width:100%; min-height:44px; border:0; border-top:1px solid var(--gx-line); background:none; color:var(--text); font:inherit; font-size:13px; text-decoration:underline; text-underline-offset:3px; cursor:pointer }
.gx-more:focus-visible { outline:2px solid var(--accent); outline-offset:-3px }
.gl-paste-foot { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; font-size:12.5px }
/* First screen: one line and two buttons, nothing else. */
.gl-intro { position:relative; z-index:1; height:100%; display:grid; place-content:center; justify-items:center; gap:36px; padding:24px; text-align:center }
.gl-intro h1 { margin:0; max-width:13ch; font-size:clamp(34px,6vw,60px); line-height:1.05; letter-spacing:-.03em; font-weight:700; text-wrap:balance }
.gl-intro-acts { display:flex; flex-wrap:wrap; justify-content:center; gap:10px } .gl-intro-acts .gl-btn { min-height:46px; padding:0 22px; font-size:15px }
@media (max-width:480px) { .gl-intro-acts { flex-direction:column; width:min(300px,100%); justify-self:center } }
/* Training: what a machine is working on, and runs that are over. */
.gx-prog { appearance:none; display:block; width:100%; height:6px; margin-top:7px; border:0 solid; border-radius:9px; overflow:clip; background:var(--surface-2) }
.gx-prog::-webkit-progress-bar { background:transparent }
.gx-prog::-webkit-progress-value { background:var(--accent); border-radius:9px }
.gx-prog::-moz-progress-bar { background:var(--accent); border-radius:9px }
.gx-two { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr)); gap:12px }
.gx-fact { padding:14px; border-radius:12px; background:var(--bg); box-shadow:inset 0 0 0 1px var(--border) } .gx-fact h3 { margin:0 0 10px; font-size:14px }
.gx-fact dl { display:grid; grid-template-columns:auto minmax(0,1fr); gap:6px 14px; margin:0 } .gx-fact dt { color:var(--muted) } .gx-fact dd { margin:0; text-align:right; overflow-wrap:anywhere; font-variant-numeric:tabular-nums }
.gx-steps { list-style:none; margin:0; padding:0; display:grid; gap:8px; color:var(--muted) } .gx-steps li { display:flex; align-items:center; gap:10px } .gx-steps .is-ok, .gx-steps .is-now { color:var(--text) }
.gx-steps i { flex:none; width:16px; height:16px; border-radius:50%; border:1.5px solid var(--border) } .gx-steps .is-now i { border-color:var(--accent) }
.gx-steps .is-ok i { border-color:var(--green); background:radial-gradient(circle,var(--green) 0 40%,transparent 45%) }
.gx-loss { margin:12px 0 0; color:var(--accent) } .gx-loss svg { display:block; width:100%; height:64px } .gx-loss figcaption { display:flex; justify-content:space-between; margin-top:6px; font-size:12.5px; color:var(--muted) } .gx-loss b { color:var(--text) }
.gx-extra summary { line-height:32px; cursor:pointer; font-size:13px; color:var(--muted) }
.gx-sub { margin:20px 2px 8px; font-size:14px }
.gx-past .gx-btnrow { justify-content:flex-end }
.gx-past { display:grid; grid-template-columns:minmax(0,1.2fr) minmax(0,1.5fr) 60px 236px; gap:16px; align-items:center; padding:12px 14px } .gx-past + .gx-past { border-top:1px solid var(--gx-line) }
@media (max-width:820px) {
  .gx-past { grid-template-columns:minmax(0,1fr); gap:8px } .gx-past .gx-btnrow { justify-content:flex-start }
}
/* Setup steps: title rows, with only the current one open. */
.gl-step { grid-template-columns:28px 1fr auto }
.gl-step h3 { margin:0; font-size:14px }
.gl-step.is-active { align-items:start; box-shadow:inset 0 0 0 1px var(--muted) }
.gl-step.is-active h3 { align-self:center }
.gl-step-body { grid-column:2 / -1; display:grid; gap:10px }
.gl-step-body p { margin:0; color:var(--muted); font-size:13px }
.gl-step-body .gl-step-acts { grid-column:auto; justify-content:flex-start }
.gl-step-body .gl-step-paste { padding:0; background:none; box-shadow:none }
.gl-welcome-foot { justify-content:center }
.gl-wide { width:100% }
.gl-more summary { min-height:44px; display:list-item; line-height:44px; cursor:pointer; font-size:13px; font-weight:650 }
.gl-fieldname { display:block; margin-bottom:6px; font-size:13px; color:var(--muted) }
.gl-more .gl-search { display:flex; margin-bottom:6px }
.gl-more .gl-toggle { margin:0 }
.gl-total > div { display:flex; justify-content:space-between; align-items:baseline }
.gl-total strong { font-size:22px }
.gl-total small { color:var(--muted) }
@media (max-width:640px) { .gl-step { grid-template-columns:28px 1fr auto } .gl-step-body { grid-column:1 / -1 } }
@media (pointer:coarse) { .gx-btnrow .gx-btn { height:44px } .gx-extra summary { line-height:44px } }
`
