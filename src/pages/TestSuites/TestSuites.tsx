import { Box, Typography, Link } from '@mui/material';
import { Storage } from '@mui/icons-material';
import PaginationTable from '@/components/common/PaginationTable';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState, useCallback } from 'react';
import { headers, hyperLinkHeaders } from '@/config/testSuite.config';
import { toast } from 'react-toastify';
import { getAllTestSuites } from '@/api/testSuite.api';
import TestSuiteHeader from '@/components/TestSuite/TestSuiteHeader';

export default function TestSuites() {
  const [rows, setRows] = useState<any[]>([]);
  const [oldData, setOldData] = useState<any[]>([]);
  const navigate = useNavigate();

  const renderStatusBadge = (statusStr: string) => {
    const isRunning = statusStr?.toUpperCase() === 'RUNNING';
    const isActive = statusStr?.toUpperCase() === 'ACTIVE' || isRunning;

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
          backgroundColor: isRunning ? 'rgba(59, 130, 246, 0.12)' : (isActive ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)'),
          color: isRunning ? '#3b82f6' : (isActive ? '#10b981' : '#ef4444'),
          border: `1px solid ${isRunning ? 'rgba(59, 130, 246, 0.2)' : (isActive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)')}`,
        }}
      >
        {statusStr || 'INACTIVE'}
      </Box>
    );
  };

  const filteredHeaders = headers.filter(h => h.headerName !== 'Suite ID');

  const handleSearchOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = event.target.value.toLowerCase();
    const filteredRows = oldData.filter(row =>
      (row['Name']?.props?.children || row['Name'] || '').toString().toLowerCase().includes(searchTerm) ||
      row['Description'].toLowerCase().includes(searchTerm) ||
      row['Status'].props.children.toLowerCase().includes(searchTerm)
    );
    setRows(filteredRows);
  };

  const fetchSuites = useCallback(async () => {
    try {
      const response = await getAllTestSuites();
      if (response.data.success) {
        const suites = response.data.data;

        const sortedSuites = [...suites].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        const formattedRows = sortedSuites.map((suite) => ({
          'Suite ID': suite.suiteId,
          'Name': (
            <Link
              component="button"
              variant="body2"
              onClick={() => navigate(`/test-suites/${suite._id}`)}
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
              {suite.name}
            </Link>
          ),
          'Description': suite.description || '-',
          'Test Cases': suite.testCases?.length || 0,
          'Execution Order': suite.executionOrder,
          'Status': renderStatusBadge(suite.status),
          'Created By': suite.createdBy,
          'Created At': new Date(suite.createdAt).toLocaleDateString(),
          '_id': suite._id,
        }));
        setOldData(formattedRows);
        setRows(formattedRows);
      }
    } catch (error) {
      console.error("Error fetching suites:", error);
      toast.error("Failed to fetch test suites.");
    }
  }, [navigate]);

  useEffect(() => {
    fetchSuites();
  }, [fetchSuites]);

  const onCellClick = (rowData: any, cellName: string) => {
    if (cellName === 'Name' || cellName === 'Suite ID') {
      navigate(`/test-suites/${rowData._id}`);
    }
  };

  return (
    <Box sx={{ p: 4, backgroundColor: '#fafafa', minHeight: '100vh' }}>
      <Typography variant="h5" component="h1" sx={{ fontFamily: 'Segoe UI', fontWeight: 700, color: '#1e293b', mb: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Storage sx={{ color: '#0f172a', fontSize: '1.75rem' }} /> Test Suites
      </Typography>

      <Box sx={{ p: 2.5, backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', mb: 3 }}>
        <TestSuiteHeader searchOnchange={handleSearchOnChange} onSuiteCreated={fetchSuites} />
      </Box>

      <PaginationTable headers={filteredHeaders} rows={rows} rowsPerPageProp={10} hyperLinkHeaders={hyperLinkHeaders} onCellClick={onCellClick} />
    </Box>
  );
}