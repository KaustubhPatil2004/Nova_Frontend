import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import ArrowBack from '@mui/icons-material/ArrowBack';
import Close from '@mui/icons-material/Close';
import { useHelpCenter } from '../context/HelpCenterContext';

/**
 * Help Center header: optional Back button (shown when there's navigation history), the title, and a
 * Close button. `titleId` wires the modal's aria-labelledby for screen readers.
 */
export default function HelpHeader({ titleId }: { titleId: string }) {
  const { canGoBack, goBack, close } = useHelpCenter();

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 3,
        py: 2,
        borderBottom: (t) => `1px solid ${t.palette.divider}`,
      }}
    >
      {canGoBack && (
        <Tooltip title="Back">
          <IconButton size="small" onClick={goBack} aria-label="Go back">
            <ArrowBack fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      <Typography id={titleId} variant="h6" sx={{ fontWeight: 700, flex: 1 }}>
        Help Center
      </Typography>
      <Tooltip title="Close (Esc)">
        <IconButton size="small" onClick={close} aria-label="Close help center">
          <Close fontSize="small" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}
