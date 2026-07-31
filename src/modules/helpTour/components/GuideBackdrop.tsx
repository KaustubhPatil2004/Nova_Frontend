import { Box } from '@mui/material';

/**
 * Full-screen interaction blocker beneath the spotlight.
 *
 * - Captures all pointer events so the underlying app can't be clicked ("click outside disabled").
 * - Stays transparent when there's a highlighted element (the highlight's own box-shadow does the
 *   dimming); goes opaque for centered/intro steps that have no target.
 */
export default function GuideBackdrop({ dimmed }: { dimmed: boolean }) {
  return (
    <Box
      aria-hidden
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: (t) => t.zIndex.modal + 10,
        backgroundColor: dimmed ? 'rgba(15, 23, 42, 0.72)' : 'transparent',
        transition: 'background-color 0.25s ease',
        animation: 'novaGuideFade 0.2s ease',
        '@keyframes novaGuideFade': { from: { opacity: 0 }, to: { opacity: 1 } },
      }}
    />
  );
}
