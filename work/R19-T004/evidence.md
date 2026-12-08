# R19-T004 Verification Evidence

## Exact Resolved Tool Versions
- Node.js: `v26.14.0`
- npm: `11.21.3`
- `react`: `18.3.1`
- `react-dom`: `18.3.1`
- `vite`: `6.4.6`
- `@vitejs/plugin-react`: `4.7.0`
- `playwright`: `1.65.2` (Chromium headless shell `159.0.8154.6`, playwright build `v1255`)

## Setup & Check Commands
Run from `23_Fetching_Data_Using_Hooks/applied-labs/r19-t004`:
```bash
npm install
npx playwright install chromium
```

Run from the repository root:
```bash
node 23_Fetching_Data_Using_Hooks/applied-labs/r19-t004/check.mjs
```

## Inputs & Expected vs. Actual Results

| Step | Input / Action | Expected Result | Actual Result |
| :--- | :--- | :--- | :--- |
| 1 | Initial load (`Key A`) | `loading=true`, `data=none`, `error=none` | `loading=true`, `data=none`, `error=none` |
| 2 | Click `Select Key B` before `A` resolves | `A` aborted; `B` has `loading=true`, `data=none`, `error=none` | `loading=true`, `data=none`, `error=none` |
| 3 | Resolve active `Key B` request | `loading=false`, `data=Bravo Result (B)`, `error=none` | `loading=false`, `data=Bravo Result (B)`, `error=none` |
| 4 | Resolve late/cancelled `Key A` request | Ignored; `B` remains (`Bravo Result (B)`) | `loading=false`, `data=Bravo Result (B)`, `error=none` |
| 5 | Click `Select Key C` | `loading` resets to `true`, `data=none`, `error=none` | `loading=true`, `data=none`, `error=none` |
| 6 | Reject `Key C` request | `loading=false`, `data=none`, `error=Failed to load C` | `loading=false`, `data=none`, `error=Failed to load C` |
| 7 | Click `Select Key A`, then resolve `A` | Error resets immediately on switch; resolving sets `Alpha Result (A)`, `loading=false` | `loading=true, error=none` -> `Alpha Result (A), loading=false` |
| 8 | Console & page error listeners | 0 `console.error` / `pageerror` events | 0 errors |

## Raw Terminal Log (Passing Run)
```text
$ npm --prefix 23_Fetching_Data_Using_Hooks/applied-labs/r19-t004 ls --depth=0
r19-t004-fetch-cancellation-lab@1.0.0 /Users/himani/30-Days-Of-React/23_Fetching_Data_Using_Hooks/applied-labs/r19-t004
├── @vitejs/plugin-react@4.7.0
├── playwright@1.65.2
├── react-dom@18.3.1
├── react@18.3.1
└── vite@6.4.6

$ npx --prefix 23_Fetching_Data_Using_Hooks/applied-labs/r19-t004 playwright --version
Version 1.65.2

$ node 23_Fetching_Data_Using_Hooks/applied-labs/r19-t004/check.mjs
PASS: All 7 fetch-cancellation & state-invariant assertions passed with 0 console/page errors.
```
Exit code: `0`
