import type { HelpCategory, HelpContent, HelpFaq, RouteHelpMeta } from '../types/help.types';

// Bundled help content — the offline/fallback source of truth for the UI. These JSON files are the
// "structured help data source" from the spec: content can be edited here without touching any
// component. This module is only ever pulled in via a dynamic import (see helpContentLoader), so it
// does not add to the initial app bundle.
import gettingStarted from '../content/getting-started.json';
import testManagement from '../content/test-management.json';
import execution from '../content/execution.json';
import reports from '../content/reports.json';
import globalProperties from '../content/global-properties.json';
import troubleshooting from '../content/troubleshooting.json';
import faq from '../content/faq.json';

/** Ordered categories exactly as they appear on the home grid. */
export const bundledCategories: HelpCategory[] = [
  gettingStarted,
  testManagement,
  execution,
  reports,
  globalProperties,
  troubleshooting,
] as HelpCategory[];

export const bundledFaqs: HelpFaq[] = (faq as { faqs: HelpFaq[] }).faqs;

export const bundledHelpContent: HelpContent = {
  categories: bundledCategories,
  faqs: bundledFaqs,
};

/**
 * Contextual-help map: current app route -> the category to highlight and a friendly page label.
 *
 * Keys are route *prefixes* so nested routes (e.g. `/test-reports/123`) still resolve. `resolveRouteHelp`
 * picks the longest matching prefix. Routes mirror `routeConfig.tsx`; note "Workflows" lives at
 * `/work-flows`.
 */
export const ROUTE_HELP_MAP: Record<string, RouteHelpMeta> = {
  '/dashboard': { categoryId: 'getting-started', pageLabel: 'Dashboard' },
  '/test-actions': { categoryId: 'test-management', pageLabel: 'Test Actions' },
  '/work-flows': { categoryId: 'test-management', pageLabel: 'Workflows' },
  '/test-suites': { categoryId: 'test-management', pageLabel: 'Test Suites' },
  '/suite-execution': { categoryId: 'execution', pageLabel: 'Suite Execution' },
  '/test-reports': { categoryId: 'reports', pageLabel: 'Execution Reports' },
  '/global-properties': { categoryId: 'global-properties', pageLabel: 'Global Properties' },
};

/** Longest-prefix match of the current pathname against ROUTE_HELP_MAP. */
export function resolveRouteHelp(pathname: string): RouteHelpMeta | null {
  const match = Object.keys(ROUTE_HELP_MAP)
    .filter((route) => pathname === route || pathname.startsWith(route + '/'))
    .sort((a, b) => b.length - a.length)[0];
  return match ? ROUTE_HELP_MAP[match] : null;
}
