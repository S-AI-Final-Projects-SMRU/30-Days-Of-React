# R19-T002 Verification Evidence

## Runtime and Resolved Dependency Versions

Runtime versions recorded on the contributor's Mac:
- Node.js: `v26.14.0`
- npm: `11.21.3`

Exact package versions resolved in the committed `package-lock.json`:
- React: `18.3.1`
- React DOM: `18.3.1`
- Vite: `6.4.6`
- @vitejs/plugin-react: `4.7.0`
- Playwright: `1.65.2`

These are lockfile-resolved package versions, not the semver ranges in `package.json`. To independently verify the installed versions after setup, run `npm ls --depth=0` and `npx playwright --version` from `27_Ref/applied-labs/r19-t002`.

Chromium is installed using the Playwright version pinned by the lockfile:
`npx playwright install chromium`.

## Setup and Check Commands

Run from `27_Ref/applied-labs/r19-t002`:

```bash
npm install
npx playwright install chromium
```

Run the automated check from the repository root:

```bash
node 27_Ref/applied-labs/r19-t002/check.mjs
```

If Playwright is missing, the check now exits with a clear installation instruction instead of an unresolved-module stack trace.

## Inputs and Expected Results

| Step | Input / Action | Expected result |
| :--- | :--- | :--- |
| 1 | Initial page load | Panel is closed; focus is not stolen by the trigger |
| 2 | Click Open Panel | Panel opens and focus moves to the labelled input |
| 3 | Submit an empty input | Validation appears; panel remains open; nothing is saved; input retains focus |
| 4 | Type whitespace-only input | Typing does not trigger a React re-render |
| 5 | Submit whitespace-only input | Validation appears; panel remains open; nothing is saved; input retains focus |
| 6 | Click Close | Panel closes and focus returns to the trigger |
| 7 | Reopen and press Escape | Panel closes and focus returns to the trigger |
| 8 | Submit `  Remember useRef  ` | Saved value is trimmed to `Remember useRef`; panel closes; focus returns to trigger |
| 9 | Console and page errors | No `console.error` or `pageerror` events |

## Verification Status

The previous recorded run passed the original six focus and boundary assertion groups. The Escape-key and explicit empty-input assertions have now been added.

**A fresh local run of the updated script is still required.** Do not treat the previous PASS output as evidence that these newly added checks have already run.

After running the updated command, append the actual terminal output and exit code here.
