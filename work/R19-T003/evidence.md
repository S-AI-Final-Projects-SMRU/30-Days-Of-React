# R19-T003 Verification Evidence

## Exact Resolved Tool Versions
- Node.js: `v26.14.0`
- npm: `11.21.3`
- `react`: `18.3.1`
- `react-dom`: `18.3.1`
- `react-router-dom`: `6.30.6`
- `vite`: `6.4.6`
- `@vitejs/plugin-react`: `4.7.0`
- `playwright`: `1.65.2` (Chromium headless shell `159.0.8154.6`, playwright build `v1255`)

## Setup & Check Commands
Run from `17_React_Router/applied-labs/r19-t003`:
```bash
npm install
npx playwright install chromium
```

Run from the repository root:
```bash
node 17_React_Router/applied-labs/r19-t003/check.mjs
```

## Inputs & Expected vs. Actual Results (Compared Against `referenceResolve`)

| Step | Input / Action | Expected Result | Actual Result |
| :--- | :--- | :--- | :--- |
| 1 | Load `/` | `home-view`, title `Home` | `home-view`, title `Home` |
| 2 | Click `link-hooks` (`/topics/hooks`) | `detail-view`, title `React Hooks` | `detail-view`, title `React Hooks` |
| 3 | Click `nav-unknown` (`/topics/unknown-id`) | `not-found-view`, title `Not found` | `not-found-view`, title `Not found` |
| 4 | Browser `goBack()` | Restores `/topics/hooks`, `detail-view`, title `React Hooks` | `/topics/hooks`, `detail-view`, title `React Hooks` |
| 5 | Browser `goBack()` again | Restores `/`, `home-view`, title `Home` | `/`, `home-view`, title `Home` |
| 6 | Direct load `/topics/context` and `/no-such-route` | `/topics/context` -> `React Context`; `/no-such-route` -> `Not found` | Matches reference implementation |
| 7 | Console & page error listeners | 0 `console.error` / `pageerror` events | 0 errors |

## Raw Terminal Log (Passing Run)
```text
$ npm --prefix 17_React_Router/applied-labs/r19-t003 ls --depth=0
r19-t003-router-reference-lab@1.0.0 /Users/himani/30-Days-Of-React/17_React_Router/applied-labs/r19-t003
├── @vitejs/plugin-react@4.7.0
├── playwright@1.65.2
├── react-dom@18.3.1
├── react-router-dom@6.30.6
├── react@18.3.1
└── vite@6.4.6

$ npx --prefix 17_React_Router/applied-labs/r19-t003 playwright --version
Version 1.65.2

$ node 17_React_Router/applied-labs/r19-t003/check.mjs
PASS: All 6 route & reference-comparison assertions passed with 0 console/page errors.
```
Exit code: `0`
