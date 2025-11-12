import { Box, Typography, Card, CardContent } from '@mui/material';
import { Dashboard as DashboardIcon } from '@mui/icons-material';

export default function Dashboard() {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <DashboardIcon color="primary" />
        Dashboard
      </Typography>
      
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mt: 2 }}>
        <Card sx={{ minWidth: 200, flex: '1 1 200px' }}>
          <CardContent>
            <Typography variant="h6" color="primary">Total Test Cases</Typography>
            <Typography variant="h4">245</Typography>
          </CardContent>
        </Card>
        
        <Card sx={{ minWidth: 200, flex: '1 1 200px' }}>
          <CardContent>
            <Typography variant="h6" color="primary">Active Executions</Typography>
            <Typography variant="h4">12</Typography>
          </CardContent>
        </Card>
        
        <Card sx={{ minWidth: 200, flex: '1 1 200px' }}>  
          <CardContent>
            <Typography variant="h6" color="primary">Passed Tests</Typography>
            <Typography variant="h4">198</Typography>
          </CardContent>
        </Card>
        
        <Card sx={{ minWidth: 200, flex: '1 1 200px' }}>
          <CardContent>
            <Typography variant="h6" color="primary">Failed Tests</Typography>
            <Typography variant="h4">47</Typography>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}