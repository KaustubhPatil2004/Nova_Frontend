import { useLocation } from 'react-router-dom';
import { useMemo } from 'react';
import { resolveRouteHelp } from '../data/helpContent';
import type { RouteHelpMeta } from '../types/help.types';

/**
 * Resolves the current app route to its relevant help category, so the Help Center can highlight the
 * right card and show a "You are currently on X" banner with quick links. Read-only — it only reads
 * the router location and never navigates.
 *
 * Examples: `/test-reports` -> Reports, `/work-flows` -> Test Management (Workflows),
 * `/test-actions` -> Test Management (Test Actions).
 */
export function useContextualHelp(): RouteHelpMeta | null {
  const { pathname } = useLocation();
  return useMemo(() => resolveRouteHelp(pathname), [pathname]);
}
