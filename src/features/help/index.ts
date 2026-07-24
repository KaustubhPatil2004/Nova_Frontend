/**
 * Public surface of the Help Center feature.
 *
 * Consumers only need these, all lightweight (the heavy modal is lazy-loaded internally):
 *   - HelpCenterProvider   : wraps the app subtree that should have Help
 *   - useHelpCenter        : opens the Help Center (used by the sidebar "Help" item)
 *   - HelpKeyboardShortcut : global "?" shortcut (renders nothing)
 *   - HelpCenterRoot       : mounts the lazy modal on first open
 *
 * Mount these inside the authenticated Layout (see Layout.tsx).
 */
export { HelpCenterProvider, useHelpCenter } from './context/HelpCenterContext';
export { default as HelpKeyboardShortcut } from './components/HelpKeyboardShortcut';
export { default as HelpCenterRoot } from './components/HelpCenterRoot';
