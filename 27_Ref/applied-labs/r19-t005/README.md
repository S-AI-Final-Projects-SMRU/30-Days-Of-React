# R19-T005: Ref Focus Management (Deterministic Fixture Lab)

## Goal
Use `useRef` to focus a labelled input when a dialog-like panel opens, restore focus to the trigger when closed, avoid re-renders on normal typing, and inject deterministic `clock` and `storage` fixtures so two isolated runs produce identical results.

## Deterministic Fixtures
- `clock`: Defaults to `FIXED_CLOCK` (`() => '2026-12-01T10:00:00Z'`), avoiding wall-clock nondeterminism.
- `storage`: Defaults to `createMemoryStorage()`, an isolated in-memory key-value fixture so runs do not leak state across sessions.

## Setup & Run
From `27_Ref/applied-labs/r19-t005`:
```bash
npm install
npx playwright install chromium
```

Run the automated check from the repository root:
```bash
node 27_Ref/applied-labs/r19-t005/check.mjs
```
