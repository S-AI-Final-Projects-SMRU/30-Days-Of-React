# R19-T008 Verification Evidence

## Exact Resolved Tool Versions
- Node.js: `v26.14.0`
- npm: `11.21.3`
- `react`: `18.3.1`
- `react-dom`: `18.3.1`
- `vite`: `6.4.6`
- `@vitejs/plugin-react`: `4.7.0`
- `playwright`: `1.66.0` (Chromium headless shell `160.0.8195.19`, playwright build `v1259`)

## Setup & Check Commands
Run from `30_conclusions/applied-labs/r19-t008`:
```bash
npm install
npx playwright install chromium
```

Run from the repository root:
```bash
node 30_conclusions/applied-labs/r19-t008/check.mjs
```

## Inputs & Expected vs. Actual Results

| Step | Input / Action | Expected Result | Actual Result |
| :--- | :--- | :--- | :--- |
| 1 | Initial load | Empty state (`No tasks match the current filter.`) | Empty state displayed |
| 2 | Submit blank task (`"   "`) | Rejected with `Task title cannot be blank.`, 0 tasks added | Alert shown, 0 tasks |
| 3 | Submit `"Write unit tests"` (recovery) | Error clears, status `Added task: Write unit tests`, 1 task | Error cleared, task added |
| 4 | Submit `"Review PR"` | 2 tasks in list | 2 tasks in list |
| 5 | Complete task #1, filter `Completed` | Exactly 1 task remains (`Write unit tests`) | `['Write unit tests']` |
| 6 | Filter `Active` | Only `Review PR` remains | `['Review PR']` |
| 7 | Console & page error listeners | 0 `console.error` / `pageerror` events | 0 errors |

## Raw Terminal Log (Passing Run)
```text
$ npm --prefix 30_conclusions/applied-labs/r19-t008 ls --depth=0
r19-t008-capstone-task-board-lab@1.0.0 /Users/himani/30-Days-Of-React/30_conclusions/applied-labs/r19-t008
├── @vitejs/plugin-react@4.7.0
├── playwright@1.66.0
├── react-dom@18.3.1
├── react@18.3.1
└── vite@6.4.6

$ npx --prefix 30_conclusions/applied-labs/r19-t008 playwright --version
Version 1.66.0

$ node 30_conclusions/applied-labs/r19-t008/check.mjs
PASS: All 6 task-board & failure-recovery assertions passed with 0 console/page errors.
```
Exit code: `0`
