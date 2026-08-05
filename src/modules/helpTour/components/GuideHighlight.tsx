import { Box } from '@mui/material';
import type { Rect } from '../types/guide';

/** Padding around the target so the ring doesn't clip the element. */
const PADDING = 6;

/**
 * The spotlight: a box positioned over the current target whose enormous `box-shadow` darkens the rest
 * of the screen (leaving the target "cut out"), plus an animated rounded border ring. Position/size
 * transitions animate smoothly as the highlight moves between steps. Purely decorative — no pointer
 * events, so it never intercepts clicks.
 */
export default function GuideHighlight({ rect }: { rect: Rect | null }) {
  if (!rect) return null;

  return (
    <Box
      aria-hidden
      sx={{
        position: 'fixed',
        top: rect.top - PADDING,
        left: rect.left - PADDING,
        width: rect.width + PADDING * 2,
        height: rect.height + PADDING * 2,
        borderRadius: '10px',
        zIndex: (t) => t.zIndex.modal + 11,
        border: '2px solid',
        borderColor: 'primary.main',
        pointerEvents: 'none',
        transition: 'top 0.28s cubic-bezier(0.4,0,0.2,1), left 0.28s cubic-bezier(0.4,0,0.2,1), width 0.28s cubic-bezier(0.4,0,0.2,1), height 0.28s cubic-bezier(0.4,0,0.2,1)',
        boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.72)',
        animation: 'novaGuideRing 2s ease-in-out infinite',
        '@keyframes novaGuideRing': {
          '0%, 100%': { boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.72), 0 0 0 0 rgba(37, 99, 235, 0.45)' },
          '50%': { boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.72), 0 0 0 7px rgba(37, 99, 235, 0)' },
        },
      }}
    />
  );
}
