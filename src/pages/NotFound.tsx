import { Box, Typography } from '@mui/material';

export default function NotFound() {
  return (
    <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" minHeight="100vh">
      <Typography variant="h2">404</Typography>
      <Typography variant="body1">Page Not Found</Typography>
    </Box>
  );
}
