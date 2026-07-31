# Setup Guide Tour

Small, contextual, interactive walkthroughs ("teach one feature in 30–60s") built into NOVA — our own
implementation, no third-party onboarding library (Joyride / Intro.js / Userflow). Reached from the
**Help Center → Setup Guide Tour** tile.

Each step **darkens the screen**, **spotlights one element**, shows a **tooltip** (title, description,
`Step X of Y`, progress bar, Back / Next / Skip / Finish), then moves to the next element — auto-scrolling
and auto-placing the tooltip based on viewport space.

---

## Design principles

- **Isolated module.** Everything lives under `src/modules/helpTour/`. The only touch-points outside are
  three: the provider + root mounted in `layout/Layout.tsx`, the tile in the Help Center's `HelpHome`,
  and `data-guide-id` attributes on the elements tours point at.
- **Targets by `data-guide-id`, never CSS selectors.** Robust to restyling/refactors; the backend JSON
  references these stable ids.
- **Content is data.** Adding a tour = a DB row (or bundled entry) + `data-guide-id`s on the elements.
  No engine change. Mirrors the Help Center's "API first, bundled fallback, cache per session" model.
- **Lazy + cheap.** The whole tour UI is code-split (`GuideTourRoot` → `React.lazy`) and only the
  *selected* tour's step JSON is ever downloaded.

---

## Folder structure

```
Frontend  src/modules/helpTour/
├── index.ts                      # public surface: GuideTourProvider, useGuideTour, GuideTourRoot
├── types/guide.ts                # all TS contracts (mirror the backend interfaces)
├── services/
│   ├── guide.service.ts          # /help-tour API + bundled fallback + session cache
│   └── guideStorage.ts           # localStorage resume persistence (defensive)
├── data/bundledTours.ts          # offline fallback tours (dynamic import → own chunk)
├── context/GuideTourProvider.tsx # single source of truth: list, active tour, phase, side effects
├── hooks/
│   ├── useGuideTour.ts           # consumer hook (throws outside provider)
│   └── useGuidePositioning.ts    # find target → scroll → measure → resolve placement
└── components/
    ├── GuidePortal.tsx           # portal to <body>
    ├── GuideBackdrop.tsx         # click-blocker + fade (click-outside disabled)
    ├── GuideHighlight.tsx        # animated spotlight ring (box-shadow cut-out)
    ├── GuideArrow.tsx            # tooltip → target pointer
    ├── GuideProgress.tsx         # "Step X of Y" + progress bar
    ├── GuideControls.tsx         # Back / Next|Finish / Skip
    ├── GuideTooltip.tsx          # the floating card (self-measures + clamps to viewport)
    ├── GuideOverlay.tsx          # orchestrator: resume-prompt | redirecting | running
    ├── GuideTourList.tsx         # the tour picker dialog
    ├── GuideTourExperience.tsx   # list + overlay (the lazy chunk)
    └── GuideTourRoot.tsx         # defers mount until first use

Backend   src/modules/help-tour/  (see that module's README)
├── controller/guide-tour.controller.ts
├── service/guide-tour.service.ts
├── schema/{guide-tour, guide-tour-progress, guide-tour-event}.schema.ts
├── dtos/{save-progress, log-event, query-tours}.dto.ts
├── interfaces/guide-tour.interface.ts
├── data/seed-tours.ts
└── help-tour.module.ts
```

---

## High-level data flow

```mermaid
flowchart TD
  A["Help Center → 'Setup Guide Tour' tile"] --> B["GuideTourProvider.openTourList()"]
  B --> C["guide.service.fetchTours()"]
  C -->|API ok| D[("GET /help-tour")]
  C -->|API fails| E["bundledTours (dynamic import)"]
  D --> F["GuideTourList dialog"]
  E --> F
  F -->|select slug| G["startTour(slug)"]
  G --> H["guide.service.fetchTour(slug) — lazy, one tour"]
  H --> I{"saved in-progress\nin localStorage?"}
  I -->|yes| J["phase = resume-prompt → Resume / Restart"]
  I -->|no| K{"on the tour's page?"}
  J --> K
  K -->|no| L["phase = redirecting → navigate(page)"]
  K -->|yes| M["phase = running"]
  L --> M
  M --> N["useGuidePositioning: find data-guide-id → scroll → measure"]
  N --> O["Backdrop + Highlight + Tooltip (in body portal)"]
  O -->|Next/Back| P["goToIndex → persist + logEvent + re-measure"]
  P --> N
  O -->|Finish/Skip/Esc| Q["end: persist status + analytics event"]
```

