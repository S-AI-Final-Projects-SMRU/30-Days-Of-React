# R19-T005 Verification Evidence

## Exact Resolved Tool Versions
- Node.js: `v26.14.0`
- npm: `11.21.3`
- `react`: `18.3.1`
- `react-dom`: `18.3.1`
- `vite`: `6.4.6`
- `@vitejs/plugin-react`: `4.7.0`
- `playwright`: `1.66.0` (Chromium headless shell `160.0.8195.19`, playwright build `v1259`)

## Setup & Check Commands
Run from `27_Ref/applied-labs/r19-t005`:
```bash
npm install
npx playwright install chromium
```

Run from the repository root:
```bash
node 27_Ref/applied-labs/r19-t005/check.mjs
```

## Inputs & Expected vs. Actual Results (Two Isolated Runs)

| Step | Input / Action | Expected Result | Actual Result |
| :--- | :--- | :--- | :--- |
| 1 | Open Panel (Run 1 & Run 2) | Focus moves to `note-input` | `activeElement` = `note-input` |
| 2 | Type `"  Deterministic Note  "` | Render count stays unchanged | Render count unchanged |
| 3 | Press `Escape` | Panel closes, focus returns to `open-panel`, not saved | `focus-panel` count = `0`, `activeElement` = `open-panel`, `saved-note` = `(none)` |
| 4 | Reopen, type, click `Save` | Saves `Deterministic Note` with injected `FIXED_CLOCK` (`2026-12-01T10:00:00Z`), focus returns to `open-panel` | Matches in both runs |
| 5 | Compare Run 1 vs. Run 2 snapshots | `assert.deepEqual(run1, run2)` passes | Identical snapshots |
| 6 | Console & page error listeners | 0 `console.error` / `pageerror` events | 0 errors |

## Raw Terminal Log (Passing Run)
```text
$ npm --prefix 27_Ref/applied-labs/r19-t005 ls --depth=0
r19-t005-ref-deterministic-lab@1.0.0 /Users/himani/30-Days-Of-React/27_Ref/applied-labs/r19-t005
├── @vitejs/plugin-react@4.7.0
├── playwright@1.66.0
├── react-dom@18.3.1
├── react@18.3.1
└── vite@6.4.6

$ npx --prefix 27_Ref/applied-labs/r19-t005 playwright --version
Version 1.66.0

$ node 27_Ref/applied-labs/r19-t005/check.mjs
PASS: Two isolated runs agreed 100% with 0 console/page errors.
```
Exit code: `0`
