import React, { useState, useCallback } from 'react'

/**
 * Custom hook that manages a boolean state with a stable interface.
 * @param {boolean} initialValue - Starting boolean state (defaults to false).
 * @returns {{ value: boolean, toggle: () => void, setTrue: () => void, setFalse: () => void, reset: () => void }}
 */
export function useToggle(initialValue = false) {
  const initial = Boolean(initialValue)
  const [value, setValue] = useState(initial)

  const toggle = useCallback(() => {
    setValue((prev) => !prev)
  }, [])

  const setTrue = useCallback(() => {
    setValue(true)
  }, [])

  const setFalse = useCallback(() => {
    setValue(false)
  }, [])

  const reset = useCallback(() => {
    setValue(initial)
  }, [initial])

  return { value, toggle, setTrue, setFalse, reset }
}

function Panel({ id, title, initialValue }) {
  const { value, toggle, setTrue, setFalse, reset } = useToggle(initialValue)

  return (
    <section
      data-testid={`panel-${id}`}
      style={{
        border: '1px solid #cbd5e1',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '12px',
        maxWidth: '420px',
      }}
    >
      <h2>{title}</h2>
      <p>
        Status:{' '}
        <strong data-testid={`status-${id}`}>{value ? 'ON' : 'OFF'}</strong>
      </p>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button type="button" data-testid={`toggle-${id}`} onClick={toggle}>
          Toggle
        </button>
        <button type="button" data-testid={`set-true-${id}`} onClick={setTrue}>
          Set True
        </button>
        <button type="button" data-testid={`set-false-${id}`} onClick={setFalse}>
          Set False
        </button>
        <button type="button" data-testid={`reset-${id}`} onClick={reset}>
          Reset
        </button>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '24px' }}>
      <h1>R19-T001: useToggle Custom Hook</h1>
      <Panel id="a" title="Panel A (initial: false)" initialValue={false} />
      <Panel id="b" title="Panel B (initial: true)" initialValue={true} />
    </main>
  )
}
