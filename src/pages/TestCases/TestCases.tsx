import { Box, Typography } from '@mui/material';
import { Assessment } from '@mui/icons-material';
import PaginationTable from '@/components/common/PaginationTable';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { headers, hyperLinkHeaders } from '@/config/testCase.config';
import { toast } from 'react-toastify';
import { getAllTestCases } from '@/api/testCase.api';
import TestCaseHeader from '@/components/TestCase/TestCaseHeader';

export default function TestCases() {
  const [rows, setRows] = useState<any[]>([]);
  const [oldData, setOldData] = useState<any[]>([]);
  const handleSearchOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = event.target.value.toLowerCase();
    const filteredRows = oldData.filter(row =>
      row['Test Case Name'].toLowerCase().includes(searchTerm) ||
      row['Status'].toLowerCase().includes(searchTerm)
    );
    setRows(filteredRows);
  }

  useEffect(() => {
    async function fetchActions() {
      // Fetch action data from API
      try {
        const response = await getAllTestCases();
        const actions = response.data;
        const formattedRows = actions.map((action) => ({
          Id: action._id,
          'Test Case Name': action.testName,
          Status: action.status,
          'Created At': new Date(action.createdAt).toLocaleDateString(),
          'Modified At': new Date(action.modifiedAt).toLocaleDateString(),
          'Last Run At': action.lastRunAt ? new Date(action.lastRunAt).toLocaleDateString() : 'N/A',
          'Last Run Status': action.lastRunStatus || 'N/A',
        }));
        setOldData(formattedRows);
        setRows(formattedRows);
      } catch (error) {
        console.error("Error fetching actions:", error);
        toast.error("Failed to fetch actions. Please try again later.");
      }
    }
    fetchActions();
  }, []);

  const navigate = useNavigate();
  const onRowClick = (rowData: any) => {
    navigate(`/test-cases/${rowData.Id}`);
  }
  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Assessment color="primary" />
        Test Cases
      </Typography>
      <TestCaseHeader searchOnchange={handleSearchOnChange} />
      <PaginationTable headers={headers} rows={rows} rowsPerPageProp={10} hyperLinkHeaders={hyperLinkHeaders} onRowClick={onRowClick} />
    </Box>
  );
}