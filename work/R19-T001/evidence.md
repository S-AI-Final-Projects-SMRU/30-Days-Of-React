# R19-T001 Verification Evidence

## Exact Resolved Tool Versions
- Node.js: `v26.14.0`
- npm: `11.21.3`
- `react`: `18.3.1`
- `react-dom`: `18.3.1`
- `vite`: `6.4.6`
- `@vitejs/plugin-react`: `4.7.0`
- `playwright`: `1.65.2` (Chromium headless shell `159.0.8154.6`, playwright build `v1255`)

## Check Command
```bash
node 25_Custom_Hooks/applied-labs/r19-t001/check.mjs
```

## Inputs & Expected vs. Actual Results

| Step | Input / Action | Expected Result | Actual Result |
| :--- | :--- | :--- | :--- |
| 1 | Initial page load (`Panel A` initial `false`, `Panel B` initial `true`) | Panel A = `OFF`, Panel B = `ON` | Panel A = `OFF`, Panel B = `ON` |
| 2 | Click `Toggle` on Panel A | Panel A = `ON`, Panel B = `ON` (unchanged) | Panel A = `ON`, Panel B = `ON` |
| 3 | Click `Toggle` on Panel A again | Panel A = `OFF`, Panel B = `ON` (unchanged) | Panel A = `OFF`, Panel B = `ON` |
| 4 | Click `Set True` on Panel A twice | Panel A = `ON` (idempotent) | Panel A = `ON` |
| 5 | Click `Set False` on Panel B | Panel B = `OFF`, Panel A = `ON` (unchanged) | Panel B = `OFF`, Panel A = `ON` |
| 6 | Click `Reset` on Panel A and Panel B | Panel A = `OFF`, Panel B = `ON` | Panel A = `OFF`, Panel B = `ON` |
| 7 | Console & page error listeners | 0 `console.error` / `pageerror` events | 0 errors |

## Raw Terminal Log (Passing Run)
```text
$ npm --prefix 25_Custom_Hooks/applied-labs/r19-t001 ls --depth=0
r19-t001-usetoggle-lab@1.0.0 /Users/himani/30-Days-Of-React/25_Custom_Hooks/applied-labs/r19-t001
├── @vitejs/plugin-react@4.7.0
├── playwright@1.65.2
├── react-dom@18.3.1
├── react@18.3.1
└── vite@6.4.6

$ node 25_Custom_Hooks/applied-labs/r19-t001/check.mjs
PASS: All 6 useToggle assertions passed with 0 console/page errors.
```
Exit code: `0`
