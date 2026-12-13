# R19-T010: Lifecycle Request Cleanup (Regression-Focused Lab)

## Goal
Handle an injected delayed request with an uncontrolled input and prevent stale results after parameter changes or component unmount:
1. A slow response for `A` cannot overwrite a newer response for `B`.
2. No state update occurs after the panel unmounts.

## Decisive Condition & Mutant Check
In `example.jsx`:
```js
if (!cancelled && isMountedRef.current) {
  setResult(value)
  onResultApplied(query, value)
}
```
Replacing that single line with `if (true) {` (temporary mutant) causes `check.mjs` to fail on both stale overwrite (`A` overwrites `B`) and post-unmount state update (`state-update-count` increments after unmount).

## Setup & Run
From `13_Day_Controlled_Versus_Uncontrolled_Input/applied-labs/r19-t010`:
```bash
npm install
npx playwright install chromium
```

Run the automated check from the repository root:
```bash
node 13_Day_Controlled_Versus_Uncontrolled_Input/applied-labs/r19-t010/check.mjs
```
