import { Box, Typography } from '@mui/material';
import { Assessment } from '@mui/icons-material';
import PaginationTable from '@/components/common/PaginationTable';
import SearchBar from '@/components/common/SearchBar';
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { getExecutedTestCases } from '@/api/testCase.api';

export default function TestReports() {
  const [rows, setRows] = useState<any[]>([]);
  const [oldData, setOldData] = useState<any[]>([]);
  const [totalExecutions, setTotalExecutions] = useState(0);
  const [passedExecutions, setPassedExecutions] = useState(0);

  const headers = [
    { headerName: 'Test Case Name', minWidth: 220 },
    { headerName: 'Executed By', minWidth: 150 },
    { headerName: 'Execution Mode', minWidth: 140 },
    { headerName: 'Last Execution Status', minWidth: 160 },
    { headerName: 'Execution Time (ms)', minWidth: 160 },
    { headerName: 'Date', minWidth: 140 }
  ];

  // FIXED: Multivariable badge tracking maps transient states dynamically instead of marking everything as FAILED
  const renderReportStatusBadge = (statusStr: string) => {
    const upper = statusStr?.toUpperCase() || 'UNKNOWN';
    let bg = 'rgba(148, 163, 184, 0.12)';
    let color = '#64748b';

    if (upper === 'PASSED') { bg = 'rgba(16, 185, 129, 0.12)'; color = '#10b981'; }
    else if (upper === 'FAILED') { bg = 'rgba(239, 68, 68, 0.12)'; color = '#ef4444'; }
    else if (upper === 'RUNNING' || upper === 'IN_PROGRESS') { bg = 'rgba(59, 130, 246, 0.12)'; color = '#3b82f6'; }
    else if (upper === 'QUEUED') { bg = 'rgba(245, 158, 11, 0.12)'; color = '#f59e0b'; }

    return (
      <Box component="span" sx={{ px: 1.5, py: 0.5, borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', display: 'inline-block', minWidth: '85px', textAlign: 'center', backgroundColor: bg, color: color, border: `1px solid ${color}20` }}>
        {upper}
      </Box>
    );
  };

  const handleSearchOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = event.target.value.toLowerCase();
    setRows(oldData.filter(row =>
      (row['Test Case Name'] || '').toLowerCase().includes(searchTerm) ||
      (row['Executed By'] || '').toLowerCase().includes(searchTerm) ||
      (row['Last Execution Status']?.props?.children || '').toLowerCase().includes(searchTerm)
    ));
  };

  useEffect(() => {
    async function fetchReports() {
      try {
        const response = await getExecutedTestCases();
        const executedTestCases = response?.data || [];
        
        const formattedRows = executedTestCases.map((tc: any) => ({
          Id: tc._id,
          'Test Case Name': tc.testName || '-',
          'Executed By': tc.executedBy || 'System Runner',
          'Execution Mode': tc.executionMode || 'Headless',
          'Last Execution Status': renderReportStatusBadge(tc.lastExecutionStatus),
          'Execution Time (ms)': tc.executionDuration || '0',
          'Date': tc.executedAt ? new Date(tc.executedAt).toLocaleDateString() : 'N/A'
        }));

        setRows(formattedRows);
        setOldData(formattedRows);
        setTotalExecutions(executedTestCases.length);
        
        // FIXED: Optional chaining checks prevent null pointers if a record status is missing
        const passedCount = executedTestCases.filter((tc: any) => tc.lastExecutionStatus?.toUpperCase() === 'PASSED').length;
        setPassedExecutions(passedCount);
      } catch (error) {
        console.error("Error fetching executed test cases:", error);
        toast.error("Failed to load execution reports.");
      }
    }
    fetchReports();
  }, []);

  return (
    <Box sx={{ p: 4, backgroundColor: '#fafafa', minHeight: '100vh' }}>
      <Typography variant="h5" component="h1" sx={{ fontWeight: 700, color: '#1e293b', mb: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Assessment sx={{ color: '#0f172a', fontSize: '1.75rem' }} /> Execution Reports
      </Typography>
      <Box sx={{ p: 2.5, backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', mb: 3 }}>
        <SearchBar placeholder="Search Reports..." onChange={handleSearchOnChange} sx={{ minWidth: '240px' }} />
      </Box>
      <PaginationTable headers={headers} rows={rows} rowsPerPageProp={10} />
    </Box>
  );
}