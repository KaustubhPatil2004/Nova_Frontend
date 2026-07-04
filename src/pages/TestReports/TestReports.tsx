import { Box, Typography, Link } from '@mui/material'; // Cleaned unused 'Chip' import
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

  const filteredHeaders = headers.filter((h: any) => h.headerName !== 'Test Id' && h.headerName !== 'Id');

  useEffect(() => {
    async function fetchExecutedTestCases() {
      try {
        const response = await getExecutedTestCases();
        const executedTestCases = response.data;
        
        const formattedRows = executedTestCases.map((testCase) => ({
          'Test Id': testCase.testId,
          'Test Case Name': (
            <Link
              component="button"
              variant="body2"
              onClick={() => navigate(`/test-reports/${testCase.testId}`)}
              sx={{
                textAlign: 'left',
                fontFamily: 'Segoe UI',
                fontSize: '14px',
                fontWeight: 600,
                color: '#2a2a2a',
                textDecoration: 'none',
                '&:hover': { textDecoration: 'underline', color: '#2563eb' }
              }}
            >
              {testCase.testCaseName}
            </Link>
          ),
          'Last Execution Status': (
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
                 backgroundColor: testCase.lastExecutionStatus.toUpperCase() === 'PASSED' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                 color: testCase.lastExecutionStatus.toUpperCase() === 'PASSED' ? '#10b981' : '#ef4444',
                 border: `1px solid ${testCase.lastExecutionStatus.toUpperCase() === 'PASSED' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
               }}
             >
               {testCase.lastExecutionStatus}
             </Box>
          ),
          'Last Execution Date': `${new Date(testCase.lastExecutionDate).toLocaleDateString('en-GB')} ${new Date(testCase.lastExecutionDate).toLocaleTimeString()}`,
        }));
        
        setOldData(formattedRows);
        setRows(formattedRows);
        setTotalExecutions(executedTestCases.length);
        setPassedExecutions(executedTestCases.filter(tc => tc.lastExecutionStatus.toUpperCase() === 'PASSED').length);
      } catch (error) {
        toast.error("Failed to fetch reports.");
      }
    }
    fetchExecutedTestCases();
  }, [navigate]);

  const handleSearchOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toLowerCase();
    setRows(oldData.filter(r => 
      (r['Test Case Name']?.props?.children || '').toLowerCase().includes(term) ||
      r['Last Execution Date'].toLowerCase().includes(term)
    ));
  };

  return (
    <Box sx={{ p: 4, backgroundColor: '#fafafa', minHeight: '100vh' }}>
      <Typography variant="h5" sx={{ fontFamily: 'Segoe UI', fontWeight: 700, color: '#1e293b', mb: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Assessment sx={{ color: '#0f172a', fontSize: '1.75rem' }} /> Execution Reports
      </Typography>

      <Box sx={{ p: 2.5, backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <SearchBar
            placeholder="Search Test Report..."
            onChange={handleSearchOnChange}
            sx={{
              width: '260px',
              '& .MuiOutlinedInput-root, & .MuiInputBase-root': { height: '35px', borderRadius: '50px' },
              '& .MuiOutlinedInput-input, & .MuiInputBase-input': { padding: '0 16px !important', height: '35px !important', boxSizing: 'border-box', display: 'flex', alignItems: 'center' }
            }}
          />
          <Typography variant="body2" sx={{ color: '#475569', fontWeight: 600, fontFamily: 'Segoe UI' }}>Total tests: {totalExecutions}</Typography>
          <Typography variant="body2" sx={{ color: '#10b981', fontWeight: 600, fontFamily: 'Segoe UI' }}>Passed tests: {passedExecutions}</Typography>
        </Box>
      </Box>

      <PaginationTable headers={filteredHeaders} rows={rows} rowsPerPageProp={10} hyperLinkHeaders={hyperLinkHeaders} />
    </Box>
  );
}