# NOVA Frontend — Technical Documentation

> Companion to the project [README.md](./README.md). The README is the pitch; this document is the map —
> how the app is put together, where things live, and how it talks to the backend.

## 1. What this repo is

NOVA ("No-Code Visual Automation") is a low-code/no-code web test-automation platform. This repo is the
**frontend**: a React + TypeScript single-page app that lets QA engineers visually build, run, and inspect
automated browser test "Workflows" without writing code. It talks to a companion service, **NOVA_Backend**,
which owns the real browser sessions, locator storage, and execution engine; the frontend renders a live
**streamed view of that remote browser** over WebSocket and lets the user click elements, capture locators,
and assemble test steps on top of it.

## 2. Tech stack

| Layer | Choice |
|---|---|
| Framework | React 19 + TypeScript, built with Vite 7 |
| UI kit | MUI (Material UI) 7, `@mui/x-date-pickers`, `@emotion/*` |
| Routing | `react-router-dom` v7, `BrowserRouter` |
| HTTP | `axios`, wrapped in a small `ApiClient` (`src/utils/api-client.ts`) |
| Realtime | native WebSocket (`VITE_WS_URL`) for live browser streaming/canvas |
| Charts | `recharts` (dashboard trends) |
| Drag & drop | `@dnd-kit/*` (step/action reordering) |
| Testing | `vitest` + `@testing-library/react` + `jsdom`; Playwright present as a devDependency |
| Notifications | `react-toastify` |
| Dates | `dayjs`, `moment-timezone` |

Path alias: `@` → `src/` (configured in `vite.config.ts` and `tsconfig.app.json`).

## 3. Getting started

```bash
npm install
npm run dev        # local dev server, http://localhost:5173, hits VITE_BASE_URL from .env.local
npm run uat        # dev server pointed at the UAT backend (dev-api.healthrx.co.in)
npm run build      # tsc -b && vite build -> dist/
npm run preview    # serve the production build locally
npm run lint        # eslint .
npm run test        # vitest run (CI mode)
npm run test:watch  # vitest watch mode
```

Local environment variables live in `.env.local` (not committed meaningfully — see `.gitignore`):

```
VITE_BASE_URL=http://localhost:3000
VITE_WS_URL=ws://localhost:3000
```

In the Docker/UAT image these point at the Azure APIM gateway instead
(`https://bfhldevapigw.healthrx.co.in/automation-nova-be-v2` and its `wss://` counterpart — see
`Dockerfile`). The WebSocket route has to go through APIM specifically because it's declared as a
websocket-type API out-of-band in the Azure portal; the normal pipeline tooling can't create it.

## 4. Project structure

```
src/
├── api/            # one file per backend resource — thin axios wrappers via ApiClient
├── assets/
├── components/     # shared & feature UI pieces, grouped by domain
│   ├── browser/        # the live streamed-browser canvas + "add step" modal
│   ├── Dashboard/, TestAction/, TestCase/, TestSuite/, TestReport/, SuiteExecution/
│   ├── layout/          # sidebar, app bar, menu
│   └── common/
├── config/         # routeConfig, menuConfig, and per-domain column/action config objects
├── features/help/  # Help Center — see its own README, summarized below
├── modules/helpTour/ # Setup Guide Tour engine — see its own README, summarized below
├── hooks/
├── layout/         # Layout.tsx — the authenticated app shell (sidebar + content + Help/Tour mounts)
├── pages/          # route-level screens, one folder per domain (mirrors config/routeConfig.tsx)
├── routes/         # AppRoutes.tsx — renders config/routeConfig.tsx, gates protected routes
├── test/           # vitest setup
├── theme/          # MUI theme (blueTheme)
├── types/          # TypeScript contracts, one file per domain, mirroring api/
└── utils/          # api-client.ts and misc helpers
```

### Where things actually live, concretely

- **Routing** is data-driven: `src/config/routeConfig.tsx` is the single source of truth for every path,
  its component, and whether it's `isProtected`. `src/routes/AppRoutes.tsx` just maps over that array and
  redirects unauthenticated users to `/login`.
