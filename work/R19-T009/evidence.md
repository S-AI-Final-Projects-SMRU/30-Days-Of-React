# R19-T009 Verification Evidence

## Exact Resolved Tool Versions
- Node.js: `v26.14.0`
- npm: `11.21.3`
- `react`: `18.3.1`
- `react-dom`: `18.3.1`
- `vite`: `6.4.6`
- `@vitejs/plugin-react`: `4.7.0`
- `playwright`: `1.66.0` (Chromium headless shell `160.0.8195.19`, playwright build `v1259`)

## Setup & Check Commands
Run from `04_Day_Components/applied-labs/r19-t009`:
```bash
npm install
npx playwright install chromium
```

Run from the repository root:
```bash
node 04_Day_Components/applied-labs/r19-t009/check.mjs
```

## Inputs & Expected vs. Actual Results

| Step | Input / Action | Expected Result | Actual Result |
| :--- | :--- | :--- | :--- |
| 1 | Bounded size `4` | 4 badges (`Pending`, `Success`, `Error`, `Unknown`) | `badgeCount=4`, `renderCount=1` |
| 2 | Click `Size 8` | 8 badges (2x cycle) | `badgeCount=8`, `renderCount=3` |
| 3 | Click `Size 16` | 16 badges (4x cycle) | `badgeCount=16`, `renderCount=5` |
| 4 | Console & page error listeners | 0 `console.error` / `pageerror` events | 0 errors |

## Raw Terminal Log (Passing Run)
```text
$ npm --prefix 04_Day_Components/applied-labs/r19-t009 ls --depth=0
r19-t009-component-scale-lab@1.0.0 /Users/himani/30-Days-Of-React/04_Day_Components/applied-labs/r19-t009
├── @vitejs/plugin-react@4.7.0
├── playwright@1.66.0
├── react-dom@18.3.1
├── react@18.3.1
└── vite@6.4.6

$ npx --prefix 04_Day_Components/applied-labs/r19-t009 playwright --version
Version 1.66.0

$ node 04_Day_Components/applied-labs/r19-t009/check.mjs
SCALE size=4: badgeCount=4, renderCount=1
SCALE size=8: badgeCount=8, renderCount=3
SCALE size=16: badgeCount=16, renderCount=5
PASS: All 3 bounded input-scale assertions passed with 0 console/page errors.
```
Exit code: `0`