## Sequence (one running step)

```mermaid
sequenceDiagram
  actor U as User
  participant L as GuideTourList
  participant P as GuideTourProvider
  participant S as guide.service
  participant St as localStorage
  participant Pos as useGuidePositioning
  participant O as Overlay (portal)

  U->>L: pick "Create a Workflow"
  L->>P: startTour('create-workflow')
  P->>S: fetchTour(slug)          %% lazy: only this tour
  S-->>P: tour JSON
  P->>St: getProgress(slug)
  alt not on /work-flows
    P->>P: phase = redirecting; navigate('/work-flows')
    P-->>O: interstitial "You'll be redirected…"
    P->>P: location matches → phase = running
  end
  P->>S: logEvent(tour_started) + saveProgress(in_progress)
  P->>Pos: targetId, placement, stepIndex
  Pos->>Pos: querySelector([data-guide-id]) → scrollIntoView → measure
  Pos-->>O: {rect, placement}
  O-->>U: dim + spotlight + tooltip (Step 1 of 2)
  U->>O: Next
  O->>P: next()
  P->>St: setProgress(step 2)
  P->>S: saveProgress + logEvent(step_viewed)
  P->>Pos: re-measure step 2
  U->>O: Finish
  O->>P: finish()
  P->>S: logEvent(tour_completed, durationMs) + saveProgress(completed)
  P->>St: clearProgress(slug)
```

---

## State management

All state lives in **`GuideTourProvider`** (React context + hooks — no external store, matches the Help
Center). Components are presentational and read via `useGuideTour()`. The lifecycle is a small phase
machine:

```
idle ──startTour──▶ resume-prompt ──Resume/Restart──▶ redirecting ──arrived──▶ running
  ▲                     │                                  │                      │
  └──── stop/finish/skip ┴──────────────────────────────── (Esc / Skip / Finish) ┘
```

| Phase | Meaning | UI |
|-------|---------|-----|
| `idle` | nothing active | overlay renders `null` |
| `resume-prompt` | an interrupted tour was found in localStorage | "Resume or Restart?" |
| `redirecting` | navigating to the tour's page | "You'll be redirected…" interstitial |
| `running` | a step is showing | backdrop + spotlight + tooltip |

**Persistence:** every step change writes `localStorage` (instant, offline resume) **and** best-effort
`POST /help-tour/progress` (durable/cross-device). Interrupting with **Esc/✕** keeps an `in_progress`
checkpoint → next launch offers Resume. **Finish/Skip** clear it.

**Analytics (best-effort, fire-and-forget):** `tour_started`, `step_viewed`, `tour_completed`,
`tour_skipped`, `step_abandoned` (with `durationMs`) → `POST /help-tour/event`.

---

## Adding a new tour (no code changes)

1. Add `data-guide-id="my-target"` to the element(s) the tour points at.
2. Insert a tour document in Mongo (see backend README) — or, for offline/dev, add it to
   `data/bundledTours.ts`. Reference the same `data-guide-id`s and set `page` to the tour's route.
3. Publish it (`isPublished: true`). It appears in the picker automatically.

That's it — the engine, positioning, persistence and analytics all work unchanged.

**Currently wired demo targets:** the sidebar nav items (`nav-dashboard`, `nav-test-actions`,
`nav-workflows`, `nav-test-suites`, `nav-suite-execution`, `nav-test-reports`, `nav-global-properties`,
`nav-help`) drive the **Platform Overview** tour; the Workflows header (`workflow-create-btn`,
`workflow-search`) drives the **Create a Workflow** tour (which demonstrates the cross-page redirect).

---

## Future scalability (no schema/engine redesign needed)

- **Rich media / code snippets:** `GuideStep.image` renders today; `video` + a `meta`/`action` payload are
  already on the type and schema — add a renderer in `GuideTooltip`, data stays valid.
- **Branching / conditional steps:** `GuideStep.meta` + `GuideStepAction` carry arbitrary config; a
  resolver in the provider's `next()` can branch without touching the contract.
- **Roles / permissions:** `GuideTour.roles` exists; filter in the backend `findAllPublished` by the JWT.
- **Analytics dashboards:** the event stream + `GET /help-tour/analytics/:slug` already expose completion
  rate, average time and most-abandoned step.
- **Per-step page redirects:** `GuideStep.page` is honoured by the provider, so a single tour can already
  span multiple pages.

---

## Tests

`__tests__/guideTour.test.tsx` — start → Next → Finish, and the Resume-after-interruption path (service
mocked, deterministic 2-step tour). Run: `npx vitest run src/modules/helpTour`.
