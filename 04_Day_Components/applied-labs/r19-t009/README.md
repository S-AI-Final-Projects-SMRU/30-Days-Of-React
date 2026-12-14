# R19-T009: Reusable `StatusBadge` (Input-Scale Experiment)

## Goal
Render the same reusable `StatusBadge` component for `pending`, `success`, and `error` states (with an explicit `Unknown` fallback for unrecognized statuses) across three bounded input sizes (`4`, `8`, and `16`), asserting correctness and reporting render/badge counts rather than speed thresholds.

## Setup & Run
From `04_Day_Components/applied-labs/r19-t009`:
```bash
npm install
npx playwright install chromium
```

Run the automated check from the repository root:
```bash
node 04_Day_Components/applied-labs/r19-t009/check.mjs
```
