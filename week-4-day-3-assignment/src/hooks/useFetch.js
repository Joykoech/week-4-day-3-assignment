import { useCallback, useEffect, useState } from 'react'

// Bonus: a reusable hook that handles loading, success and error for any URL.
// Pass null as the url to fetch nothing and clear the old data.
export default function useFetch(url) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(url !== null)
  const [error, setError] = useState(null)
  // Only exists so refetch can make the effect run again for the same url.
  const [refetchCount, setRefetchCount] = useState(0)

  useEffect(() => {
    // Lets us cancel this request if the url changes before it finishes.
    // Without it, a slow old response could replace a newer one.
    const controller = new AbortController()

    async function fetchData() {
      setError(null)
      if (url === null) {
        setData(null)
        setLoading(false)
        return
      }

      setLoading(true)
      try {
        const response = await fetch(url, { signal: controller.signal })
        // fetch doesn't throw on statuses like 404 or 403, so we do it.
        if (!response.ok) {
          const statusError = new Error(`Request failed with status ${response.status}`)
          statusError.status = response.status
          throw statusError
        }
        const result = await response.json()
        if (controller.signal.aborted) return
        setData(result)
      } catch (fetchError) {
        // Cancelling also lands here, but it isn't a real error.
        if (controller.signal.aborted) return
        setData(null)
        setError(fetchError)
      }
      setLoading(false)
    }

    fetchData()
    return () => controller.abort()
  }, [url, refetchCount])

  // useCallback keeps the same function between renders, so components can
  // safely use refetch in their own dependency arrays.
  const refetch = useCallback(() => setRefetchCount((count) => count + 1), [])

  return { data, loading, error, refetch }
}
