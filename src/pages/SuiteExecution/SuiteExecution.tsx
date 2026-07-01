import { Box, Typography, IconButton } from '@mui/material';
import { PlayCircleOutline } from '@mui/icons-material';
import PaginationTable from '@/components/common/PaginationTable';
import SearchBar from '@/components/common/SearchBar';
import { useState, useEffect } from 'react';
import { getAllTestSuites } from '@/api/testSuite.api';
import { toast } from 'react-toastify';

export default function SuiteExecution() {
  const [rows, setRows] = useState<any[]>([]);
  const [oldData, setOldData] = useState<any[]>([]);

  const headers = [
    { headerName: 'Suite Name', minWidth: 200 },
    { headerName: 'Squad', minWidth: 140 },
    { headerName: 'Execution Order', minWidth: 150 },
    { headerName: 'Status', minWidth: 130 },
    { headerName: 'Actions', minWidth: 100 }
  ];

  const renderStatusBadge = (statusStr: string) => {
    const isActive = statusStr?.toUpperCase() === 'ACTIVE';
    return (
      <Box component="span" sx={{ px: 1.5, py: 0.5, borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', backgroundColor: isActive ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)', color: isActive ? '#10b981' : '#ef4444' }}>
        {statusStr || 'INACTIVE'}
      </Box>
    );
  };

  const handleSearchOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = event.target.value.toLowerCase();
    setRows(oldData.filter(row =>
      (row['Id'] || '').toLowerCase().includes(searchTerm) ||
      (row['Suite Name'] || '').toLowerCase().includes(searchTerm) ||
      (row['Squad'] || '').toLowerCase().includes(searchTerm) || 
      (row['Status']?.props?.children || '').toLowerCase().includes(searchTerm) ||
      // FIXED: Uses safe primitive string casting to avoid fatal type exceptions on missing orders
      String(row['Execution Order'] ?? '').toLowerCase().includes(searchTerm)
    ));
  };

  useEffect(() => {
    async function fetchExecutedSuites() {
      try {
        const response = await getAllTestSuites();
        const suiteList = response?.data || [];
        if (Array.isArray(suiteList)) {
          const formattedRows = suiteList.map((suite: any) => ({
            Id: suite._id,
            'Suite Name': suite.suiteName || '-',
            Squad: suite.squad || 'Unassigned',
            'Execution Order': suite.executionOrder !== undefined && suite.executionOrder !== null ? suite.executionOrder : '-',
            Status: renderStatusBadge(suite.status),
            Actions: (
              <Box display="flex" justifyContent="center">
                <IconButton size="small" color="primary" onClick={() => toast.info('Initiating suite execution pipeline')}>
                  <PlayCircleOutline sx={{ fontSize: '1.25rem' }} />
                </IconButton>
              </Box>
            )
          }));
          setRows(formattedRows);
          setOldData(formattedRows);
        }
      } catch (error) {
        console.error("Error synchronizing automation suites grid list view configuration profiles:", error);
        toast.error("Failed to fetch test suite configuration list mappings.");
      }
    }
    fetchExecutedSuites();
  }, []);

  return (
    <Box sx={{ p: 4, backgroundColor: '#fafafa', minHeight: '100vh' }}>
      <Typography variant="h5" component="h1" sx={{ fontWeight: 700, color: '#1e293b', mb: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <PlayCircleOutline sx={{ color: '#0f172a', fontSize: '1.75rem' }} /> Suite Executions
      </Typography>
      <Box sx={{ p: 2.5, backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', mb: 3 }}>
        <SearchBar placeholder="Search Suite Executions..." onChange={handleSearchOnChange} sx={{ minWidth: '240px' }} />
      </Box>
      <PaginationTable headers={headers} rows={rows} rowsPerPageProp={10} />
    </Box>
  );
}