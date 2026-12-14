import React from 'react'

export const DEFAULT_RECORDS = Object.freeze([
  Object.freeze({ id: 1, label: 'Order 1', amount: 10, paid: true }),
  Object.freeze({ id: 2, label: 'Order 2', amount: 20, paid: false }),
  Object.freeze({ id: 3, label: 'Order 3', amount: 5, paid: true }),
])

/**
 * Pure derivation: filters paid records and sums their amounts
 * without mutating the supplied input array.
 */
export function derivePaidSummary(records) {
  const paidRecords = records.filter((record) => record.paid === true)
  const paidTotal = paidRecords.reduce((sum, record) => sum + record.amount, 0)
  return {
    paidRecords,
    paidTotal,
    inputCount: records.length,
  }
}

export function PaidTotalSummary({ records = DEFAULT_RECORDS }) {
  const { paidRecords, paidTotal, inputCount } = derivePaidSummary(records)

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '24px', maxWidth: '560px' }}>
      <h1>R19-T007: JavaScript Data Derivation</h1>

      <section style={{ marginBottom: '12px' }}>
        <h2>1. Input Records (Unchanged)</h2>
        <p>
          Input count: <strong data-testid="input-count">{inputCount}</strong>
        </p>
        <ul data-testid="input-list">
          {records.map((r) => (
            <li key={r.id}>
              {r.label}: {r.amount} ({r.paid ? 'paid' : 'unpaid'})
            </li>
          ))}
        </ul>
      </section>

      <section style={{ marginBottom: '12px' }}>
        <h2>2. Intermediate Filtered Paid Records</h2>
        <ul data-testid="intermediate-paid">
          {paidRecords.map((r) => (
            <li key={r.id}>
              {r.label}: {r.amount}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>3. Derived Output</h2>
        <p>
          Paid Total: <strong data-testid="paid-total">{paidTotal}</strong>
        </p>
      </section>
    </main>
  )
}

export default function App() {
  return <PaidTotalSummary records={DEFAULT_RECORDS} />
}
