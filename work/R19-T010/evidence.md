# R19-T010 Verification Evidence

## Exact Resolved Tool Versions
- Node.js: `v26.14.0`
- npm: `11.21.3`
- `react`: `18.3.1`
- `react-dom`: `18.3.1`
- `vite`: `6.4.6`
- `@vitejs/plugin-react`: `4.7.0`
- `playwright`: `1.66.0` (Chromium headless shell `160.0.8195.19`, playwright build `v1259`)

## Setup & Check Commands
Run from `13_Day_Controlled_Versus_Uncontrolled_Input/applied-labs/r19-t010`:
```bash
npm install
npx playwright install chromium
```

Run from the repository root:
```bash
node 13_Day_Controlled_Versus_Uncontrolled_Input/applied-labs/r19-t010/check.mjs
```

## Inputs & Expected vs. Actual Results

| Step | Input / Action | Expected Result | Actual Result |
| :--- | :--- | :--- | :--- |
| 1 | Initial load (`query=A`) | `active-query=A`, `displayed-result=loading` | `A`, `loading` |
| 2 | Fill uncontrolled input `B`, click `Load Query` | `active-query=B` | `B` |
| 3 | Resolve `B` | `displayed-result=Result for B (Bravo)`, `state-update-count=1` | Matches |
| 4 | Resolve slow `A` | Ignored; `Result for B (Bravo)` remains, `state-update-count=1` | Matches |
| 5 | Load `C`, click `Unmount Panel`, resolve `C` | Panel unmounted; `state-update-count` stays `1` | `1` (0 post-unmount updates) |
| 6 | Console & page error listeners | 0 `console.error` / `pageerror` events | 0 errors |

## Temporary One-Line Mutant Verification
Mutated line 26 of `example.jsx` from `if (!cancelled && isMountedRef.current) {` to `if (true) {` and ran `check.mjs`:
```text
FAIL: AssertionError [ERR_ASSERTION]: Slow response for A must not overwrite newer response for B
+ actual - expected

+ 'Result for A (Alpha)'
- 'Result for B (Bravo)'
```
Exit code: `1` (mutant caught and reverted).

## Raw Terminal Log (Passing Run on Restored Code)
```text
$ npm --prefix 13_Day_Controlled_Versus_Uncontrolled_Input/applied-labs/r19-t010 ls --depth=0
r19-t010-lifecycle-cleanup-lab@1.0.0 /Users/himani/30-Days-Of-React/13_Day_Controlled_Versus_Uncontrolled_Input/applied-labs/r19-t010
├── @vitejs/plugin-react@4.7.0
├── playwright@1.66.0
├── react-dom@18.3.1
├── react@18.3.1
└── vite@6.4.6

$ npx --prefix 13_Day_Controlled_Versus_Uncontrolled_Input/applied-labs/r19-t010 playwright --version
Version 1.66.0

$ node 13_Day_Controlled_Versus_Uncontrolled_Input/applied-labs/r19-t010/check.mjs
PASS: All 5 lifecycle cleanup & regression assertions passed with 0 console/page errors.
```
Exit code: `0`
