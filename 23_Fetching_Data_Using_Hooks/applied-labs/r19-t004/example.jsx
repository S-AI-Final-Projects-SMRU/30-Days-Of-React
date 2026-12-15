import React, { useCallback, useEffect, useRef, useState } from 'react'

const LOCAL_FIXTURES = {
  A: { key: 'A', label: 'Alpha Result' },
  B: { key: 'B', label: 'Bravo Result' },
  C: { key: 'C', label: 'Charlie Result' },
}

/**
 * Custom hook for an injected async data source with explicit cancellation
 * and stale-response protection.
 *
 * Invariant:
 *   Displayed `data` or `error` only ever reflects the latest `resourceKey`.
 *   Switching `resourceKey` immediately resets `loading = true`, `data = null`,
 *   and `error = null`, and any late response for an earlier key is ignored.
 */
export function useCancellableFetch(resourceKey, fetcher) {
  const [prevKey, setPrevKey] = useState(resourceKey)
  const [state, setState] = useState({
    data: null,
    loading: true,
    error: null,
  })

  if (prevKey !== resourceKey) {
    setPrevKey(resourceKey)
    setState({ data: null, loading: true, error: null })
  }

  useEffect(() => {
    let cancelled = false
    const controller = new AbortController()

    Promise.resolve()
      .then(() => fetcher(resourceKey, controller.signal))
      .then((result) => {
        if (!cancelled && !controller.signal.aborted) {
          setState({ data: result, loading: false, error: null })
        }
      })
      .catch((err) => {
        if (!cancelled && !controller.signal.aborted) {
          setState({
            data: null,
            loading: false,
            error: err?.message ?? 'Unknown error',
          })
        }
      })

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [resourceKey, fetcher])

  return state
}

export default function App() {
  const [selectedKey, setSelectedKey] = useState('A')
  const [requests, setRequests] = useState([])
  const nextIdRef = useRef(1)
  const resolversRef = useRef(new Map())

  // Injected async data source whose resolution order can be controlled deterministically.
  const injectedFetcher = useCallback((key, signal) => {
    const id = nextIdRef.current++
    return new Promise((resolve, reject) => {
      resolversRef.current.set(id, { resolve, reject, key })
      setRequests((prev) => [
        ...prev,
        { id, key, aborted: signal.aborted, status: 'pending' },
      ])

      signal.addEventListener('abort', () => {
        setRequests((prev) =>
          prev.map((req) => (req.id === id ? { ...req, aborted: true } : req))
        )
      })
    })
  }, [])

  const { data, loading, error } = useCancellableFetch(selectedKey, injectedFetcher)

  const settleRequest = (id, mode) => {
    const entry = resolversRef.current.get(id)
    if (!entry) return
    resolversRef.current.delete(id)

    if (mode === 'resolve') {
      entry.resolve(LOCAL_FIXTURES[entry.key])
      setRequests((prev) =>
        prev.map((req) => (req.id === id ? { ...req, status: 'resolved' } : req))
      )
    } else {
      entry.reject(new Error(`Failed to load ${entry.key}`))
      setRequests((prev) =>
        prev.map((req) => (req.id === id ? { ...req, status: 'rejected' } : req))
      )
    }
  }

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '24px', maxWidth: '640px' }}>
      <h1>R19-T004: Fetch-Hook Cancellation &amp; State Invariant</h1>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <button type="button" data-testid="select-A" onClick={() => setSelectedKey('A')}>
          Select Key A
        </button>
        <button type="button" data-testid="select-B" onClick={() => setSelectedKey('B')}>
          Select Key B
        </button>
        <button type="button" data-testid="select-C" onClick={() => setSelectedKey('C')}>
          Select Key C
        </button>
      </div>

      <section
        style={{
          border: '1px solid #cbd5e1',
          borderRadius: '8px',
          padding: '16px',
          marginBottom: '16px',
        }}
      >
        <p>
          Active key: <strong data-testid="active-key">{selectedKey}</strong>
        </p>
        <p>
          Loading: <strong data-testid="loading-state">{String(loading)}</strong>
        </p>
        <p>
          Data:{' '}
          <strong data-testid="data-state">
            {data ? `${data.label} (${data.key})` : 'none'}
          </strong>
        </p>
        <p>
          Error: <strong data-testid="error-state">{error ?? 'none'}</strong>
        </p>
      </section>

      <section>
        <h2>Injected Async Requests</h2>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {requests.map((req) => (
            <li
              key={req.id}
              data-testid={`req-${req.id}`}
              data-req-key={req.key}
              data-req-aborted={String(req.aborted)}
              data-req-status={req.status}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '8px',
              }}
            >
              <span>
                #{req.id} key={req.key} | aborted={String(req.aborted)} | status={req.status}
              </span>
              {req.status === 'pending' && (
                <>
                  <button
                    type="button"
                    data-testid={`resolve-${req.id}`}
                    onClick={() => settleRequest(req.id, 'resolve')}
                  >
                    Resolve
                  </button>
                  <button
                    type="button"
                    data-testid={`reject-${req.id}`}
                    onClick={() => settleRequest(req.id, 'reject')}
                  >
                    Reject
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
