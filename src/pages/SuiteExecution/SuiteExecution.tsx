import { Box, Typography } from '@mui/material';
import { PlayArrowOutlined } from '@mui/icons-material';
import PaginationTable from '@/components/common/PaginationTable';
import SearchBar from '@/components/common/SearchBar';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getAllTestSuites } from '@/api/testSuite.api';
import { executionHyperLinkHeaders } from '@/config/suiteExecutionConfig';
import { executionHeaders } from '@/config/suiteExecutionConfig';

export default function SuiteExecution() {
  const [rows, setRows] = useState<any[]>([]);
  const [oldData, setOldData] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchExecutedSuites() {
      try {
        const response = await getAllTestSuites();
        const testSuites = response.data.data;
        const formattedRows = testSuites.map((suite) => ({
          'Id': suite._id,
          'Suite Name': suite.name,
          'Execution Order': suite.executionOrder,
          'Status': suite.status,
          'Squad': suite.squad,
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
      row['Status'].toLowerCase().includes(searchTerm) ||
      row['Squad'].toLowerCase().includes(searchTerm) || 
      row['Execution Order'].toString().toLowerCase().includes(searchTerm)
    );
    console.log("Filtered Rows:", filteredRows);
    setRows(filteredRows);
  }

  const onCellClick = (rowData: any, cellName: string): void => {
    if (cellName === 'Name' || cellName === 'Id') {
      navigate(`/suite-execution/${rowData['Id']}`);
    }
  }

  const searchFieldStyle = {
    minWidth: '150px',
    '& .MuiInputBase-root': {
      height: '35px', // Example height
      fontSize: '0.85rem',
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: 'blue',         // label color when focused
    },
    mb: 2
  }
  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <PlayArrowOutlined color="primary" />
        Suite Executions
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', alignContent: 'center' }}>
        <SearchBar sx={searchFieldStyle} placeholder="Search Test Execution" onChange={handleSearchOnChange} />
      </Box>

      <PaginationTable headers={executionHeaders} rows={rows} rowsPerPageProp={10} hyperLinkHeaders={executionHyperLinkHeaders} onCellClick={onCellClick} />
    </Box>
  );
}