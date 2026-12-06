# R19-T002 Verification Evidence

## Tool Versions
- Node.js: `v26.14.0`
- npm: `11.21.3`
- React / ReactDOM: `^18.3.1`
- Vite: `^6.0.7` (`@vitejs/plugin-react`: `^4.3.4`)
- Playwright: `^1.49.1` (Chromium headless shell)

## Check Command
```bash
node 27_Ref/applied-labs/r19-t002/check.mjs
```

## Inputs & Expected vs. Actual Results

| Step | Input / Action | Expected Result | Actual Result |
| :--- | :--- | :--- | :--- |
| 1 | Initial page load | Panel closed; focus not stolen by `open-panel` | Panel closed; `activeElement` != `open-panel` |
| 2 | Click `Open Panel` | Panel opens; focus moves to `note-input` | Panel open; `activeElement` = `note-input` |
| 3 | Type `"   "` into `note-input` | Render count stays unchanged (no re-renders) | Render count unchanged |
| 4 | Click `Save` with whitespace-only input | Rejected (`Please enter a non-empty note.`), panel stays open, not saved, focus stays on `note-input` | Validation alert shown, panel open, saved = `(none)`, `activeElement` = `note-input` |
| 5 | Click `Close` | Panel closes; focus restored to `open-panel` | Panel closed; `activeElement` = `open-panel` |
| 6 | Reopen, type `"  Remember useRef  "`, click `Save` | No re-render while typing; saves trimmed `"Remember useRef"`, closes panel, restores focus to `open-panel` | Render count unchanged while typing; saved = `Remember useRef`, panel closed, `activeElement` = `open-panel` |
| 7 | Console & page error listeners | 0 `console.error` / `pageerror` events | 0 errors |

## Command Output
```text
PASS: All 6 ref focus & boundary assertions passed with 0 console/page errors.
```
Exit code: `0`
