import { Box, Typography } from '@mui/material';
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

  const handleSearchOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = event.target.value.toLowerCase();
    const filteredRows = oldData.filter(row =>
      row['Name'].toLowerCase().includes(searchTerm) ||
      row['Suite ID'].toLowerCase().includes(searchTerm) ||
      row['Description'].toLowerCase().includes(searchTerm) ||
      row['Status'].toLowerCase().includes(searchTerm)
    );
    setRows(filteredRows);
  };

  const fetchSuites = useCallback(async () => {
    try {
      const response = await getAllTestSuites();
      if (response.data.success) {
        const suites = response.data.data;
        const formattedRows = suites.map((suite) => ({
          'Suite ID': suite.suiteId,
          'Name': suite.name,
          'Description': suite.description || '-',
          'Test Cases': suite.testCases?.length || 0,
          'Execution Order': suite.executionOrder,
          'Status': suite.status,
          'Created By': suite.createdBy,
          'Created At': new Date(suite.createdAt).toLocaleDateString(),
          '_id': suite._id,
        }));
        setOldData(formattedRows);
        setRows(formattedRows);
      }
    } catch (error) {
      console.error("Error fetching suites:", error);
      toast.error("Failed to fetch test suites. Please try again later.");
    }
  }, []);

  useEffect(() => {
    fetchSuites();
  }, [fetchSuites]);

  const onCellClick = (rowData: any, cellName: string) => {
    if (cellName === 'Name' || cellName === 'Suite ID') {
      navigate(`/test-suites/${rowData._id}`);
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Storage color="primary" />
        Test Suites
      </Typography>
      <TestSuiteHeader 
        searchOnchange={handleSearchOnChange} 
        onSuiteCreated={fetchSuites}
      />
      <PaginationTable 
        headers={headers} 
        rows={rows} 
        rowsPerPageProp={10} 
        hyperLinkHeaders={hyperLinkHeaders} 
        onCellClick={onCellClick} 
      />
    </Box>
  );
}