# R19-T002: Ref Focus Management (Boundary-Focused Lab)

## Goal
Use `useRef` to manage focus across a dialog-like panel without causing unnecessary re-renders during typing, and handle empty/whitespace-only boundary inputs cleanly.

## Boundary Conditions Covered
1. **Initial mount vs. close transition:** `wasOpenRef` ensures closing restores focus to the trigger button (`triggerRef`) only when transitioning from open to closed, never stealing focus on initial page load.
2. **Null ref guard:** Optional chaining (`?.focus()`) prevents runtime errors if a ref is `null` before mount or after unmount.
3. **Empty / whitespace-only input:** Submitting `""` or `"   "` is rejected with an inline alert (`Please enter a non-empty note.`), keeps the panel open, and re-focuses `inputRef`.
4. **No re-renders while typing:** The input is uncontrolled via `inputRef`, so typing characters does not increment the React render count.

## Setup & Run
From this directory (`27_Ref/applied-labs/r19-t002`):
```bash
npm install
npx playwright install chromium
```

Run the automated check from the repository root:
```bash
node 27_Ref/applied-labs/r19-t002/check.mjs
```