- **Auth** is a cookie check, not a token store: `AppRoutes.tsx` reads an `Authorization` cookie directly
  off `document.cookie`; `ApiClient` (`src/utils/api-client.ts`) reads the same cookie to set the
  `Authorization: Bearer <token>` header on every request, and hard-redirects to `/login` on a 401.
- **App shell**: `src/App.tsx` picks between a bare `AppRoutes` (for `/login`, `/health`, `/health-check`)
  and the full `Layout` (sidebar + content) for everything else. `src/layout/Layout.tsx` is also where the
  Help Center and Setup Guide Tour providers are mounted — both are intentionally only touched here plus
  one sidebar menu entry each, rather than being wired through every page.
- **Navigation menu**: `src/config/menuConfig.tsx` centralizes sidebar items against a `ROUTES` constant,
  including which items are admin-only (e.g. the `/delta-test` integration page is hidden, not just
  route-guarded, for non-admins).

## 5. Core domain areas

| Area | Route(s) | Purpose |
|---|---|---|
| Dashboard | `/`, `/dashboard` | Workflow totals, pass rate, in-progress/failed counts, execution trend chart (last 7 days), recent executions, squad/team rollups |
| Test Actions | `/test-actions`, `/test-actions/:actionId` | Reusable, atomic browser actions (click, type, assert, API call…) authored against the live streamed browser canvas |
| Workflows (internally "Test Cases") | `/work-flows`, `/work-flows/:testCaseId` | Ordered sequences of Test Actions; the user-facing term is "Workflow", the code/API layer still says `testCase` throughout |
| Test Suites | `/test-suites`, `/test-suites/:suiteId` | Groups of Workflows executed together |
| Suite Execution | `/suite-execution`, `/suite-execution/:suiteId` | Triggers and tracks a suite run; history view per suite |
| Test Reports | `/test-reports`, `/test-reports/:testCaseId` | Pass/fail results and execution detail per run |
| Global Properties | `/global-properties` | Shared variables/environment values referenced by Workflows and Test Actions (search, admin-only clone/delete, environment suggestions) |
| DeltaTest integration | `/delta-test` | Admin-only settings page to configure an external DeltaTest base URL, toggle reporting, and store/rotate a write-only API key |

**Naming note:** the product renamed "Test Case" to "Workflow" in the UI and routing (`/work-flows`), but
the underlying types, API files, and component folders (`testCase.types.ts`, `api/testCase.api.ts`,
`components/TestCase/`) were deliberately left as `TestCase` to avoid a disruptive rename across the
codebase and backend contract. When working in this area, "Workflow" and "Test Case" refer to the same
entity.

## 6. The live browser canvas (`components/browser/browser.tsx`)

This is the most structurally important component: it renders the remote browser session the backend
drives, over a WebSocket (`wsUrl`, default `ws://localhost:3000`), as a canvas the user interacts with
directly. Responsibilities include:

- Connecting/reconnecting the WebSocket and surfacing `connecting | connected | disconnected` status.
- Mapping clicks on the canvas to real coordinates in the remote browser (`CanvasCoordinates`), including
  viewport-size switching between mobile (390×844) and desktop (1366×768) presets.
- **Right-click locator capture**: right-clicking an element in the stream opens `AddActionStepModal` to
  name and save a locator (`api/locator.api.ts`), with duplicate-name detection and a "Replace Existing"
  path.
- **"SFDC Inspector" behavior**: additional handling for inspecting Salesforce Lightning/Aura DOM structure
  when the target page is Salesforce, since standard DOM locators are often unreliable there.
- Driving step-by-step or full test execution against this same canvas (`stepToRun`, `executeTestCase`,
  `executeActionDetails`), reporting per-step/per-action results back up via callbacks
  (`onStepExecuted`, `onActionExecuted`).
