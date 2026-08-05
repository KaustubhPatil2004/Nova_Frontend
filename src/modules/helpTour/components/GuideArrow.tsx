import { Box } from '@mui/material';
import type { ResolvedPlacement } from '../types/guide';

/**
 * A small diamond that points from the tooltip toward the highlighted element. It sits on the tooltip
 * edge that faces the target: e.g. a tooltip placed to the `right` of the target gets its arrow on its
 * left edge. Hidden for centered steps (no target to point at).
 */
export default function GuideArrow({ placement }: { placement: ResolvedPlacement }) {
  if (placement === 'center') return null;

  // Which tooltip edge faces the target, and the shared-border pair to keep the diamond looking solid.
  const edge: Record<Exclude<ResolvedPlacement, 'center'>, object> = {
    right: { left: -6, top: '50%', marginTop: -6, borderLeft: '1px solid', borderBottom: '1px solid' },
    left: { right: -6, top: '50%', marginTop: -6, borderRight: '1px solid', borderTop: '1px solid' },
    bottom: { top: -6, left: '50%', marginLeft: -6, borderLeft: '1px solid', borderTop: '1px solid' },
    top: { bottom: -6, left: '50%', marginLeft: -6, borderRight: '1px solid', borderBottom: '1px solid' },
  };

  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        width: 12,
        height: 12,
        bgcolor: 'background.paper',
        transform: 'rotate(45deg)',
        borderColor: 'divider',
        ...edge[placement],
      }}
    />
  );
}
