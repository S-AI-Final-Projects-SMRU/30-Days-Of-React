# R19-T008: Capstone Task Board (Failure-and-Recovery Lab)

## Goal
Build a fixture-backed task board with add, complete, and filter actions plus accessible feedback (`role="alert"` and `role="status"`). Reject blank tasks, then recover cleanly on the next valid input without restarting the app.

## Setup & Run
From `30_conclusions/applied-labs/r19-t008`:
```bash
npm install
npx playwright install chromium
```

Run the automated check from the repository root:
```bash
node 30_conclusions/applied-labs/r19-t008/check.mjs
```
