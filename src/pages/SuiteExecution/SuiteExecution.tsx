import { Box, Typography } from '@mui/material';
import { PlayArrowOutlined } from '@mui/icons-material';
import PaginationTable from '@/components/common/PaginationTable';
import SearchBar from '@/components/common/SearchBar';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getAllTestSuites } from '@/api/testSuite.api';
import { executionHeaders } from '@/config/suiteExecutionConfig';

export default function SuiteExecution() {
  const [rows, setRows] = useState<any[]>([]);
  const [oldData, setOldData] = useState<any[]>([]);
  const navigate = useNavigate();

  // Premium UI Status Pill Component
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

  // Dynamically filter out Id header column
  const filteredHeaders = executionHeaders.filter(h => h.headerName !== 'Id');

  // Declares Suite Name as an actionable link column without injecting cluttering styles
  const updatedHyperLinkHeaders = [{ headerName: 'Suite Name', sxStyle: {} }];

  useEffect(() => {
    async function fetchExecutedSuites() {
      try {
        const response = await getAllTestSuites();
        const testSuites = response.data.data;

        // Sort descending by creation timestamp (newest runs first)
        const sortedSuites = [...testSuites].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        const formattedRows = sortedSuites.map((suite) => ({
          'Id': suite._id,
          'Suite Name': suite.name,
          'Execution Order': suite.executionOrder,
          'Status': renderStatusBadge(suite.status),
          'Squad': suite.squad || 'UNASSIGNED',
        }));
        setOldData(formattedRows);
        setRows(formattedRows);
      } catch (error) {
        console.error("Error fetching executed test cases:", error);
        toast.error("Failed to fetch executed test cases. Please try again later.");
      }
    }
    fetchExecutedSuites();
  }, []);

  const handleSearchOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = event.target.value.toLowerCase();
    const filteredRows = oldData.filter(row =>
      row['Suite Name'].toLowerCase().includes(searchTerm) ||
      row['Id'].toLowerCase().includes(searchTerm) ||
      row['Status'].props.children.toLowerCase().includes(searchTerm) ||
      row['Squad'].toLowerCase().includes(searchTerm) || 
      row['Execution Order'].toString().toLowerCase().includes(searchTerm)
    );
    setRows(filteredRows);
  };

  const onCellClick = (rowData: any, cellName: string): void => {
    if (cellName === 'Suite Name' || cellName === 'Id') {
      navigate(`/suite-execution/${rowData['Id']}`);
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
          <PlayArrowOutlined sx={{ color: '#0f172a', fontSize: '1.75rem' }} />
          Suite Executions
        </Typography>
      </Box>

      <Box sx={{ p: 2.5, backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', mb: 3, display: 'flex', alignItems: 'center' }}>
        <SearchBar sx={searchFieldStyle} placeholder="Search Test Execution..." onChange={handleSearchOnChange} />
      </Box>

      <PaginationTable 
        headers={filteredHeaders} 
        rows={rows} 
        rowsPerPageProp={10} 
        hyperLinkHeaders={updatedHyperLinkHeaders} 
        onCellClick={onCellClick} 
      />
    </Box>
  );
}