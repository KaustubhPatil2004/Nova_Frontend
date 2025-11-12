import { Box, Typography } from '@mui/material';
import { PlayArrow } from '@mui/icons-material';

export default function TestExecution() {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <PlayArrow color="primary" />
        Test Execution
      </Typography>
      
      <Typography variant="body1" sx={{ mt: 2 }}>
        Execute your test cases and monitor progress here.
      </Typography>
    </Box>
  );
}