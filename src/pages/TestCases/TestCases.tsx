import { Box, Typography, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Button, Link } from '@mui/material';
import { Assessment, CopyAllRounded, Delete } from '@mui/icons-material';
import PaginationTable from '@/components/common/PaginationTable';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { headers, hyperLinkHeaders } from '@/config/testCase.config';
import { toast } from 'react-toastify';
import { abortTestCaseExecution, executeTestCase, getAllTestCases, deleteTestCase } from '@/api/testCase.api';
import TestCaseHeader from '@/components/TestCase/TestCaseHeader';
import { ApiResponse } from '@/utils/api-client';
import { executeTestCaseResponse } from '@/types/testCase.types';
import CloneTestCaseModal from '@/components/TestCase/CloneTestCaseModal';

interface EditTestCaseProp {
  testCaseData: {
    id: string;
    testCaseName: string;
    description: string;
  };
  onRefresh: () => void;
}

export default function TestCases() {
  const [rows, setRows] = useState<any[]>([]);
  const [oldData, setOldData] = useState<any[]>([]);
  const navigate = useNavigate();

  const handleSearchOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = event.target.value.toLowerCase();
    const filteredRows = oldData.filter(row =>
      row['Test Case Name'].toLowerCase().includes(searchTerm) ||
      row['Status'].toLowerCase().includes(searchTerm) || 
      row['Id'].toLowerCase().includes(searchTerm)
    );
    setRows(filteredRows);
  };

  const fetchTestCases = async () => {
    try {
      const response = await getAllTestCases();
      const testCases = response.data;
      const formattedRows = testCases.map((testCase) => ({
        Id: testCase._id,
        'Test Case Name': testCase.testName,
        Status: testCase.status,
        'Created At': new Date(testCase.createdAt).toLocaleDateString(),
        'Modified At': new Date(testCase.modifiedAt).toLocaleDateString(),
        'Last Run At': testCase.lastRunAt ? new Date(testCase.lastRunAt).toLocaleDateString() : 'N/A',
        'Last Run Status': testCase.lastRunStatus || 'N/A',
        'Run Test Case': (
          <button 
            style={{ 
              backgroundColor: testCase.status.toUpperCase() === "ACTIVE" ? "#1bba5d" : "rgb(255 225 60)", 
              color: 'white' 
            }}
          >
            {testCase.status.toUpperCase() === "ACTIVE" ? "Run" : testCase.status}
          </button>
        ),
        'Edit': (
          <EditTestCase
            testCaseData={{
              id: testCase._id,
              testCaseName: testCase.testName,
              description: testCase.description || '',
            }}
            onRefresh={fetchTestCases}
          />
        ),
      }));
      setOldData(formattedRows);
      setRows(formattedRows);
    } catch (error) {
      console.error("Error fetching test cases:", error);
      toast.error("Failed to fetch test cases. Please try again later.");
    }
  };

  useEffect(() => {
    fetchTestCases();
  }, []);

  const onCellClick = async (rowData: any, cellName: string) => {
    console.log("Cell clicked:", cellName, rowData);
    if (cellName === 'Test Case Name' || cellName === 'Id') {
      navigate(`/test-cases/${rowData.Id}`);
    }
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
        if (executeTestCaseAPIResponse.data.success) {
          toast.info(`Test case execution started successfully for Test Case: ${rowData['Test Case Name']}`);
          setRows(prevRows => prevRows.map(r => r.Id === rowData.Id ? { ...r, 'Last Run At': new Date().toLocaleDateString(), 'Last Run Status': 'IN_PROGRESS','Run Test Case': <button style={{ backgroundColor: "rgb(255 225 60)", color: 'white' }}>Cancel</button> } : r));
        }
        else{
          toast.warn(`Test case execution could not be started for Test Case: ${rowData['Test Case Name']}. Reason: ${executeTestCaseAPIResponse.data.message}`);
        }
      } else {
        toast.error(`Error occurred while starting test case execution for Test Case: ${rowData['Test Case Name']}`);
      }
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Assessment color="primary" />
        Test Cases
      </Typography>
      <TestCaseHeader searchOnchange={handleSearchOnChange} />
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

function EditTestCase({ testCaseData, onRefresh }: EditTestCaseProp) {
  const navigate = useNavigate();
  const [openCloneModal, setOpenCloneModal] = useState(false);
  const [usageList, _setUsageList] = useState<{ id: string; name: string }[]>([]);
  const [openUsageModal, setOpenUsageModal] = useState(false);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

  const handleCloneButton = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault(); // Add this
    setOpenCloneModal(true);
  };

  const handleDeleteClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault(); // Add this
    // try {
    //   const res = await checkTestCaseUsage(testCaseData.id);
    //   console.log("Check test case usage response: ", res);
    //   if (res.data.data && res.data.data.length > 0) {
    //     setUsageList(res.data.data);
    //     setOpenUsageModal(true);
    //   } else {
    //     setOpenConfirmDelete(true);
    //   }
    // } catch (error) {
    //   console.error('Error checking test case usage:', error);
    //   toast.error('Failed to check test case usage');
    // }
    setOpenConfirmDelete(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteTestCase(testCaseData.id);
      toast.success('Test Case deleted successfully');
      setOpenConfirmDelete(false);
      onRefresh();
    } catch (error) {
      console.error('Error deleting test case:', error);
      toast.error('Failed to delete test case');
    }
  };

  const handleCloneSave = (_data: {
    testCaseId: string;
    testCaseName: string;
    description: string;
  }) => {
    onRefresh();
    setOpenCloneModal(false);
    toast.success('Test Case cloned successfully');
  };

  const handleTestSuiteClick = (testSuiteId: string) => {
    setOpenUsageModal(false);
    navigate(`/test-suites/${testSuiteId}`);
  };

  return (
    <>
      <Box onClick={(e) => e.stopPropagation()}>
        <IconButton onClick={handleCloneButton}>
          <CopyAllRounded />
        </IconButton>
        <IconButton onClick={handleDeleteClick} color="error">
          <Delete />
        </IconButton>

        <CloneTestCaseModal
          open={openCloneModal}
          onClose={() => setOpenCloneModal(false)}
          testCaseData={testCaseData}
          onSave={handleCloneSave}
        />
      </Box>

      <Dialog 
        open={openUsageModal} 
        onClose={() => setOpenUsageModal(false)}
        onClick={(e) => e.stopPropagation()}
      >
        <DialogTitle>Cannot Delete Test Case</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            This test case is used in the following test suites:
          </Typography>
          <Box component="ul" sx={{ pl: 2 }}>
            {usageList.map((ts) => (
              <li key={ts.id}>
                <Link
                  component="button"
                  variant="body1"
                  onClick={() => handleTestSuiteClick(ts.id)}
                  sx={{
                    cursor: 'pointer',
                    textDecoration: 'none',
                    '&:hover': {
                      textDecoration: 'underline',
                    },
                  }}
                >
                  {ts.name}
                </Link>
              </li>
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenUsageModal(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog 
        open={openConfirmDelete} 
        onClose={() => setOpenConfirmDelete(false)}
        onClick={(e) => e.stopPropagation()}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete <b>{testCaseData.testCaseName}</b>?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            This test case will be soft deleted and marked as inactive.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenConfirmDelete(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={handleConfirmDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}