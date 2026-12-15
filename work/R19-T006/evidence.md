# R19-T006 Verification Evidence

## Exact Resolved Tool Versions
- Node.js: `v26.14.0`
- npm: `11.21.3`
- `react`: `18.3.1`
- `react-dom`: `18.3.1`
- `vite`: `6.4.6`
- `@vitejs/plugin-react`: `4.7.0`
- `playwright`: `1.66.0` (Chromium headless shell `160.0.8195.19`, playwright build `v1259`)

## Setup & Check Commands
Run from `09_Day_Conditional_Rendering/applied-labs/r19-t006`:
```bash
npm install
npx playwright install chromium
```

Run from the repository root:
```bash
node 09_Day_Conditional_Rendering/applied-labs/r19-t006/check.mjs
```

## Inputs & Expected vs. Actual Results

| Step | Input / Action | Expected Result | Actual Result |
| :--- | :--- | :--- | :--- |
| 1 | Initial load (`loading`) | Only `loading-view` renders (`Loading items...`) | `loading-view` count=1, others=0 |
| 2 | Click `Empty` | Only `empty-view` renders (`No items available.`) | `empty-view` count=1, others=0 |
| 3 | Click `Success` | Only `success-view` renders (`['Components', 'Props', 'Conditional Rendering']`) | `success-view` count=1, others=0 |
| 4 | Click `Error` | Only `error-view` renders (`Failed to load local items.`) | `error-view` count=1, others=0 |
| 5 | Click `Loading` | Restores `loading-view` exclusively | `loading-view` count=1, others=0 |
| 6 | Console & page error listeners | 0 `console.error` / `pageerror` events | 0 errors |

## Raw Terminal Log (Passing Run)
```text
$ npm --prefix 09_Day_Conditional_Rendering/applied-labs/r19-t006 ls --depth=0
r19-t006-conditional-display-lab@1.0.0 /Users/himani/30-Days-Of-React/09_Day_Conditional_Rendering/applied-labs/r19-t006
├── @vitejs/plugin-react@4.7.0
├── playwright@1.66.0
├── react-dom@18.3.1
├── react@18.3.1
└── vite@6.4.6

$ npx --prefix 09_Day_Conditional_Rendering/applied-labs/r19-t006 playwright --version
Version 1.66.0

$ node 09_Day_Conditional_Rendering/applied-labs/r19-t006/check.mjs
PASS: All 5 conditional-display exclusivity assertions passed with 0 console/page errors.
```
Exit code: `0`
