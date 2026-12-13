import React, { useRef, useState } from 'react'

const STATUS_CONFIG = {
  pending: { label: 'Pending', bg: '#fef3c7', color: '#92400e' },
  success: { label: 'Success', bg: '#dcfce7', color: '#166534' },
  error: { label: 'Error', bg: '#fee2e2', color: '#991b1b' },
}

const FALLBACK_CONFIG = { label: 'Unknown', bg: '#f1f5f9', color: '#334155' }

const BASE_STATUSES = ['pending', 'success', 'error', 'archived']

function buildStatusBatch(size) {
  return Array.from({ length: size }, (_, index) => ({
    id: index + 1,
    status: BASE_STATUSES[index % BASE_STATUSES.length],
  }))
}

export function StatusBadge({ status }) {
  const config = Object.prototype.hasOwnProperty.call(STATUS_CONFIG, status)
    ? STATUS_CONFIG[status]
    : FALLBACK_CONFIG

  return (
    <span
      data-testid="status-badge"
      data-status={status}
      style={{
        display: 'inline-block',
        padding: '4px 10px',
        borderRadius: '999px',
        backgroundColor: config.bg,
        color: config.color,
        fontWeight: 600,
        fontSize: '14px',
      }}
    >
      {config.label}
    </span>
  )
}

export default function App() {
  const [batchSize, setBatchSize] = useState(4)
  const renderCountRef = useRef(0)
  renderCountRef.current += 1

  const items = buildStatusBatch(batchSize)

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '24px', maxWidth: '640px' }}>
      <h1>R19-T009: Reusable StatusBadge (Input-Scale Experiment)</h1>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
        <button type="button" data-testid="size-4" onClick={() => setBatchSize(4)}>
          Size 4
        </button>
        <button type="button" data-testid="size-8" onClick={() => setBatchSize(8)}>
          Size 8
        </button>
        <button type="button" data-testid="size-16" onClick={() => setBatchSize(16)}>
          Size 16
        </button>
      </div>

      <p>
        Badge count: <strong data-testid="badge-count">{items.length}</strong> | Render count:{' '}
        <strong data-testid="render-count">{renderCountRef.current}</strong>
      </p>

      <div
        data-testid="badge-grid"
        style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}
      >
        {items.map((item) => (
          <StatusBadge key={item.id} status={item.status} />
        ))}
      </div>
    </main>
  )
}
