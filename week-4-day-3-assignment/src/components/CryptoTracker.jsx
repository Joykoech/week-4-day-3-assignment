import { useEffect, useState } from 'react'
import Spinner from './Spinner'

const PRICES_URL =
  'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd,kes'
const REFRESH_INTERVAL = 30000

// id matches the property names in the API response.
const COINS = [
  { id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC' },
  { id: 'ethereum', name: 'Ethereum', symbol: 'ETH' },
  { id: 'solana', name: 'Solana', symbol: 'SOL' },
]

function formatPrice(amount, currency) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount)
}

// Compares a coin's price with the fetch before it.
function PriceChange({ current, previous }) {
  if (previous === undefined || current === previous) {
    return <span className="change">No change</span>
  }
  return current > previous ? (
    <span className="change up">↑ Up</span>
  ) : (
    <span className="change down">↓ Down</span>
  )
}

export default function CryptoTracker() {
  // Both sets of prices live together because they always change together.
  const [prices, setPrices] = useState({ current: null, previous: null })
  const [lastUpdated, setLastUpdated] = useState(null)
  const [now, setNow] = useState(() => Date.now())
  const [isPaused, setIsPaused] = useState(false)
  const [hasError, setHasError] = useState(false)

  // Fetches straight away, then every 30 seconds. When isPaused changes, React
  // runs the cleanup first, which stops the interval and any open request.
  useEffect(() => {
    if (isPaused) return
    const controller = new AbortController()

    async function loadPrices() {
      try {
        const response = await fetch(PRICES_URL, { signal: controller.signal })
        if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
        const newPrices = await response.json()
        if (controller.signal.aborted) return

        // The old current prices become the previous ones.
        // Using a function gives us the latest state inside the interval.
        setPrices((old) => ({ current: newPrices, previous: old.current }))
        setLastUpdated(Date.now())
        setNow(Date.now())
        setHasError(false)
      } catch {
        if (controller.signal.aborted) return
        setHasError(true) // the old prices stay on screen
      }
    }

    loadPrices()
    const intervalId = setInterval(loadPrices, REFRESH_INTERVAL)
    return () => {
      clearInterval(intervalId)
      controller.abort()
    }
  }, [isPaused])

  // A separate 1-second clock that keeps "X seconds ago" moving.
  useEffect(() => {
    const intervalId = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(intervalId)
  }, [])

  const { current, previous } = prices
  const secondsAgo = Math.max(0, Math.floor((now - lastUpdated) / 1000))

  return (
    <section className="card">
      <div className="row spread">
        <h2>Crypto prices</h2>
        <button className="secondary" onClick={() => setIsPaused(!isPaused)}>
          {isPaused ? 'Resume Updates' : 'Pause Updates'}
        </button>
      </div>

      {!current && !hasError && !isPaused && <Spinner text="Loading prices..." />}
      {!current && isPaused && <p className="empty">Updates are paused. Resume to load prices.</p>}
      {hasError && !isPaused && (
        <p className="error" role="alert">Couldn't get the latest prices. Trying again within 30 seconds.</p>
      )}

      {current && (
        <>
          <ul className="coins">
            {COINS.map(({ id, name, symbol }) => (
              <li key={id}>
                <h3>{name} <span className="symbol">{symbol}</span></h3>
                <p className="price">{formatPrice(current[id].usd, 'USD')}</p>
                <p>{formatPrice(current[id].kes, 'KES')}</p>
                <PriceChange current={current[id].usd} previous={previous?.[id].usd} />
              </li>
            ))}
          </ul>
          <p className="updated">
            Last updated: {secondsAgo} {secondsAgo === 1 ? 'second' : 'seconds'} ago
            {isPaused && ' (paused)'}
          </p>
        </>
      )}
    </section>
  )
}
