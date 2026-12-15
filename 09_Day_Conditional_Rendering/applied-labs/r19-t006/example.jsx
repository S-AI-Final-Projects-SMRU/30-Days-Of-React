import React, { useState } from 'react'

export const LOCAL_ITEMS = [
  'Components',
  'Props',
  'Conditional Rendering',
]

/**
 * Extracted presentational responsibility: maps explicit display state
 * to exactly one view (loading, empty, success, or error).
 */
export function StatusView({ status, items, errorMessage }) {
  if (status === 'loading') {
    return (
      <p role="status" data-testid="loading-view">
        Loading items...
      </p>
    )
  }

  if (status === 'error') {
    return (
      <p role="alert" data-testid="error-view" style={{ color: '#b91c1c' }}>
        {errorMessage}
      </p>
    )
  }

  if (status === 'empty' || items.length === 0) {
    return (
      <p data-testid="empty-view">
        No items available.
      </p>
    )
  }

  return (
    <section data-testid="success-view">
      <ul data-testid="result-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  )
}

export default function App() {
  const [status, setStatus] = useState('loading')

  const items = status === 'success' ? LOCAL_ITEMS : []
  const errorMessage = 'Failed to load local items.'

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '24px', maxWidth: '520px' }}>
      <h1>R19-T006: Conditional Display</h1>
      <p>
        Current state: <strong data-testid="current-state">{status}</strong>
      </p>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <button type="button" data-testid="btn-loading" onClick={() => setStatus('loading')}>
          Loading
        </button>
        <button type="button" data-testid="btn-empty" onClick={() => setStatus('empty')}>
          Empty
        </button>
        <button type="button" data-testid="btn-success" onClick={() => setStatus('success')}>
          Success
        </button>
        <button type="button" data-testid="btn-error" onClick={() => setStatus('error')}>
          Error
        </button>
      </div>

      <section
        style={{
          border: '1px solid #cbd5e1',
          borderRadius: '8px',
          padding: '16px',
        }}
      >
        <StatusView status={status} items={items} errorMessage={errorMessage} />
      </section>
    </main>
  )
}
