import { Box, Typography } from '@mui/material';
import { Analytics } from '@mui/icons-material';

export default function TestReports() {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Analytics color="primary" />
        Test Reports
      </Typography>
      
      <Typography variant="body1" sx={{ mt: 2 }}>
        View detailed test reports and analytics here.
      </Typography>
    </Box>
  );
}