import CryptoTracker from './components/CryptoTracker'
import JokeDisplay from './components/JokeDisplay'
import UserSearch from './components/UserSearch'

// Shows the three tasks on one page. Each one fetches its own data.
export default function App() {
  return (
    <main className="page">
      <h1>Data fetching practice</h1>
      <CryptoTracker />
      <div className="columns">
        <JokeDisplay />
        <UserSearch />
      </div>
    </main>
  )
}
