# R19-T001: `useToggle` Custom Hook Applied Lab

## Goal
Implement a reusable `useToggle(initialValue)` custom hook with a stable interface (`value`, `toggle`, `setTrue`, `setFalse`, `reset`) and use it in two independent panels (`Panel A` and `Panel B`).

## Files
- `example.jsx`: Defines `useToggle` and renders `Panel A` (starts `false` / `OFF`) and `Panel B` (starts `true` / `ON`).
- `check.mjs`: Playwright verification script that launches the local Vite dev server, runs assertions against both panels, and verifies zero console/page errors.

## Setup & Run
From this directory (`25_Custom_Hooks/applied-labs/r19-t001`):
```bash
npm install
npx playwright install chromium
```

Run the automated check from the repository root:
```bash
node 25_Custom_Hooks/applied-labs/r19-t001/check.mjs
```

## Expected Behavior
- Initial state: Panel A is `OFF`, Panel B is `ON`.
- Toggling Panel A changes Panel A (`OFF` <-> `ON`) and leaves Panel B unchanged.
- `Set True` / `Set False` explicitly set the panel's state.
- `Reset` restores each panel to its own `initialValue` (`OFF` for A, `ON` for B).
