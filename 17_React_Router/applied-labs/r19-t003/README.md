# R19-T003: React Router Reference Comparison Lab

## Goal
Implement local `Home`, `Detail`, and `Not found` routes with accessible `<Link>` elements using `react-router-dom`, and compare actual browser navigation against an independent expected-result reference table.

## Expected-Result Reference Table

| Path | Expected View | Expected Heading (`view-title`) |
| :--- | :--- | :--- |
| `/` | `home-view` | `Home` |
| `/topics/hooks` | `detail-view` | `React Hooks` |
| `/topics/router` | `detail-view` | `React Router` |
| `/topics/context` | `detail-view` | `React Context` |
| `/topics/unknown-id` | `not-found-view` | `Not found` |
| `/no-such-route` | `not-found-view` | `Not found` |

Browser **Back** after navigating `/` → `/topics/hooks` → `/topics/unknown-id` must restore `/topics/hooks` (`React Hooks`) and then `/` (`Home`).

## Setup & Run
From this directory (`17_React_Router/applied-labs/r19-t003`):
```bash
npm install
npx playwright install chromium
```

Run the automated check from the repository root:
```bash
node 17_React_Router/applied-labs/r19-t003/check.mjs
```
