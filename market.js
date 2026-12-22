// Live prices from Lium's public list.
import { useCallback, useEffect, useState } from 'react'
import { normalize } from './domain.js'
import { reportError, signal } from './host.js'

export function useFeed(lium, say) {
  const [feed, setFeed] = useState({ state: 'loading', at: null, nodes: [] })

  // Resolves to what happened, so only a refresh by hand is announced.
  const load = useCallback(async () => {
    try {
      const data = await lium.feed()
      const nodes = data.nodes.map(normalize)
      setFeed({ state: 'live', at: data.generated_at || new Date().toISOString(), nodes })
      return { count: nodes.length, message: 'Prices updated from Lium' }
    } catch (e) {
      setFeed((f) => ({ ...f, state: 'error' }))
      reportError(e, 'feed')
      return { count: 0, message: e.message }
    }
  }, [lium])

  const refresh = useCallback(async () => say((await load()).message), [load, say])
  useEffect(() => { load().then(({ count }) => signal('app_ready', { item_count: count })) }, [load])
  return { ...feed, refresh }
}
