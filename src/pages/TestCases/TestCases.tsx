import { Box, Typography, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import { Assessment, CopyAllRounded, Delete, PlayArrow, Stop } from '@mui/icons-material';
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

  const renderStatusBadge = (statusStr: string) => {
    const isActive = statusStr?.toUpperCase() === 'ACTIVE';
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
          backgroundColor: isActive ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
          color: isActive ? '#10b981' : '#ef4444',
          border: `1px solid ${isActive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
        }}
      >
        {statusStr || 'INACTIVE'}
      </Box>
    );
  };

  const renderRunStatusBadge = (status?: string) => {
    if (!status || status === 'N/A') return <Typography variant="body2" sx={{ color: '#94a3b8' }}>—</Typography>;
    
    let bg = 'rgba(148, 163, 184, 0.12)';
    let color = '#64748b';
    
    const upperStatus = status.toUpperCase();
    if (upperStatus === 'PASSED') { bg = 'rgba(16, 185, 129, 0.12)'; color = '#10b981'; }
    else if (upperStatus === 'FAILED') { bg = 'rgba(239, 68, 68, 0.12)'; color = '#ef4444'; }
    else if (upperStatus === 'IN_PROGRESS') { bg = 'rgba(59, 130, 246, 0.12)'; color = '#3b82f6'; }
    else if (upperStatus === 'ABORTED') { bg = 'rgba(245, 158, 11, 0.12)'; color = '#f59e0b'; }

    return (
      <Box component="span" sx={{ px: 1.2, py: 0.4, borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: bg, color: color }}>
        {status}
      </Box>
    );
  };

  const filteredHeaders = headers.filter((h: any) => h.headerName !== 'Id');

  const handleSearchOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = event.target.value.toLowerCase();
    const filteredRows = oldData.filter(row =>
      row['Test Case Name'].toLowerCase().includes(searchTerm) ||
      row['Status'].props.children.toLowerCase().includes(searchTerm) || 
      row['Id'].toLowerCase().includes(searchTerm)
    );
    setRows(filteredRows);
  };

  const fetchTestCases = async () => {
    try {
      const response = await getAllTestCases();
      const testCases = response.data;
      
      const sortedTestCases = [...testCases].sort(
        (a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime()
      );

      const formattedRows = sortedTestCases.map((testCase) => {
        const isActive = testCase.status?.toUpperCase() === "ACTIVE";
        const isExecutionRunning = testCase.lastRunStatus === 'IN_PROGRESS';

        return {
          Id: testCase._id,
          'Test Case Name': testCase.testName,
          Status: renderStatusBadge(testCase.status),
          'Created At': new Date(testCase.createdAt).toLocaleDateString(),
          'Modified At': new Date(testCase.modifiedAt).toLocaleDateString(),
          'Last Run At': testCase.lastRunAt ? new Date(testCase.lastRunAt).toLocaleDateString() : 'N/A',
          'Last Run Status': renderRunStatusBadge(testCase.lastRunStatus),
          'Run Test Case': (
            <Box display="flex" justifyContent="center">
              <Button
                variant="contained"
                size="small"
                startIcon={isExecutionRunning ? <Stop /> : <PlayArrow />}
                disabled={!isActive && !isExecutionRunning} 
                sx={{
                  textTransform: 'none',
                  borderRadius: '6px',
                  fontWeight: 600,
                  boxShadow: 'none',
                  backgroundColor: isExecutionRunning ? '#ef4444' : '#10b981',
                  color: '#fff',
                  '&:hover': {
                    backgroundColor: isExecutionRunning ? '#dc2626' : '#059669',
                    boxShadow: 'none',
                  },
                  '&.Mui-disabled': {
                    backgroundColor: '#e2e8f0',
                    color: '#94a3b8'
                  }
                }}
              >
                {isExecutionRunning ? "Abort" : "Run"}
              </Button>
            </Box>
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
        };
      });
      setOldData(formattedRows);
      setRows(formattedRows);
    } catch (error) {
      console.error("Error fetching test cases:", error);
      toast.error("Failed to fetch test cases.");
    }
  };

  useEffect(() => {
    fetchTestCases();
  }, []);

  const onCellClick = async (rowData: any, cellName: string) => {
    if (cellName === 'Test Case Name' || cellName === 'Id') {
      navigate(`/test-cases/${rowData.Id}`);
    }
    else if (cellName === 'Run Test Case') {
      const isRunning = rowData['Last Run Status']?.props?.children === 'IN_PROGRESS';
      
      if (isRunning) {
        // FIXED: Wrapped in a try/catch error boundary to manage structural network/transport timeouts cleanly
        try {
          const response = await abortTestCaseExecution(rowData.Id) as any;
          if (response?.status === 200 || response?.data?.success) {
            toast.info(`Test case execution aborted for Test Case: ${rowData['Test Case Name']}`);
            fetchTestCases();
          } else {
            toast.error(`Failed to abort execution: ${response?.data?.message || 'Server rejected request'}`);
          }
        } catch (err) {
          console.error("Network rejection during runtime abort action:", err);
          toast.error("Network error. Could not reach execution server.");
        }
        return;
      }
      
      // FIXED: Wrapped in a try/catch error boundary to handle runtime execution failures safely
      try {
        const executeTestCaseAPIResponse: ApiResponse<executeTestCaseResponse> = await executeTestCase(rowData.Id);
        if (executeTestCaseAPIResponse.status === 200 || executeTestCaseAPIResponse.status === 304) {
          if (executeTestCaseAPIResponse.data.success) {
            toast.info(`Test case execution started successfully for Test Case: ${rowData['Test Case Name']}`);
            fetchTestCases();
          } else {
            toast.warn(`Test case execution could not be started: ${executeTestCaseAPIResponse.data.message}`);
          }
        } else {
          toast.error(`Error occurred while starting test case execution.`);
        }
      } catch (err) {
        console.error("Network rejection during case spin-up handler:", err);
        toast.error("Network communication failure. Execution runner could not be initialized.");
      }
    }
  };

  return (
    <Box sx={{ p: 4, backgroundColor: '#fafafa', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 700, color: '#1e293b', display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Assessment sx={{ color: '#0f172a', fontSize: '1.75rem' }} />
          Test Cases
        </Typography>
      </Box>
      <Box sx={{ p: 2.5, backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', mb: 3 }}>
        <TestCaseHeader searchOnchange={handleSearchOnChange} />
      </Box>
      <PaginationTable 
        headers={filteredHeaders} 
        rows={rows} 
        rowsPerPageProp={10} 
        hyperLinkHeaders={hyperLinkHeaders} 
        onCellClick={onCellClick} 
      />
    </Box>
  );
}

function EditTestCase({ testCaseData, onRefresh }: EditTestCaseProp) {
  const [openCloneModal, setOpenCloneModal] = useState(false);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

  return (
    <>
      <Box onClick={(e) => e.stopPropagation()} display="flex" flexDirection="row" flexWrap="nowrap" justifyContent="center" alignItems="center" sx={{ gap: 0.5 }}>
        <IconButton onClick={(e) => { e.stopPropagation(); setOpenCloneModal(true); }} size="small" sx={{ color: '#64748b' }}>
          <CopyAllRounded sx={{ fontSize: '1.15rem' }} />
        </IconButton>
        <IconButton onClick={(e) => { e.stopPropagation(); setOpenConfirmDelete(true); }} size="small" color="error">
          <Delete sx={{ fontSize: '1.15rem' }} />
        </IconButton>

        <CloneTestCaseModal
          open={openCloneModal}
          onClose={() => setOpenCloneModal(false)}
          testCaseData={testCaseData}
          onSave={() => { onRefresh(); setOpenCloneModal(false); toast.success('Test Case cloned successfully'); }}
        />
      </Box>

      <Dialog open={openConfirmDelete} onClose={() => setOpenConfirmDelete(false)} onClick={(e) => e.stopPropagation()}>
        <DialogTitle sx={{ fontWeight: 700 }}>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete <b>{testCaseData.testCaseName}</b>?</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenConfirmDelete(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={async () => {
            try {
              const response = await deleteTestCase(testCaseData.id) as any;
              // FIXED: Validating server payload response properties instead of processing unconditionally
              if (response?.status === 200 || response?.data?.success) {
                toast.success('Test Case deleted successfully');
                setOpenConfirmDelete(false);
                onRefresh();
              } else {
                toast.error(`Deletion rejected: ${response?.data?.message || 'Server constraint rule error'}`);
              }
            } catch {
              toast.error('Failed to delete test case');
            }
          }} sx={{ boxShadow: 'none' }}>Delete</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}