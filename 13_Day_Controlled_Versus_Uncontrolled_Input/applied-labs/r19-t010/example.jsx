import React, { useCallback, useEffect, useRef, useState } from 'react'

const LOCAL_RESULTS = {
  A: 'Result for A (Alpha)',
  B: 'Result for B (Bravo)',
  C: 'Result for C (Charlie)',
}

function LookupPanel({ query, fetcher, onResultApplied }) {
  const [result, setResult] = useState('loading')
  const isMountedRef = useRef(true)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    setResult('loading')

    fetcher(query).then((value) => {
      // Decisive condition: prevents stale parameter or post-unmount updates.
      if (!cancelled && isMountedRef.current) {
        setResult(value)
        onResultApplied(query, value)
      }
    })

    return () => {
      cancelled = true
    }
  }, [query, fetcher, onResultApplied])

  return (
    <section
      data-testid="lookup-panel"
      style={{
        border: '1px solid #cbd5e1',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '16px',
      }}
    >
      <p>
        Active query: <strong data-testid="active-query">{query}</strong>
      </p>
      <p>
        Displayed result: <strong data-testid="displayed-result">{result}</strong>
      </p>
    </section>
  )
}

export default function App() {
  const [mounted, setMounted] = useState(true)
  const [query, setQuery] = useState('A')
  const [requests, setRequests] = useState([])
  const [updateCount, setUpdateCount] = useState(0)

  const paramInputRef = useRef(null)
  const nextIdRef = useRef(1)
  const resolversRef = useRef(new Map())

  const injectedFetcher = useCallback((requestedQuery) => {
    const id = nextIdRef.current++
    return new Promise((resolve) => {
      resolversRef.current.set(id, { resolve, query: requestedQuery })
      setRequests((prev) => [
        ...prev,
        { id, query: requestedQuery, status: 'pending' },
      ])
    })
  }, [])

  const handleResultApplied = useCallback(() => {
    setUpdateCount((count) => count + 1)
  }, [])

  const resolveRequest = (id) => {
    const entry = resolversRef.current.get(id)
    if (!entry) return
    resolversRef.current.delete(id)
    entry.resolve(LOCAL_RESULTS[entry.query] ?? `Result for ${entry.query}`)
    setRequests((prev) =>
      prev.map((req) => (req.id === id ? { ...req, status: 'resolved' } : req))
    )
  }

  const handleApplyInput = (event) => {
    event.preventDefault()
    const next = (paramInputRef.current?.value ?? '').trim()
    if (next) {
      setQuery(next)
    }
  }

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '24px', maxWidth: '600px' }}>
      <h1>R19-T010: Lifecycle Request Cleanup</h1>

      <form onSubmit={handleApplyInput} style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
        <label htmlFor="query-input">Query (uncontrolled):</label>
        <input
          id="query-input"
          ref={paramInputRef}
          type="text"
          defaultValue="A"
          data-testid="query-input"
        />
        <button type="submit" data-testid="apply-query-btn">
          Load Query
        </button>
      </form>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <button type="button" data-testid="toggle-mount-btn" onClick={() => setMounted((m) => !m)}>
          {mounted ? 'Unmount Panel' : 'Mount Panel'}
        </button>
      </div>

      <p>
        Applied state updates:{' '}
        <strong data-testid="state-update-count">{updateCount}</strong>
      </p>

      {mounted && (
        <LookupPanel
          query={query}
          fetcher={injectedFetcher}
          onResultApplied={handleResultApplied}
        />
      )}

      <section>
        <h2>Injected Delayed Requests</h2>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {requests.map((req) => (
            <li
              key={req.id}
              data-req-query={req.query}
              data-req-status={req.status}
              style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}
            >
              <span>
                #{req.id} query={req.query} ({req.status})
              </span>
              {req.status === 'pending' && (
                <button
                  type="button"
                  data-testid={`resolve-req-${req.id}`}
                  onClick={() => resolveRequest(req.id)}
                >
                  Resolve
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
