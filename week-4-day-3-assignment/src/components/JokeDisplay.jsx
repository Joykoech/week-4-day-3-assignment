import { useEffect, useState } from 'react'
import Spinner from './Spinner'

const JOKE_URL = 'https://official-joke-api.appspot.com/random_joke'
const PUNCHLINE_DELAY = 2000

export default function JokeDisplay() {
  const [joke, setJoke] = useState(null)
  const [loading, setLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [showPunchline, setShowPunchline] = useState(false)

  // Fetches one joke. signal is only passed by the first fetch, so that
  // request can be cancelled.
  async function fetchJoke(signal) {
    try {
      const response = await fetch(JOKE_URL, { signal })
      if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
      const newJoke = await response.json()
      if (signal?.aborted) return
      setJoke(newJoke)
    } catch {
      if (signal?.aborted) return
      setHasError(true)
    }
    setLoading(false)
  }

  // Clears the old joke and any error, then fetches a new one.
  function getAnotherJoke() {
    setJoke(null)
    setShowPunchline(false)
    setHasError(false)
    setLoading(true)
    fetchJoke()
  }

  // The empty array means this runs once, when the component first appears.
  // The cleanup cancels the request if the component goes away.
  useEffect(() => {
    const controller = new AbortController()
    fetchJoke(controller.signal)
    return () => controller.abort()
  }, [])

  // Each new joke starts a 2-second timer. The cleanup stops an old timer
  // from revealing the next joke's punchline too early.
  useEffect(() => {
    if (!joke) return
    const timeoutId = setTimeout(() => setShowPunchline(true), PUNCHLINE_DELAY)
    return () => clearTimeout(timeoutId)
  }, [joke])

  return (
    <section className="card">
      <h2>Random joke</h2>

      <div className="joke">
        {loading && <Spinner text="Loading joke..." />}
        {hasError && <p className="error" role="alert">Couldn't load a joke. Try again.</p>}
        {joke && (
          <>
            <p className="setup">{joke.setup}</p>
            {showPunchline ? (
              <p className="punchline">{joke.punchline}</p>
            ) : (
              <button className="secondary" onClick={() => setShowPunchline(true)}>
                Show Punchline
              </button>
            )}
          </>
        )}
      </div>

      <button onClick={getAnotherJoke} disabled={loading}>Get Another Joke</button>
    </section>
  )
}
