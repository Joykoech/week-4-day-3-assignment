# Week 4, Day 3: useEffect and Data Fetching

Three React components that load live data and handle loading, errors and cleanup.

**Live URL:** TODO: add your Vercel link

- **Crypto tracker:** BTC, ETH and SOL in USD and KES, refreshed every 30 seconds, with pause and resume (CoinGecko API)
- **Random joke:** the punchline appears after 2 seconds or on click (Official Joke API)
- **GitHub user search:** waits 300ms after typing stops before searching (GitHub API)
- **`useFetch` hook (bonus):** reusable fetching with `data`, `loading`, `error` and `refetch`. Used by the GitHub search.

No API keys are needed.

## Run locally

```bash
npm install
npm run dev
```

## Structure

```text
src/
├── App.jsx
├── index.css
├── hooks/
│   └── useFetch.js
└── components/
    ├── CryptoTracker.jsx
    ├── JokeDisplay.jsx
    ├── UserSearch.jsx
    └── Spinner.jsx
```

## Good to know

The free APIs limit how often they can be called. If prices or searches show an error, wait a minute.

## AI usage

I used Claude to help with this assignment. Comments in the code explain what each part does.
