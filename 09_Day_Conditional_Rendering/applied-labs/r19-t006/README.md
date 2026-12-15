# R19-T006: Conditional Display (Refactored Applied Example)

## Goal
Render `loading`, `empty`, `success`, and `error` views from explicit state so each state displays **exactly one** corresponding message or result list.

## Refactor Summary
- **Before:** Conditional `if/else` view branches lived inline inside `App` alongside state-selection buttons.
- **After (Extracted Responsibility):** Extracted `StatusView({ status, items, errorMessage })` as a focused presentational component whose sole responsibility is rendering the single view matching the explicit state, while `App` manages only state selection. The observable behavior contract is unchanged.

## Setup & Run
From `09_Day_Conditional_Rendering/applied-labs/r19-t006`:
```bash
npm install
npx playwright install chromium
```

Run the automated check from the repository root:
```bash
node 09_Day_Conditional_Rendering/applied-labs/r19-t006/check.mjs
```
