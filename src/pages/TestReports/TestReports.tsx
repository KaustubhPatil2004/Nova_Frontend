import { Box, Chip, Typography } from '@mui/material';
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

  useEffect(() => {
    async function fetchExecutedTestCases() {
      try {
        const response = await getExecutedTestCases();
        const executedTestCases = response.data;
        console.log("Fetched Executed Test Cases:", executedTestCases);
        console.log("Response Data:", response);
        const formattedRows = executedTestCases.map((testCase) => ({
          'Test Id': testCase.testId,
          'Test Case Name': testCase.testCaseName,
          'Last Execution Status': testCase.lastExecutionStatus.toUpperCase() === 'PASSED' ? <Chip label="Passed" color="success" variant="outlined" sx={{ width: 0.5 }} /> : <Chip label="Failed" color="error" variant="outlined" sx={{ width: 0.5 }} />,
          'Last Execution Date': `${new Date(testCase.lastExecutionDate).toLocaleDateString('en-GB')} ${new Date(testCase.lastExecutionDate).toLocaleTimeString()}`,
        }));
        console.log("Executed Test Cases:", formattedRows);
        setOldData(formattedRows);
        setRows(formattedRows);
        setTotalExecutions(executedTestCases.length);
        const passedCount = executedTestCases.filter(tc => tc.lastExecutionStatus.toUpperCase() === 'PASSED').length;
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
      row['Last Execution Date'].toLowerCase().includes(searchTerm)
    );
    console.log("Filtered Rows:", filteredRows);
    setRows(filteredRows);
  }

  const onCellClick = (rowData: any, cellName: string): void => {
    if (cellName === 'Test Case Name' || cellName === 'Test Id') {
      navigate(`/test-reports/${rowData['Test Id']}`);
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
        <Assessment color="primary" />
        Test Reports
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', alignContent: 'center' }}>
        <SearchBar sx={searchFieldStyle} placeholder="Search Test Report" onChange={handleSearchOnChange} />
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1, ml: 2 }}>
          Total tests : {totalExecutions} &nbsp;  | &nbsp;
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1, ml: 2, color: 'green' }}>
          Passed tests : {passedExecutions}
        </Typography>
      </Box>

      <PaginationTable headers={headers} rows={rows} rowsPerPageProp={10} hyperLinkHeaders={hyperLinkHeaders} onCellClick={onCellClick} />
    </Box>
  );
}