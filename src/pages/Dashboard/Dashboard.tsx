import { Box, Typography, Card, CardContent } from '@mui/material';
import { Dashboard as DashboardIcon } from '@mui/icons-material';
import { useEffect, useState } from 'react';
import { TestCaseSummary } from '@/types/testCase.types';
import { getTestCaseSummary } from '@/api/testCase.api';
import { toast } from 'react-toastify';

export default function Dashboard() {
  const [testCaseSummary, setTestCaseSummary] = useState<TestCaseSummary>({
    totalTestCases: 0,
    inProgressTestCases: 0,
    passedTestCases: 0,
    failedTestCases: 0
  } as TestCaseSummary);
  useEffect(() => {
    const fetchTestCaseSummary = async () => {
      try {
        const response = await getTestCaseSummary();
        if(response.status >=400) {
          toast.error('Failed to fetch test case summary');
          return;
        }
        setTestCaseSummary(response.data);
      } catch (error) {
        console.error('Error fetching test case summary:', error);
        toast.error('An error occurred while fetching test case summary');
      }
    };
    fetchTestCaseSummary();
  }, []);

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
            <Typography variant="h4">{testCaseSummary.totalTestCases}</Typography>
          </CardContent>
        </Card>

        <Card sx={{ minWidth: 200, flex: '1 1 200px' }}>
          <CardContent>
            <Typography variant="h6" color="primary">Active Executions</Typography>
            <Typography variant="h4">{testCaseSummary.inProgressTestCases}</Typography>
          </CardContent>
        </Card>

        <Card sx={{ minWidth: 200, flex: '1 1 200px' }}>
          <CardContent>
            <Typography variant="h6" color="primary">Passed Tests</Typography>
            <Typography variant="h4">{testCaseSummary.passedTestCases}</Typography>
          </CardContent>
        </Card>

        <Card sx={{ minWidth: 200, flex: '1 1 200px' }}>
          <CardContent>
            <Typography variant="h6" color="primary">Failed Tests</Typography>
            <Typography variant="h4">{testCaseSummary.failedTestCases}</Typography>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}