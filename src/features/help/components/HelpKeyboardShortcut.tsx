import { useEffect } from 'react';
import { useHelpCenter } from '../context/HelpCenterContext';

/**
 * Global keyboard shortcut for the Help Center.
 *
 * - Pressing "?" (Shift + /) opens the Help Center, unless the user is typing in a field.
 * - Renders nothing: the visible entry point is the "Help" item in the left sidebar
 *   (see config/menuConfig.tsx). Any component with access to the Help context can also call
 *   `open()` directly — this is just the keyboard entry point.
 */
function isTypingTarget(el: EventTarget | null): boolean {
  const node = el as HTMLElement | null;
  if (!node) return false;
  const tag = node.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || node.isContentEditable;
}

export default function HelpKeyboardShortcut() {
  const { open, isOpen } = useHelpCenter();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (isOpen) return;
      if (e.key === '?' && !isTypingTarget(e.target)) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, isOpen]);

  return null;
}
