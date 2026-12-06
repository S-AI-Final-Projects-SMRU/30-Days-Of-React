import React, { useEffect, useRef, useState } from 'react'

export default function App() {
  const [isOpen, setIsOpen] = useState(false)
  const [error, setError] = useState('')
  const [savedValue, setSavedValue] = useState('')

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
    setError('')
    setIsOpen(true)
  }

  const handleClose = () => {
    setError('')
    setIsOpen(false)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const raw = inputRef.current?.value ?? ''
    const trimmed = raw.trim()

    if (trimmed.length === 0) {
      setError('Please enter a non-empty note.')
      inputRef.current?.focus()
      return
    }

    setSavedValue(trimmed)
    setError('')
    setIsOpen(false)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      handleClose()
    }
  }

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '24px' }}>
      <h1>R19-T002: Ref Focus Management</h1>
      <p>
        Render count:{' '}
        <strong data-testid="render-count">{renderCountRef.current}</strong>
      </p>
      <p>
        Saved note:{' '}
        <strong data-testid="saved-value">{savedValue || '(none)'}</strong>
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
              Note (non-empty)
            </label>
            <input
              id="note-input"
              ref={inputRef}
              type="text"
              data-testid="note-input"
              aria-invalid={error ? 'true' : 'false'}
            />
            {error && (
              <p
                role="alert"
                data-testid="error-msg"
                style={{ color: '#b91c1c', marginTop: '8px' }}
              >
                {error}
              </p>
            )}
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
