import { Box, Typography } from '@mui/material';
import { Assessment } from '@mui/icons-material';
import PaginationTable from '@/components/common/PaginationTable';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { headers, hyperLinkHeaders } from '@/config/testCase.config';
import { toast } from 'react-toastify';
import { abortTestCaseExecution, executeTestCase, getAllTestCases } from '@/api/testCase.api';
import TestCaseHeader from '@/components/TestCase/TestCaseHeader';
import { ApiResponse } from '@/utils/api-client';
import { executeTestCaseResponse } from '@/types/testCase.types';

export default function TestCases() {
  const [rows, setRows] = useState<any[]>([]);
  const [oldData, setOldData] = useState<any[]>([]);
  const handleSearchOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = event.target.value.toLowerCase();
    const filteredRows = oldData.filter(row =>
      row['Test Case Name'].toLowerCase().includes(searchTerm) ||
      row['Status'].toLowerCase().includes(searchTerm) || 
      row['Id'].toLowerCase().includes(searchTerm)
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
          'Run Test Case': <button style={{ backgroundColor: action.status.toUpperCase() === "ACTIVE" ? "#1bba5d" : "rgb(255 225 60)", color: 'white' }}>{action.status.toUpperCase() === "ACTIVE" ? "Run" : "Cancel"}</button>,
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
  const onCellClick = async (rowData: any, cellName: string) => {
    console.log("Cell clicked:", cellName, rowData);
    if (cellName === 'Test Case Name' || cellName === 'Id')
      navigate(`/test-cases/${rowData.Id}`);
    else if (cellName === 'Run Test Case') {
      const isRunning = rowData['Run Test Case'].props.children !== "Run";
      if(isRunning){
        await abortTestCaseExecution(rowData.Id);
        toast.info(`Test case execution aborted for Test Case: ${rowData['Test Case Name']}`);
        setRows(prevRows => prevRows.map(r => r.Id === rowData.Id ? { ...r, 'Last Run Status': 'ABORTED','Run Test Case': <button style={{ backgroundColor: "#1bba5d", color: 'white' }}>Run</button> } : r));
        return;
      }
      const executeTestCaseAPIResponse: ApiResponse<executeTestCaseResponse> = await executeTestCase(rowData.Id);
      if (executeTestCaseAPIResponse.status === 200 || executeTestCaseAPIResponse.status === 304) {
        if (executeTestCaseAPIResponse.data.success){
          toast.info(`Test case execution started successfully for Test Case: ${rowData['Test Case Name']}`);
          setRows(prevRows => prevRows.map(r => r.Id === rowData.Id ? { ...r, 'Last Run At': new Date().toLocaleDateString(), 'Last Run Status': 'IN_PROGRESS','Run Test Case': <button style={{ backgroundColor: "rgb(255 225 60)", color: 'white' }}>Cancel</button> } : r));
        }
        else{
          toast.warn(`Test case execution could not be started for Test Case: ${rowData['Test Case Name']}. Reason: ${executeTestCaseAPIResponse.data.message}`);
        }
      }
      else {
        toast.error(`Error occurred while starting test case execution for Test Case: ${rowData['Test Case Name']}`);
      }
    }
  }
  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Assessment color="primary" />
        Test Cases
      </Typography>
      <TestCaseHeader searchOnchange={handleSearchOnChange} />
      <PaginationTable headers={headers} rows={rows} rowsPerPageProp={10} hyperLinkHeaders={hyperLinkHeaders} onCellClick={onCellClick} />
    </Box>
  );
}