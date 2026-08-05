import type { GuideTour } from '../types/guide';

/**
 * Bundled fallback tours.
 *
 * Loaded via a dynamic `import()` (see guide.service) only when the `/help-tour` API is unavailable —
 * offline, or local dev without the backend — so the feature always works and this data never inflates
 * the initial bundle. The backend seeds the same slugs, so behaviour is identical either way.
 *
 * Every `targetId` here has a matching `data-guide-id` in the app (see the sidebar menu config and the
 * Workflows page). Adding a new tour is pure data — no engine changes.
 */
export const bundledTours: GuideTour[] = [
  {
    id: 'platform-overview',
    slug: 'platform-overview',
    title: 'Platform Overview',
    page: '/dashboard',
    icon: 'RocketLaunch',
    description: 'A 60-second tour of the main areas of NOVA.',
    estimatedDuration: '60 sec',
    isPublished: true,
    order: 1,
    steps: [
      {
        stepNumber: 1,
        targetId: 'nav-dashboard',
        title: 'Dashboard',
        description: 'Your home base — a live summary of workflows, executions and reports.',
        placement: 'right',
      },
      {
        stepNumber: 2,
        targetId: 'nav-test-actions',
        title: 'Test Actions',
        description: 'Reusable building blocks (clicks, inputs, assertions) that workflows are composed from.',
        placement: 'right',
      },
      {
        stepNumber: 3,
        targetId: 'nav-workflows',
        title: 'Workflows',
        description: 'Chain Test Actions together into an end-to-end automated flow.',
        placement: 'right',
      },
      {
        stepNumber: 4,
        targetId: 'nav-test-suites',
        title: 'Test Suites',
        description: 'Group related workflows so you can run them together.',
        placement: 'right',
      },
      {
        stepNumber: 5,
        targetId: 'nav-suite-execution',
        title: 'Suite Execution',
        description: 'Launch a suite and watch it run in real time.',
        placement: 'right',
      },
      {
        stepNumber: 6,
        targetId: 'nav-test-reports',
        title: 'Test Reports',
        description: 'Inspect pass/fail history, error details and execution logs.',
        placement: 'right',
      },
      {
        stepNumber: 7,
        targetId: 'nav-global-properties',
        title: 'Global Properties',
        description: 'Shared variables (URLs, credentials, constants) reused across your workflows.',
        placement: 'right',
      },
      {
        stepNumber: 8,
        targetId: 'nav-help',
        title: 'Help & Guided Tours',
        description: 'Open the Help Center any time — or replay a guided tour from right here.',
        placement: 'right',
        nextButtonText: 'Finish',
      },
    ],
  },
  {
    id: 'create-workflow',
    slug: 'create-workflow',
    title: 'Create a Workflow',
    page: '/work-flows',
    icon: 'Build',
    description: 'Where to create, search and open your automated workflows.',
    estimatedDuration: '30 sec',
    isPublished: true,
    order: 2,
    steps: [
      {
        stepNumber: 1,
        targetId: 'workflow-create-btn',
        title: 'Create Workflow',
        description: 'Click here to start a brand-new workflow from scratch.',
        placement: 'bottom',
      },
      {
        stepNumber: 2,
        targetId: 'workflow-search',
        title: 'Find a Workflow',
        description: 'Already have workflows? Search them by name here.',
        placement: 'bottom',
        nextButtonText: 'Finish',
      },
    ],
  },
];
