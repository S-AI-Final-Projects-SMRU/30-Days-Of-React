# R19-T007: JavaScript Data Derivation (Executable Lesson Example)

## Goal
Derive a filtered total from props without mutating the supplied records: paid amounts `10` and `5` plus unpaid `20` display `15`, and the input array remains unchanged.

## Worked Explanation (Input → Intermediate State → Output)
1. **Input (`records`):**
   `[{ id: 1, amount: 10, paid: true }, { id: 2, amount: 20, paid: false }, { id: 3, amount: 5, paid: true }]`
2. **Intermediate State (`records.filter(r => r.paid === true)`):**
   Creates a *new* array containing only paid items: `[{ id: 1, amount: 10, paid: true }, { id: 3, amount: 5, paid: true }]` (the original `records` array is never mutated).
3. **Output (`paidRecords.reduce((sum, r) => sum + r.amount, 0)`):**
   Sums `10 + 5` to produce `15`, while `records.length` stays `3` with all original items intact.

## Setup & Run
From `02_Day_Introduction_to_React/applied-labs/r19-t007`:
```bash
npm install
npx playwright install chromium
```

Run the automated check from the repository root:
```bash
node 02_Day_Introduction_to_React/applied-labs/r19-t007/check.mjs
```
