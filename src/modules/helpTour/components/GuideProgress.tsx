import { Box, LinearProgress, Typography } from '@mui/material';

/** "Step X of Y" label plus a determinate progress bar. */
export default function GuideProgress({ current, total }: { current: number; total: number }) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
          Step {current} of {total}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {pct}%
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={pct}
        aria-label={`Step ${current} of ${total}`}
        sx={{ height: 6, borderRadius: 3 }}
      />
    </Box>
  );
}
