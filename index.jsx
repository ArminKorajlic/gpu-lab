import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CSS } from './theme.js'
import { createLium } from './lium.js'
import { useAccount } from './account.js'
import { useFeed } from './market.js'
import { useGpuUsage, usePods, useRentalActions } from './rentals.js'
import { useGuard } from './guard.js'
import { useRuns } from './runs.js'
import { useSetup } from './setup.js'
import { usePolling, useVisible } from './host.js'
import { Header } from './ui/Header.jsx'
import { Market } from './ui/Market.jsx'
import { Machines } from './ui/Machines.jsx'
import { Account } from './ui/Account.jsx'
import { RentSheet } from './ui/RentSheet.jsx'
import { Confirm, Toast } from './ui/Overlays.jsx'
import { Intro } from './ui/Intro.jsx'
import { Welcome } from './ui/Welcome.jsx'

function useToast() {
  const [message, setMessage] = useState('')
  const timer = useRef(null)
  const say = useCallback((text) => {
    setMessage(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMessage(''), 3600)
  }, [])
  return [message, say]
}

export default function App({ token }) {
  const lium = useMemo(() => createLium(token), [token])
  const visible = useVisible()
  const [toast, say] = useToast()
  const [tab, setTab] = useState('machines')
  const [renting, setRenting] = useState(null)

  const feed = useFeed(lium, say)
  const account = useAccount(lium, visible, say)
  const setup = useSetup(account, say)
  const guard = useGuard(visible, say)
  const runs = useRuns(visible)
  const live = account.connected && visible
  const pods = usePods(lium, live)
  const usage = useGpuUsage(lium, pods.list, live && tab === 'machines')

  const refreshAccount = () => { if (account.connected) { account.load(); pods.load() } }
  const actions = useRentalActions({
    lium, say, sshKeys: account.sshKeys, saveGuard: guard.save, onChanged: refreshAccount,
    onRented: () => { setRenting(null); setTab('machines') },
  })
  useEffect(() => { if (account.connected) account.load() }, [account.connected])
  // While setup waits for a top-up, keep looking at the balance.
  usePolling(account.load, 10000, setup.view === 'welcome' && live && account.balance === 0)

  const openSetup = () => setup.setView('welcome')
  return (
    <div className="gx-app">
      <style>{CSS}</style>
      {setup.view === 'intro' && <Intro onSetUp={openSetup} onLookAround={setup.leave} />}
      {setup.view === 'welcome' && <Welcome account={account} setup={setup} />}
      {setup.view === 'app' && (
        <div className="gx-root">
          <div className="gx-col">
            <Header tab={tab} onTab={setTab} feed={feed} account={account} onRefresh={() => { feed.refresh(); refreshAccount() }} />
            {tab === 'market' && <Market feed={feed} onRent={setRenting} />}
            {tab === 'machines' && (
              <Machines account={account} pods={pods} runs={runs} usage={usage} feed={feed} setup={setup} active={visible} actions={actions}
                say={say} onRent={setRenting} onGoMarket={() => setTab('market')} onOpenSetup={openSetup} />
            )}
            {tab === 'account' && <Account account={account} guard={guard} pods={pods.list} setup={setup} onOpenSetup={openSetup} />}
          </div>
        </div>
      )}
      {renting && (
        <RentSheet node={renting} account={account} guard={guard} onRent={actions.rent}
          onClose={() => setRenting(null)} onGoAccount={() => { setRenting(null); setTab('account') }} />
      )}
      {actions.question && <Confirm {...actions.question} busy={actions.busy} onConfirm={actions.confirm} onCancel={actions.cancel} />}
      <Toast message={toast} />
    </div>
  )
}
