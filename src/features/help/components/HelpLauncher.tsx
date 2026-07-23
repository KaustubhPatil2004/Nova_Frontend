import { IconButton, Tooltip } from '@mui/material';
import HelpOutline from '@mui/icons-material/HelpOutline';
import { useEffect } from 'react';
import { useHelpCenter } from '../context/HelpCenterContext';

/**
 * The top-right Help launcher: a "?" icon button plus a global keyboard shortcut.
 *
 * - Click opens the Help Center.
 * - Pressing "?" (Shift + /) opens it too, unless the user is typing in a field.
 * - It's rendered as a fixed control in the top-right so it appears on every authenticated page
 *   without modifying any page's own header.
 *
 * "Future API" trigger: anything with access to the Help context can call `open()` — this button is
 * just one entry point.
 */
function isTypingTarget(el: EventTarget | null): boolean {
  const node = el as HTMLElement | null;
  if (!node) return false;
  const tag = node.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || node.isContentEditable;
}

export default function HelpLauncher() {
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

  return (
    <Tooltip title="Help Center (?)">
      <IconButton
        onClick={open}
        aria-label="Open help center"
        aria-haspopup="dialog"
        sx={{
          position: 'fixed',
          top: 12,
          right: 16,
          zIndex: (t) => t.zIndex.appBar + 1,
          color: 'primary.main',
          backgroundColor: (t) => t.palette.background.paper,
          boxShadow: 2,
          '&:hover': { backgroundColor: (t) => t.palette.background.paper },
        }}
      >
        <HelpOutline />
      </IconButton>
    </Tooltip>
  );
}
