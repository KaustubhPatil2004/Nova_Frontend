import { Box, Typography } from '@mui/material';
import { Assessment } from '@mui/icons-material';
import PaginationTable from '@/components/common/PaginationTable';
import { headers, hyperLinkHeaders } from '@/config/reportConfig';
import { useEffect, useState } from 'react';
import { getExecutedTestCases } from '@/api/testCase.api';
import { toast } from 'react-toastify';
import SearchBar from '@/components/common/SearchBar';
import { useNavigate } from 'react-router-dom';

export default function TestReports() {
  const [rows, setRows] = useState<any[]>([]);
  const [oldData, setOldData] = useState<any[]>([]);
  const [totalExecutions, setTotalExecutions] = useState<number>(0);
  const [passedExecutions, setPassedExecutions] = useState<number>(0);
  const navigate = useNavigate();

  // Premium UI Status Pill Component
  const renderReportStatusBadge = (statusStr: string) => {
    const isPassed = statusStr?.toUpperCase() === 'PASSED';
    return (
      <Box
        component="span"
        sx={{
          px: 1.5,
          py: 0.5,
          borderRadius: '6px',
          fontSize: '0.75rem',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          display: 'inline-block',
          minWidth: '70px',
          textAlign: 'center',
          backgroundColor: isPassed ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
          color: isPassed ? '#10b981' : '#ef4444',
          border: `1px solid ${isPassed ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
        }}
      >
        {isPassed ? 'PASSED' : 'FAILED'}
      </Box>
    );
  };

  // Dynamically remove Test Id header column
  const filteredHeaders = headers.filter(h => h.headerName !== 'Test Id');

  useEffect(() => {
    async function fetchExecutedTestCases() {
      try {
        const response = await getExecutedTestCases();
        const executedTestCases = response.data;

        // Sort descending by lastExecutionDate (newest run date first)
        const sortedReports = [...executedTestCases].sort(
          (a, b) => new Date(b.lastExecutionDate).getTime() - new Date(a.lastExecutionDate).getTime()
        );

        const formattedRows = sortedReports.map((testCase) => ({
          'Test Id': testCase.testId,
          'Test Case Name': testCase.testCaseName,
          'Last Execution Status': renderReportStatusBadge(testCase.lastExecutionStatus),
          'Last Execution Date': `${new Date(testCase.lastExecutionDate).toLocaleDateString('en-GB')} ${new Date(testCase.lastExecutionDate).toLocaleTimeString()}`,
        }));
        
        setOldData(formattedRows);
        setRows(formattedRows);
        setTotalExecutions(executedTestCases.length);
        
        const passedCount = executedTestCases.filter(tc => tc.lastExecutionStatus?.toUpperCase() === 'PASSED').length;
        setPassedExecutions(passedCount);
      } catch (error) {
        console.error("Error fetching executed test cases:", error);
        toast.error("Failed to fetch executed test cases. Please try again later.");
      }
    }
    fetchExecutedTestCases();
  }, []);

  const handleSearchOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = event.target.value.toLowerCase();
    const filteredRows = oldData.filter(row =>
      row['Test Case Name'].toLowerCase().includes(searchTerm) ||
      row['Test Id'].toLowerCase().includes(searchTerm) ||
      row['Last Execution Date'].toLowerCase().includes(searchTerm) ||
      row['Last Execution Status'].props.children.toLowerCase().includes(searchTerm)
    );
    setRows(filteredRows);
  };

  const onCellClick = (rowData: any, cellName: string): void => {
    if (cellName === 'Test Case Name' || cellName === 'Test Id') {
      navigate(`/test-reports/${rowData['Test Id']}`);
    }
  };

  const searchFieldStyle = {
    minWidth: '240px',
    '& .MuiInputBase-root': {
      height: '38px',
      fontSize: '0.875rem',
      backgroundColor: '#fff',
    },
    mb: 0
  };

  return (
    <Box sx={{ p: 4, backgroundColor: '#fafafa', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 700, color: '#1e293b', display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Assessment sx={{ color: '#0f172a', fontSize: '1.75rem' }} />
          Test Reports
        </Typography>
      </Box>

      <Box sx={{ p: 2.5, backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <SearchBar sx={searchFieldStyle} placeholder="Search Test Report..." onChange={handleSearchOnChange} />
        
        <Box display="flex" gap={2}>
          <Box sx={{ px: 2, py: 0.75, backgroundColor: '#f1f5f9', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#475569', fontSize: '0.85rem' }}>
              Total Tests: <span style={{ color: '#0f172a', fontWeight: 700 }}>{totalExecutions}</span>
            </Typography>
          </Box>
          <Box sx={{ px: 2, py: 0.75, backgroundColor: 'rgba(16, 185, 129, 0.08)', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.15)' }}>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#059669', fontSize: '0.85rem' }}>
              Passed Tests: <span style={{ color: '#10b981', fontWeight: 700 }}>{passedExecutions}</span>
            </Typography>
          </Box>
        </Box>
      </Box>

      <PaginationTable 
        headers={filteredHeaders} 
        rows={rows} 
        rowsPerPageProp={10} 
        hyperLinkHeaders={hyperLinkHeaders} 
        onCellClick={onCellClick} 
      />
    </Box>
  );
}