import { Box, Typography } from '@mui/material';
import { Assessment } from '@mui/icons-material';

export default function TestActions() {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Assessment color="primary" />
        Test Actions
      </Typography>
      
      <Typography variant="body1" sx={{ mt: 2 }}>
        Manage and configure your test actions here.
      </Typography>
    </Box>
  );
}