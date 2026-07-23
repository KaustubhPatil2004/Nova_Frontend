# Help Center

A self-contained, lazy-loaded Help Center for NOVA. It opens as a centered modal over any
authenticated page — it never replaces the page or changes routing — with search, categorized
articles, videos, FAQs, contact options, and contextual "you are on X" awareness.

## Design goals

- **Isolated.** All state, types, content and components live under `src/features/help/`. The only
  change outside this folder is three lines in `src/layout/Layout.tsx` that mount the feature.
- **Zero regressions.** No existing component, route, layout or API is modified. The launcher is a
  fixed top-right control, so no page header is touched.
- **Lazy.** The modal and its content are code-split and fetched only when the Help Center first
  opens (`HelpCenterRoot` + `React.lazy` + dynamic content import), so the initial bundle is unchanged.
- **Content is data, not code.** Copy lives in `content/*.json`. Editing help text never touches a
  component. The backend `/help` API serves the same shape; the UI prefers it and falls back to the
  bundled JSON offline.

## Folder structure

```
src/features/help/
├── index.ts                       # public surface: Provider, Launcher, Root
├── content/                       # the editable data source (JSON)
│   ├── getting-started.json
│   ├── test-management.json
│   ├── execution.json
│   ├── reports.json
│   ├── global-properties.json
│   ├── troubleshooting.json
│   └── faq.json
├── data/helpContent.ts            # aggregates JSON + route→category map (bundled fallback)
├── api/help.api.ts                # GET /help/* client (ApiClient), used first, falls back to bundled
├── types/help.types.ts            # interfaces (mirror the backend contract)
├── utils/
│   ├── helpSearch.ts              # client-side search index (partial, case-insensitive, keyword)
│   ├── helpContentLoader.ts       # lazy loader: API → bundled fallback, session-cached
│   └── iconMap.tsx                # string icon key → MUI icon
├── context/HelpCenterContext.tsx  # isolated state: open/close, view, nav history, search
├── hooks/useContextualHelp.ts     # current route → relevant category
├── components/
│   ├── HelpLauncher.tsx           # top-right "?" button + "?" keyboard shortcut
│   ├── HelpCenterRoot.tsx         # defers lazy mount of the modal until first open
│   ├── HelpCenter.tsx             # the MUI Dialog (lazy) — backdrop blur, Grow, ESC/outside close
│   ├── HelpHeader.tsx             # title + back + close
│   ├── HelpSearchBar.tsx          # instant filter, autofocus, Escape-to-clear
│   ├── HelpHome.tsx               # contextual banner + category grid + bottom row
│   ├── HelpCategoryCard.tsx       # a category card (highlightable)
│   ├── ContextualHelpBanner.tsx   # "You are currently on X" + quick links
│   ├── HelpCategoryView.tsx       # article list within a category
│   ├── HelpArticleView.tsx        # article sections + video
│   ├── HelpSearchResults.tsx      # ranked results + arrow-key navigation
│   ├── HelpFaqAccordion.tsx       # searchable accordion FAQs
│   ├── HelpContactSupport.tsx     # email / docs / ticket / live-chat placeholder
│   └── HelpVideoEmbed.tsx         # YouTube embed
└── __tests__/                     # Vitest + Testing Library specs
```

## Integration

Mounted once in `src/layout/Layout.tsx` (the authenticated chrome, not shown on `/login`):

```tsx
<HelpCenterProvider>
  {/* sidebar + main content */}
  <HelpLauncher />     {/* top-right "?" + keyboard shortcut */}
  <HelpCenterRoot />   {/* lazy modal, mounts on first open */}
</HelpCenterProvider>
```

## Triggers

- The top-right **?** launcher button.
- The **`?`** keyboard shortcut (ignored while typing in a field).
- **Programmatically:** any component inside the provider can call `useHelpCenter().open()`.

## Accessibility

- Built on MUI `Dialog`: `role="dialog"`, focus trap, focus restoration to the launcher on close,
  Escape and click-outside to close.
- `aria-labelledby` wires the "Help Center" title; the launcher has `aria-haspopup="dialog"`.
- Search results are a `listbox`/`option` set with arrow-key roving focus and Enter to open.
- Theme-token styling adapts to light/dark automatically if a dark palette is added later.

## Content & the backend API

Content is served by an independent NestJS module in `NOVA_backend` (`src/modules/help`):

```
GET /help/categories        GET /help/categories/:id
GET /help/articles?category GET /help/faqs?category
GET /help/search?q=
```

`helpContentLoader` calls the API on first open and falls back to the bundled `content/*.json` if the
API is unavailable. To edit content, change the JSON here **and** the backend's
`src/modules/help/data/help-content.ts` (kept structurally identical).

## Configuration (env)

Optional `VITE_` overrides used by Contact Support (sensible defaults otherwise):
`VITE_SUPPORT_EMAIL`, `VITE_DOCS_URL`, `VITE_SUPPORT_TICKET_URL`.

## Tests

```
npm run test         # run once
npm run test:watch   # watch mode
```

Covers the search engine, contextual route mapping, modal open/close, Escape/close-button,
accessibility (dialog name, launcher roles), instant search, arrow-key navigation, and in-modal
drill-down/back.
```
