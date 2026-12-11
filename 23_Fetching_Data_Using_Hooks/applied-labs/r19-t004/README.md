# R19-T004: Fetch-Hook Cancellation (State/Invariant Lab)

## Goal
Build `useCancellableFetch(resourceKey, fetcher)` for an injected asynchronous data source with explicit cancellation and stale-response protection.

## State Invariant
1. **Immediate reset on key change:** Whenever `resourceKey` changes, `loading` resets to `true`, `data` resets to `null`, and `error` resets to `null`.
2. **Stale-response isolation:** Any response or error from a cancelled/aborted request for a previous key is ignored—displayed `data` or `error` only ever corresponds to the active `resourceKey`.

## Setup & Run
From `23_Fetching_Data_Using_Hooks/applied-labs/r19-t004`:
```bash
npm install
npx playwright install chromium
```

Run the automated check from the repository root:
```bash
node 23_Fetching_Data_Using_Hooks/applied-labs/r19-t004/check.mjs
```
