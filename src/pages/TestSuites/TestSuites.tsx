import { Box, Typography } from '@mui/material';
import { Storage } from '@mui/icons-material';

export default function TestSuites() {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Storage color="primary" />
        Test Suites
      </Typography>
      
      <Typography variant="body1" sx={{ mt: 2 }}>
        Create and manage your test suites here.
      </Typography>
    </Box>
  );
}