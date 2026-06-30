import { Box, IconButton, Typography, Dialog, DialogTitle, DialogContent, DialogActions, Button, Link } from '@mui/material';
import { Assessment, CopyAllRounded, Delete } from '@mui/icons-material';
import TestActionHeader from '@/components/TestAction/TestActionHeader';
import PaginationTable from '@/components/common/PaginationTable';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { deleteAction, getAllActions } from '@/api/testAction.api';
import { contextOption } from '@/types/context.types';
import { headers, hyperLinkHeaders } from '@/config/actionConfig';
import { useNavigate } from 'react-router-dom';
import CloneActionModal from '@/components/TestAction/CloneActionModal';
import { checkActionUsage } from '@/api/testCase.api';

interface EditActionProp {
  actionData: {
    id: string;
    actionName: string;
    description: string;
    context: string;
  };
  onRefresh: (
    ActionName: string,
    Context: string,
    Description: string,
    Status: any,
    Id: string
  ) => void;
  onDelete: (id: string) => void;
}

export default function TestActions() {
  const [rows, setRows] = useState<any[]>([]);
  const [oldData, setOldData] = useState<any[]>([]);
  const navigate = useNavigate();

  // Premium UI Status Pill Badge Component
  const renderStatusBadge = (isActive: boolean) => (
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
      {isActive ? 'Active' : 'Inactive'}
    </Box>
  );

  // Dynamically filter out Id and Context headers
  const filteredHeaders = headers.filter(
    (h) => h.headerName !== 'Id' && h.headerName !== 'Context'
  );

  const handleSearchOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = event.target.value.toLowerCase();
    const filteredRows = oldData.filter((row) =>
      row['Action Name'].toLowerCase().includes(searchTerm) ||
      row['Context'].toLowerCase().includes(searchTerm) ||
      row['Description'].toLowerCase().includes(searchTerm) ||
      row['Id'].toLowerCase().includes(searchTerm)
    );
    setRows(filteredRows);
  };

  const onDelete = (actionId: string) => {
    setRows((prevRows) => prevRows.filter((row) => row.Id !== actionId));
    setOldData((prevRows) => prevRows.filter((row) => row.Id !== actionId));
  };

  const onSelectContext = (option: contextOption | null) => {
    if (option === null) return;
    const filteredRows = oldData.filter((row) =>
      row['Context'].toLowerCase().includes(option.label.toLowerCase())
    );
    setRows(filteredRows);
  };

  const onRowClick = (rowData: any) => {
    navigate(`/test-actions/${rowData.Id}`);
  };

  async function fetchActions() {
    try {
      const response = await getAllActions();
      const actions = response.data.data;

      // Sort by modifiedAt descending (newest entries first)
      const sortedActions = [...actions].sort(
        (a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime()
      );

      const formattedRows = sortedActions.map((action) => ({
        Id: action._id,
        Context: action.context || 'No Context',
        'Action Name': action.actionName,
        Description: action.description || 'No Description',
        Status: renderStatusBadge(action.isActive),
        'Created On': new Date(action.createdAt).toLocaleDateString(),
        'Last Modified On': new Date(action.modifiedAt).toLocaleDateString(),
        Edit: (
          <EditAction
            actionData={{
              id: action._id,
              actionName: action.actionName,
              description: action.description || '',
              context: action.context || 'No Context',
            }}
            onRefresh={fetchActions}
            onDelete={onDelete}
          />
        ),
      }));
      setOldData(formattedRows);
      setRows(formattedRows);
    } catch (error) {
      console.error('Error fetching actions:', error);
      toast.error('Failed to fetch actions. Please try again later.');
    }
  }

  const onEditAction = (
    ActionName: string,
    Context: string,
    Description: string,
    Status: string,
    Id: string
  ) => {
    const isActionActive = Status === 'Active';
    setRows((prevRows) => [
      ...prevRows,
      {
        Id: Id,
        Context: Context || 'No Context',
        'Action Name': ActionName,
        Description: Description || 'No Description',
        Status: renderStatusBadge(isActionActive),
        'Created On': new Date().toLocaleDateString(),
        'Last Modified On': new Date().toLocaleDateString(),
        Edit: (
          <EditAction
            actionData={{
              id: Id,
              actionName: ActionName,
              description: Description || '',
              context: Context || 'No Context',
            }}
            onRefresh={fetchActions}
            onDelete={onDelete}
          />
        ),
      },
    ]);
  };

  useEffect(() => {
    fetchActions();
  }, []);

  return (
    <Box sx={{ p: 4, backgroundColor: '#fafafa', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography
          variant="h5"
          component="h1"
          sx={{ fontWeight: 700, color: '#1e293b', display: 'flex', alignItems: 'center', gap: 1.5 }}
        >
          <Assessment sx={{ color: '#0f172a', fontSize: '1.75rem' }} />
          Test Actions
        </Typography>
      </Box>

      <Box sx={{ p: 2.5, backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', mb: 3 }}>
        <TestActionHeader
          searchOnchange={handleSearchOnChange}
          onSelectContext={onSelectContext}
        />
      </Box>

      <PaginationTable
        headers={filteredHeaders}
        rows={rows}
        rowsPerPageProp={10}
        hyperLinkHeaders={hyperLinkHeaders}
        onRowClick={onRowClick}
      />
    </Box>
  );
}

function EditAction({ actionData, onRefresh, onDelete }: EditActionProp) {
  const [openCloneModal, setOpenCloneModal] = useState(false);
  const [usageList, setUsageList] = useState<{ id: string; name: string }[]>([]);
  const [openUsageModal, setOpenUsageModal] = useState(false);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const navigate = useNavigate();

  const handleCloneButton = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenCloneModal(true);
  };

  const handleTestCaseClick = (testCaseId: string) => {
    setOpenUsageModal(false);
    navigate(`/test-cases/${testCaseId}`);
  };

  const handleDeleteClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await checkActionUsage(actionData.id);
      if (res.data.data.length > 0) {
        setUsageList(res.data.data);
        setOpenUsageModal(true);
      } else {
        setOpenConfirmDelete(true);
      }
    } catch {
      toast.error('Failed to check action usage');
    }
  };

  const handleConfirmDelete = async () => {
    try {
      const response = await deleteAction(actionData.id);
      if (response.data.statusCode >= 400) {
        toast.error('Action not found !');
      } else {
        toast.success('Action deleted successfully !');
        onDelete(actionData.id);
      }
      setOpenConfirmDelete(false);
    } catch {
      toast.error('Failed to delete action !');
    }
  };

  const handleCloneSave = (data: {
    actionId: string;
    actionName: string;
    description: string;
  }) => {
    onRefresh(
      data.actionName,
      actionData.context,
      data.description,
      'Active',
      data.actionId
    );
  };

  return (
    <>
      <Box
        onClick={(e) => e.stopPropagation()}
        display="flex"
        flexDirection="row"
        flexWrap="nowrap"
        justifyContent="center"
        alignItems="center"
        sx={{ gap: 0.5 }} // Smoothly spaces out the small buttons
      >
        {/* UPDATED: Added size="small" and fontSize="small" */}
        <IconButton onClick={handleCloneButton} size="small" sx={{ color: '#64748b' }}>
          <CopyAllRounded sx={{ fontSize: '1.15rem' }} />
        </IconButton>

        {/* UPDATED: Added size="small" and fontSize="small" */}
        <IconButton onClick={handleDeleteClick} size="small" color="error">
          <Delete sx={{ fontSize: '1.15rem' }} />
        </IconButton>

        <CloneActionModal
          open={openCloneModal}
          onClose={() => setOpenCloneModal(false)}
          actionData={actionData}
          onSave={handleCloneSave}
        />

        <Dialog open={openUsageModal} onClose={() => setOpenUsageModal(false)}>
          <DialogTitle>Cannot Delete Action</DialogTitle>
          <DialogContent>
            <Typography gutterBottom>
              This action is used in the following test cases:
            </Typography>
            <Box component="ul" sx={{ pl: 2 }}>
              {usageList.map((tc) => (
                <li key={tc.id}>
                  <Link
                    component="button"
                    variant="body1"
                    onClick={() => handleTestCaseClick(tc.id)}
                    sx={{
                      cursor: 'pointer',
                      textDecoration: 'none',
                      '&:hover': {
                        textDecoration: 'underline',
                      },
                    }}
                  >
                    {tc.name}
                  </Link>
                </li>
              ))}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenUsageModal(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        <Dialog open={openConfirmDelete} onClose={() => setOpenConfirmDelete(false)}>
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete <b>{actionData.actionName}</b>?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenConfirmDelete(false)}>Cancel</Button>
            <Button color="error" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </>
  );
}