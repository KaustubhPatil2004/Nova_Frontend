/**
 * Public surface of the Help Center feature.
 *
 * Consumers only need three things, all lightweight (the heavy modal is lazy-loaded internally):
 *   - HelpCenterProvider : wraps the app subtree that should have Help
 *   - HelpLauncher        : the top-right "?" button + keyboard shortcut
 *   - HelpCenterRoot      : mounts the lazy modal on first open
 *
 * Mount all three inside the authenticated Layout (see Layout.tsx).
 */
export { HelpCenterProvider, useHelpCenter } from './context/HelpCenterContext';
export { default as HelpLauncher } from './components/HelpLauncher';
export { default as HelpCenterRoot } from './components/HelpCenterRoot';
