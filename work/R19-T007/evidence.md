# R19-T007 Verification Evidence

## Exact Resolved Tool Versions
- Node.js: `v26.14.0`
- npm: `11.21.3`
- `react`: `18.3.1`
- `react-dom`: `18.3.1`
- `vite`: `6.4.6`
- `@vitejs/plugin-react`: `4.7.0`
- `playwright`: `1.66.0` (Chromium headless shell `160.0.8195.19`, playwright build `v1259`)

## Setup & Check Commands
Run from `02_Day_Introduction_to_React/applied-labs/r19-t007`:
```bash
npm install
npx playwright install chromium
```

Run from the repository root:
```bash
node 02_Day_Introduction_to_React/applied-labs/r19-t007/check.mjs
```

## Inputs & Expected vs. Actual Results

| Step | Input / Action | Expected Result | Actual Result |
| :--- | :--- | :--- | :--- |
| 1 | Frozen input records (`10` paid, `20` unpaid, `5` paid) | Input count = `3`, all 3 original items remain unchanged | Input count = `3`, all 3 items intact |
| 2 | Intermediate `filter(r => r.paid === true)` | Only paid items (`Order 1: 10`, `Order 3: 5`) | `['Order 1: 10', 'Order 3: 5']` |
| 3 | Derived output `reduce` sum | Displays `15` | `15` |
| 4 | Console & page error listeners | 0 `console.error` / `pageerror` events | 0 errors |

## Raw Terminal Log (Passing Run)
```text
$ npm --prefix 02_Day_Introduction_to_React/applied-labs/r19-t007 ls --depth=0
r19-t007-data-derivation-lab@1.0.0 /Users/himani/30-Days-Of-React/02_Day_Introduction_to_React/applied-labs/r19-t007
├── @vitejs/plugin-react@4.7.0
├── playwright@1.66.0
├── react-dom@18.3.1
├── react@18.3.1
└── vite@6.4.6

$ npx --prefix 02_Day_Introduction_to_React/applied-labs/r19-t007 playwright --version
Version 1.66.0

$ node 02_Day_Introduction_to_React/applied-labs/r19-t007/check.mjs
PASS: All 3 data-derivation & immutability assertions passed with 0 console/page errors.
```
Exit code: `0`
