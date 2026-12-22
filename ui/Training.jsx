import React from 'react'
import { money } from '../domain.js'
import { openChat } from '../host.js'
import { SETUP_STEPS, percent, statusText } from '../runs.js'
import { Spark } from './Spark.jsx'

const count = (n) => (Number.isFinite(n) ? n.toLocaleString() : null)
const lossText = (n) => (Number.isFinite(n) ? n.toFixed(2) : null)

function Facts({ title, rows, children }) {
  const known = rows.filter(([, value]) => value != null && value !== '')
  return (
    <section className="gx-fact">
      <h3>{title}</h3>
      {known.length > 0 && <dl>{known.map(([k, v]) => <React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl>}
      {children}
    </section>
  )
}

export function RunProgress({ run }) {
  const pct = percent(run)
  return (
    <>
      <small>{statusText(run)}</small>
      {pct != null && <progress className="gx-prog" max="100" value={pct} aria-label={`${run.name || run.pod_name || 'Run'} progress`} />}
    </>
  )
}

function SetupSteps({ step }) {
  return (
    <ol className="gx-steps">
      {SETUP_STEPS.map((label, i) => (
        <li key={label} className={i < step ? 'is-ok' : i === step ? 'is-now' : ''} aria-current={i === step ? 'step' : undefined}>
          <i aria-hidden="true" />{label}{i < step && <span className="gx-sr"> done</span>}
        </li>
      ))}
    </ol>
  )
}

function LossCurve({ losses }) {
  if (losses.length < 2) return null
  const top = Math.max(...losses), low = Math.min(...losses)
  const scaled = losses.map((v) => 5 + ((v - low) / (top - low || 1)) * 90)
  return (
    <figure className="gx-loss" role="img" aria-label={`Loss went from ${lossText(losses[0])} to ${lossText(losses.at(-1))}`}>
      <Spark values={scaled} />
      <figcaption><span>Loss, lower is better</span><b>{lossText(losses.at(-1))}</b></figcaption>
    </figure>
  )
}

export function RunDetails({ run }) {
  const { dataset, progress: p } = run
  return (
    <div className="gx-two">
      {dataset && (
        <Facts title="Dataset" rows={[
          ['File', dataset.file], ['Examples', count(dataset.examples)], ['Used for training', count(dataset.train)],
          ['Kept for testing', count(dataset.test)], ['From', dataset.source],
        ]} />
      )}
      {run.state === 'setup' && <Facts title="Setup" rows={[]}><SetupSteps step={Number(run.step) || 0} /></Facts>}
      {run.state === 'training' && (
        <Facts title="Training" rows={[
          ['Model', run.model], ['Method', run.method],
          ['Pass over the data', p?.epochs ? `${Math.min(p.epochs, Math.floor(p.epoch || 0) + 1)} of ${p.epochs}` : null],
          ['Error', p?.error],
        ]}>
          <LossCurve losses={p?.losses || []} />
        </Facts>
      )}
    </div>
  )
}

function outcome(run) {
  if (run.state === 'done') return run.final_loss != null ? `Finished, loss ${lossText(run.final_loss)}` : 'Finished'
  if (run.state === 'failed') return run.error || 'Failed'
  return 'Rental ended before it finished'
}

const download = (run, say) =>
  window.mobius.fileExport.save(run.model_file, run.model_file.split('/').pop()).catch((e) => say(e.message))

export function PastRuns({ runs, say }) {
  if (!runs.length) return null
  return (
    <>
      <h2 className="gx-sub">Past runs</h2>
      <div className="gx-table">
        {runs.map((run) => (
          <div key={run.id} className="gx-past">
            <div><b>{run.name || run.pod_name}</b><small>{[run.model, run.gpu].filter(Boolean).join(' · ')}</small></div>
            <div><b>{run.dataset?.name || 'No dataset'}</b><small>{outcome(run)}</small></div>
            <span className="gx-v">{run.cost != null ? money(run.cost) : ''}</span>
            <div className="gx-btnrow">
              {run.chat_id && <button className="gx-btn gx-sm" type="button" onClick={() => openChat(run.chat_id)}>Open its chat</button>}
              {run.model_file && <button className="gx-btn gx-sm" type="button" onClick={() => download(run, say)}>Download model</button>}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