- Polling ISE (the backend's browser session/runtime) status via `api/ise.api.ts` (`GET /ise/status`).

## 7. API layer (`src/api/*.api.ts`)

One file per backend resource; each is a thin wrapper around the shared `ApiClient.request()`
(`src/utils/api-client.ts`), which:

- Reads the `Authorization` cookie and attaches it as a Bearer token.
- Defaults `Content-Type: application/json` unless the body is `FormData` (file upload).
- Redirects to `/login` on any `401` response.

| File | Backend resource |
|---|---|
| `login.api.ts` | Authentication |
| `testAction.api.ts` | Test Actions CRUD + execution |
| `testCase.api.ts` | Workflows (Test Cases) CRUD + execution |
| `testSuite.api.ts` | Test Suites CRUD |
| `testReport.api.ts` | Execution reports/results |
| `testApi.api.ts` | Generic API-step testing (request builder used inside a Test Action) |
| `locator.api.ts` | Locator capture/storage from the browser canvas |
| `globalProperties.api.ts` | Shared/global variables |
| `context.api.ts` | Execution/session context |
| `files.api.ts` | File upload/download |
| `ise.api.ts` | Backend browser-runtime ("ISE") status |
| `deltaTest.api.ts` | DeltaTest integration settings (load/save/clear) |

Corresponding TypeScript contracts live 1:1 in `src/types/*.ts`.

## 8. Self-contained feature modules

Two larger pieces of UX were deliberately built as **isolated, self-contained modules** rather than
threaded through existing pages, each with its own README (worth reading directly for details):

### `src/features/help/` — Help Center
A lazy-loaded modal (never changes routing) with search, categorized articles, FAQs, videos, contact
options, and contextual "you are on X" help. Copy lives as data in `content/*.json`, not in components; the
UI calls a `GET /help/*` API first and falls back to the bundled JSON when offline. Entry points are the
"Help" sidebar item and a `?` keyboard shortcut.

### `src/modules/helpTour/` — Setup Guide Tour
Spotlight-style, step-by-step product walkthroughs built in-house (no Joyride/Intro.js/Userflow
dependency). Targets elements via stable `data-guide-id` attributes rather than CSS selectors, so tours
survive restyling. Tour content is data (DB row or bundled fallback) with session-cached resume support
(`services/guideStorage.ts`). Reached from Help Center → "Setup Guide Tour".

Both modules follow the same pattern: isolated folder, "API first → bundled JSON fallback" content loading,
lazy/code-split mounting, and exactly one or two touch-points in the rest of the app (`layout/Layout.tsx`
plus one menu/tile entry).

## 9. Build, deploy & environments

- **Dockerfile**: multi-stage — `node:18-alpine` builds the Vite app with the UAT API/WS URLs baked in as
  build-time env vars, then an `nginx:alpine` stage serves the static `dist/` output.
- **nginx.conf**: SPA fallback (`try_files ... /index.html`), long-lived caching for hashed static assets,
  basic security headers, and unauthenticated `/health` / `/health-check` endpoints used by k8s probes.
  Listens on port `3000`; all nginx temp paths are redirected under `/tmp` so the container can run without
  root.
- **CI/CD** (`azure-pipelines-dev.yaml`): two-stage Azure DevOps pipeline —
  1. **Build**: builds and pushes the Docker image to the `managedcare-acr01` container registry as
     `automation-nova-fe:$(Build.BuildId)`.
  2. **Release**: checks out the separate `eBH/infra` GitOps repo and uses an internal `BFHLReleaseTask@3`
     step to bump `automation/automation-nova/fe/values-uat.yaml`'s `image.tag` and sync the
     `automation-nova-fe` Argo CD application, waiting for the sync to complete.
  Promotion from UAT to PROD happens via the `infra` repo, not this one.

## 10. Testing

- Unit/component tests run under **Vitest** with **jsdom** and React Testing Library
  (`vitest.config.ts`, `src/test/` setup). Run with `npm run test` (CI) or `npm run test:watch` (local).
- Coverage is concentrated in the newer isolated modules — `features/help/__tests__/` (search, contextual
  help, Help Center rendering) and `modules/helpTour/__tests__/` (tour flow) — rather than spread evenly
  across the whole app.
- `playwright` is a devDependency, available for end-to-end/browser-level testing, though no `e2e/` suite
  currently lives in this repo (end-to-end automation of NOVA itself is driven from the NOVA_backend/
  separate automation repos).

## 11. Related repos

- **NOVA_Backend** — the companion service that owns real browser sessions, locator resolution/storage,
  test execution, and the WebSocket streaming endpoint this frontend connects to.
- **infra** (`eBH/infra`) — the GitOps repo holding Helm charts and Argo CD manifests for both
  `automation-nova-fe` and `automation-nova-be`; this is where UAT/PROD image promotion actually happens.
