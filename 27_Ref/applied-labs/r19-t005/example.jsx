import React, { useEffect, useMemo, useRef, useState } from 'react'

export const FIXED_CLOCK = () => '2026-12-01T10:00:00Z'

export function createMemoryStorage(initialEntries = {}) {
  const store = new Map(Object.entries(initialEntries))
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null
    },
    setItem(key, value) {
      store.set(key, String(value))
    },
  }
}

const STORAGE_KEY = 'r19-t005-note'

export default function App({ clock = FIXED_CLOCK, storage: injectedStorage }) {
  const storage = useMemo(
    () => injectedStorage ?? createMemoryStorage(),
    [injectedStorage]
  )

  const [isOpen, setIsOpen] = useState(false)
  const [savedRecord, setSavedRecord] = useState(() => {
    const raw = storage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  })

  const triggerRef = useRef(null)
  const inputRef = useRef(null)
  const wasOpenRef = useRef(false)
  const renderCountRef = useRef(0)

  renderCountRef.current += 1

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus()
    } else if (wasOpenRef.current) {
      triggerRef.current?.focus()
    }
    wasOpenRef.current = isOpen
  }, [isOpen])

  const handleOpen = () => {
    setIsOpen(true)
  }

  const handleClose = () => {
    setIsOpen(false)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmed = (inputRef.current?.value ?? '').trim()
    if (!trimmed) {
      inputRef.current?.focus()
      return
    }
    const record = { note: trimmed, savedAt: clock() }
    storage.setItem(STORAGE_KEY, JSON.stringify(record))
    setSavedRecord(record)
    setIsOpen(false)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      handleClose()
    }
  }

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '24px' }}>
      <h1>R19-T005: Deterministic Ref Focus Lab</h1>
      <p>
        Render count:{' '}
        <strong data-testid="render-count">{renderCountRef.current}</strong>
      </p>
      <p>
        Saved note:{' '}
        <strong data-testid="saved-note">{savedRecord?.note ?? '(none)'}</strong>
      </p>
      <p>
        Saved at:{' '}
        <strong data-testid="saved-at">{savedRecord?.savedAt ?? '(none)'}</strong>
      </p>

      <button
        ref={triggerRef}
        type="button"
        data-testid="open-panel"
        onClick={handleOpen}
      >
        Open Panel
      </button>

      {isOpen && (
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="panel-title"
          data-testid="focus-panel"
          onKeyDown={handleKeyDown}
          style={{
            marginTop: '16px',
            padding: '16px',
            border: '1px solid #cbd5e1',
            borderRadius: '8px',
            maxWidth: '420px',
          }}
        >
          <h2 id="panel-title">Add Note</h2>
          <form onSubmit={handleSubmit}>
            <label htmlFor="note-input" style={{ display: 'block', marginBottom: '6px' }}>
              Note
            </label>
            <input
              id="note-input"
              ref={inputRef}
              type="text"
              data-testid="note-input"
            />
            <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
              <button type="submit" data-testid="save-btn">
                Save
              </button>
              <button type="button" data-testid="close-btn" onClick={handleClose}>
                Close
              </button>
            </div>
          </form>
        </section>
      )}
    </main>
  )
}
