import { Box, Typography, Link } from '@mui/material';
import { PlayCircleOutline } from '@mui/icons-material';
import PaginationTable from '@/components/common/PaginationTable';
import SearchBar from '@/components/common/SearchBar';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllTestSuites } from '@/api/testSuite.api';

export default function SuiteExecution() {
  const [rows, setRows] = useState<any[]>([]);
  const [oldData, setOldData] = useState<any[]>([]);
  const navigate = useNavigate();

  const headers = [
    { headerName: 'Suite Name', minWidth: 200 },
    { headerName: 'Squad', minWidth: 140 },
    { headerName: 'Execution Order', minWidth: 150 },
    { headerName: 'Status', minWidth: 130 }
  ];

  const hyperLinkHeaders = [{ headerName: 'Suite Name', sxStyle: {} }];

  const renderStatusBadge = (statusStr: string) => {
    const isActive = statusStr?.toUpperCase() === 'ACTIVE';
    const isRunning = statusStr?.toUpperCase() === 'RUNNING';
    
    let bg = 'rgba(148, 163, 184, 0.12)';
    let color = '#64748b';

    if (isActive) {
      bg = 'rgba(16, 185, 129, 0.12)';
      color = '#10b981';
    } else if (isRunning) {
      bg = 'rgba(59, 130, 246, 0.12)';
      color = '#3b82f6';
    }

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
          backgroundColor: bg, 
          color: color 
        }}
      >
        {statusStr || 'INACTIVE'}
      </Box>
    );
  };

  const handleSearchOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = event.target.value.toLowerCase();
    setRows(oldData.filter(row =>
      (row['Suite Name']?.props?.children || '').toString().toLowerCase().includes(searchTerm) ||
      (row['Squad'] || '').toLowerCase().includes(searchTerm) || 
      (row['Status']?.props?.children || '').toLowerCase().includes(searchTerm)
    ));
  };

  useEffect(() => {
    async function fetchExecutedSuites() {
      try {
        const response = await getAllTestSuites();
        const suiteList = response?.data?.data || response?.data || [];
        
        if (Array.isArray(suiteList)) {
          const formattedRows = suiteList.map((suite: any) => {
            const targetReportId = suite.lastReportId || suite.reportId || suite.latestReportId || suite._id;
            return {
              Id: suite._id,
              lastReportId: targetReportId,
              'Suite Name': (
                <Link
                  component="button"
                  variant="body2"
                  onClick={() => navigate(`/suite-execution/${targetReportId}`)}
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
                  {suite.name || suite.suiteName || '-'}
                </Link>
              ),
              Squad: suite.squad || 'Unassigned',
              'Execution Order': suite.executionOrder !== undefined && suite.executionOrder !== null ? suite.executionOrder : '-',
              Status: renderStatusBadge(suite.status)
            };
          });
          setRows(formattedRows);
          setOldData(formattedRows);
        }
      } catch (error) {
        console.error("Error syncing suites:", error);
      }
    }
    fetchExecutedSuites();
  }, [navigate]);

  return (
    <Box sx={{ p: 4, backgroundColor: '#fafafa', minHeight: '100vh' }}>
      <Typography variant="h5" component="h1" sx={{ fontFamily: 'Segoe UI', fontWeight: 700, color: '#1e293b', mb: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <PlayCircleOutline sx={{ color: '#0f172a', fontSize: '1.75rem' }} /> Suite Executions
      </Typography>
      
        <Box sx={{ p: 2.5, backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', mb: 3 }}>
        <SearchBar
          placeholder="Search Suite Executions..."
          onChange={handleSearchOnChange}
          sx={{
            width: '260px',
            '& .MuiOutlinedInput-root, & .MuiInputBase-root': { height: '35px', borderRadius: '50px' },
            '& .MuiOutlinedInput-input, & .MuiInputBase-input': { padding: '0 16px !important', height: '35px !important', boxSizing: 'border-box', display: 'flex', alignItems: 'center' }
          }}
        />
      </Box>
      
      <PaginationTable headers={headers} rows={rows} rowsPerPageProp={10} hyperLinkHeaders={hyperLinkHeaders} />
    </Box>
  );
}