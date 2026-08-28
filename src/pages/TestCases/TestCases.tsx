import { Box, Typography, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Button, Link, Tooltip } from '@mui/material';
import { Assessment, CopyAllRounded, Delete, PlayArrow, Stop } from '@mui/icons-material';
import PaginationTable from '@/components/common/PaginationTable';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { headers, hyperLinkHeaders } from '@/config/testCase.config';
import { toast } from 'react-toastify';
// RESTORED: API endpoints for running and aborting execution
import { abortTestCaseExecution, executeTestCase, getAllTestCases, deleteTestCase } from '@/api/testCase.api';
import TestCaseHeader from '@/components/TestCase/TestCaseHeader';
import CloneTestCaseModal from '@/components/TestCase/CloneTestCaseModal';

interface EditTestCaseProp {
  testCaseData: {
    id: string;
    testCaseName: string;
    description: string;
    workflowId?: string;
  };
  onRefresh: () => void;
  onDeleteSuccess: (id: string) => void;
}

export default function TestCases() {
  const [rows, setRows] = useState<any[]>([]);
  const [oldData, setOldData] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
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

  const filterRowsByTerm = (data: any[], term: string) => {
    if (!term) return data;
    return data.filter(row =>
      (row['rawName'] || '').toLowerCase().includes(term) ||
      (row['Id'] || '').toLowerCase().includes(term) ||
      row['Status'].props.children.toLowerCase().includes(term)
    );
  };

  const handleSearchOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const term = event.target.value.toLowerCase();
    setSearchTerm(term);
    setRows(filterRowsByTerm(oldData, term));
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
          rawName: testCase.testName,
          'Workflow Name': (                          
            <Link
              component="button"
              variant="body2"
              onClick={() => navigate(`/work-flows/${testCase._id}`)}
              sx={{
                textAlign: 'left',
                
                fontSize: '14px',
                fontWeight: 600,
                color: '#2a2a2a',
                textDecoration: 'none',
                '&:hover': { textDecoration: 'underline', color: '#2563eb' }
              }}
            >
              {testCase.testName}
            </Link>
          ),
          'Workflow ID': testCase.workflowId || '—',
          Status: renderStatusBadge(testCase.status),
          'Created At': new Date(testCase.createdAt).toLocaleDateString(),
          'Modified At': new Date(testCase.modifiedAt).toLocaleDateString(),
          'Last Run At': testCase.lastRunAt ? new Date(testCase.lastRunAt).toLocaleDateString() : 'N/A',
          'Last Run Status': renderRunStatusBadge(testCase.lastRunStatus),
          'Run Workflow': ( 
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
                workflowId: testCase.workflowId,
              }}
              onRefresh={fetchTestCases}
              onDeleteSuccess={(id) => {
                setRows(prev => prev.filter(row => row.Id !== id));
                setOldData(prev => prev.filter(row => row.Id !== id));
              }}
            />
          ),
        };
      });
      setOldData(formattedRows);
      setRows(filterRowsByTerm(formattedRows, searchTerm));
    } catch (error) {
      console.error("Error fetching workflows:", error);
      toast.error("Failed to fetch workflows.");
    }
  };

  useEffect(() => {
    fetchTestCases();
  }, []);

  // const handleDelete = async (id: string, name: string) => {
  //   try {
  //     const response = await deleteTestCase(id) as any;
  //     if (response?.status === 200 || response?.status === 204) {
  //       toast.success('Workflow deleted successfully');
  //       // Now setRows is available here in the parent scope!
  //       setRows(prev => prev.filter(row => row.Id !== id));
  //       setOldData(prev => prev.filter(row => row.Id !== id));
  //     } else {
  //       toast.error(`Deletion failed: ${response?.data?.message || 'Server error'}`);
  //     }
  //   } catch {
  //     toast.error('Failed to communicate with server');
  //   }
  // };

  // RESTORED: Re-wired click callback matrix back into PaginationTable cells
  const onCellClick = async (rowData: any, cellName: string) => {
    if (cellName === 'Workflow Name' || cellName === 'Id') {
      navigate(`/work-flows/${rowData.Id}`);
    }
    else if (cellName === 'Run Workflow') {
      const isRunning = rowData['Last Run Status']?.props?.children === 'IN_PROGRESS';

      if (isRunning) {
        try {
          const response = await abortTestCaseExecution(rowData.Id) as any;
          if (response?.status === 200 && response?.data?.success) {
            toast.info(`Test case execution aborted for: ${rowData.rawName}`);
            fetchTestCases();
          } else {
            toast.error(`Failed to abort execution: ${response?.data?.message || 'Server error'}`);
          }
        } catch (err) {
          console.error("Abort communication rejection:", err);
          toast.error("Network error. Could not reach execution server.");
        }
        return;
      }

      try {
        const response = await executeTestCase(rowData.Id);
        if (response.status === 200 || response.status === 304) {
          if (response.data.success) {
            toast.info(`Workflow execution started for: ${rowData.rawName}`);
            fetchTestCases();
          } else {
            toast.warn(`Could not start execution: ${response.data.message}`);
          }
        } else {
          toast.error(`Error occurred while starting workflow execution.`);
        }
      } catch (err) {
        console.error("Execution spinner connection error:", err);
        toast.error("Network communication failure. Execution runner could not be initialized.");
      }
    }
  };

  return (
    <Box sx={{ p: 4, backgroundColor: '#fafafa', minHeight: '100vh' }}>
      <Typography variant="h5" component="h1" sx={{ fontWeight: 700, color: '#1e293b', mb: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Assessment sx={{ color: '#0f172a', fontSize: '1.75rem' }} /> Workflows
      </Typography>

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

function EditTestCase({ testCaseData, onRefresh, onDeleteSuccess }: EditTestCaseProp) {
  const [openCloneModal, setOpenCloneModal] = useState(false);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

  return (
    <>
      <Box onClick={(e) => e.stopPropagation()} display="flex" flexDirection="row" flexWrap="nowrap" justifyContent="center" alignItems="center" sx={{ gap: 0.5 }}>
        <Tooltip title="Clone Workflow" arrow>
          <IconButton onClick={(e) => { e.stopPropagation(); setOpenCloneModal(true); }} size="small" sx={{ color: '#64748b', p: '4px' }}>
            <CopyAllRounded sx={{ fontSize: '1.15rem' }} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Delete Workflow" arrow>
          <IconButton onClick={(e) => { e.stopPropagation(); setOpenConfirmDelete(true); }} size="small" color="error" sx={{ p: '4px' }}>
            <Delete sx={{ fontSize: 18 }} />
          </IconButton>
        </Tooltip>

        <CloneTestCaseModal
          open={openCloneModal}
          onClose={() => setOpenCloneModal(false)}
          testCaseData={testCaseData}
          onSave={() => { onRefresh(); setOpenCloneModal(false); toast.success('Workflow cloned successfully'); }}
        />
      </Box>

      <Dialog open={openConfirmDelete} onClose={() => setOpenConfirmDelete(false)} onClick={(e) => e.stopPropagation()} PaperProps={{ sx: { borderRadius: '10px' } }}>
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1.05rem' }}>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.875rem', color: '#475569' }}>Are you sure you want to delete <b>{testCaseData.testCaseName}</b>?</Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={() => setOpenConfirmDelete(false)} sx={{ textTransform: 'none', color: '#64748b' }}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={async () => {
              try {
                const response = await deleteTestCase(testCaseData.id) as any;
                console.log("Delete API Response:", response);

                // 1. Check if the deletion was successful
                // Some backends return 200/204, some return { success: true }
                const isSuccess = response?.status === 200 || response?.status === 204 || response?.data?.success === true;

                if (isSuccess) {
                  toast.success('Workflow deleted successfully');

                  // 2. Perform UI Updates
                  onDeleteSuccess(testCaseData.id); // This triggers the filter update in the parent

                  // 3. THIS IS THE MISSING PIECE: Force close the modal
                  setOpenConfirmDelete(false);
                } else {
                  toast.error(`Deletion failed: ${response?.data?.message || 'Server error'}`);
                }
              } catch (err) {
                toast.error('Failed to communicate with server');
              }
            }}
            sx={{ textTransform: 'none', boxShadow: 'none' }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}