import { useEffect, useState } from 'react'
import useFetch from '../hooks/useFetch'
import Spinner from './Spinner'

const DEBOUNCE_DELAY = 300

// Turns an error into a message the user can act on.
function getErrorMessage(error) {
  // GitHub uses 403 or 429 when too many searches are made.
  if (error.status === 403 || error.status === 429) {
    return 'GitHub limits how often you can search. Wait a minute, then try again.'
  }
  if (error.status) return 'GitHub could not run this search. Try a different name.'
  return "Can't reach GitHub. Check your connection and try again."
}

export default function UserSearch() {
  const [searchTerm, setSearchTerm] = useState('') // changes on every key press
  const [query, setQuery] = useState('') // changes only after typing stops

  // Debounce: every key press cancels the previous timer and starts another,
  // so query only updates after 300ms without typing.
  // Clearing the input skips the wait.
  useEffect(() => {
    const trimmed = searchTerm.trim()
    const timeoutId = setTimeout(() => setQuery(trimmed), trimmed ? DEBOUNCE_DELAY : 0)
    return () => clearTimeout(timeoutId)
  }, [searchTerm])

  // encodeURIComponent makes characters like & and # safe inside a URL.
  const url = query
    ? `https://api.github.com/search/users?q=${encodeURIComponent(query)}&per_page=10`
    : null
  const { data, loading, error, refetch } = useFetch(url)
  const users = data?.items ?? []

  return (
    <section className="card">
      <h2>GitHub user search</h2>

      <label className="field">
        Username
        <input
          type="search"
          placeholder="Try ochi"
          autoComplete="off"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </label>

      {loading && <Spinner text="Searching..." />}

      {error && !loading && (
        <div className="error" role="alert">
          <p>{getErrorMessage(error)}</p>
          <button className="secondary" onClick={refetch}>Try again</button>
        </div>
      )}

      {data && !loading && users.length === 0 && <p className="empty">No users found</p>}

      {!loading && (
        <ul className="users">
          {users.map((user) => (
            <li key={user.id}>
              <img src={user.avatar_url} alt="" width="44" height="44" />
              <span className="username">{user.login}</span>
              <a href={user.html_url} target="_blank" rel="noreferrer" aria-label={`View ${user.login}'s profile`}>
                View profile
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
