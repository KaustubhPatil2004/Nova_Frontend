/**
 * Public surface of the Setup Guide Tour module.
 *
 * Consumers only need these (the tour UI itself is lazy-loaded internally by `GuideTourRoot`):
 *   - GuideTourProvider : wraps the app subtree that should have guided tours (must be inside the Router)
 *   - useGuideTour      : opens the tour picker / controls a running tour (used by the Help Center tile)
 *   - GuideTourRoot     : mounts the (lazy) picker dialog + active-tour overlay
 *
 * Mount the provider + root inside the authenticated Layout (see layout/Layout.tsx).
 */
export { GuideTourProvider } from './context/GuideTourProvider';
export type { GuideTourContextValue, GuidePhase } from './context/GuideTourProvider';
export { useGuideTour } from './hooks/useGuideTour';
export { default as GuideTourRoot } from './components/GuideTourRoot';
export type { GuideTour, GuideStep, GuideTourSummary } from './types/guide';
