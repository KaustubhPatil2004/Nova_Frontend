import { Box, Typography, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
import { Assessment, CheckCircle, Cancel, Schedule } from '@mui/icons-material';

const testCases = [
  { id: 'TC001', name: 'Login Functionality Test', status: 'Passed', lastRun: '2024-11-12' },
  { id: 'TC002', name: 'User Registration Test', status: 'Failed', lastRun: '2024-11-12' },
  { id: 'TC003', name: 'Password Reset Test', status: 'Pending', lastRun: '2024-11-11' },
  { id: 'TC004', name: 'Dashboard Navigation Test', status: 'Passed', lastRun: '2024-11-12' },
  { id: 'TC005', name: 'Data Export Test', status: 'Failed', lastRun: '2024-11-11' },
];

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'Passed': return <CheckCircle color="success" />;
    case 'Failed': return <Cancel color="error" />;
    case 'Pending': return <Schedule color="warning" />;
    default: return <CheckCircle />;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Passed': return 'success';
    case 'Failed': return 'error';
    case 'Pending': return 'warning';
    default: return 'default';
  }
};

export default function TestCases() {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Assessment color="primary" />
        Test Cases
      </Typography>
      
      <TableContainer component={Paper} sx={{ mt: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Test Case ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Last Run</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {testCases.map((testCase) => (
              <TableRow key={testCase.id} hover>
                <TableCell>{testCase.id}</TableCell>
                <TableCell>{testCase.name}</TableCell>
                <TableCell>
                  <Chip
                    icon={getStatusIcon(testCase.status)}
                    label={testCase.status}
                    color={getStatusColor(testCase.status) as any}
                    size="small"
                  />
                </TableCell>
                <TableCell>{testCase.lastRun}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}