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
    Status: string,
    Id: string
  ) => void;
  onDelete : (id: string) => void;
}

export default function TestActions() {
  const [rows, setRows] = useState<any[]>([]);
  const [oldData, setOldData] = useState<any[]>([]);
  const navigate = useNavigate();

  const handleSearchOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = event.target.value.toLowerCase();
    const filteredRows = oldData.filter((row) =>
      row['Action Name'].toLowerCase().includes(searchTerm) ||
      row['Context'].toLowerCase().includes(searchTerm) ||
      row['Description'].toLowerCase().includes(searchTerm) ||
      row['Status'].toLowerCase().includes(searchTerm) ||
      row['Id'].toLowerCase().includes(searchTerm)
    );
    setRows(filteredRows);
  };

  const onDelete = (actionId:string) => {
    setRows((prevRows) => prevRows.filter((row) => row.Id !== actionId));
    setOldData((prevRows) => prevRows.filter((row) => row.Id !== actionId));
  }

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

  const onEditAction = (
    ActionName: string,
    Context: string,
    Description: string,
    Status: string,
    Id: string
  ) => {
    setRows((prevRows) => [
      ...prevRows,
      {
        Id: Id,
        Context: Context || 'No Context',
        'Action Name': ActionName,
        Description: Description || 'No Description',
        Status: Status || 'Inactive',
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
            onRefresh={onEditAction}
            onDelete={onDelete}
          />
        ),
      },
    ]);
  };

  useEffect(() => {
    async function fetchActions() {
      try {
        const response = await getAllActions();
        const actions = response.data.data;
        const formattedRows = actions.map((action) => ({
          Id: action._id,
          Context: action.context || 'No Context',
          'Action Name': action.actionName,
          Description: action.description || 'No Description',
          Status: action.isActive ? 'Active' : 'Inactive',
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

    fetchActions();
  }, []);

  return (
    <Box sx={{ p: 2 }}>
      <Typography
        variant="h5"
        component="h1"
        gutterBottom
        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
      >
        <Assessment color="primary" />
        Test Actions
      </Typography>
      <TestActionHeader
        searchOnchange={handleSearchOnChange}
        onSelectContext={onSelectContext}
      />
      <PaginationTable
        headers={headers}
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
    setOpenUsageModal(false); // Close modal
    navigate(`/test-cases/${testCaseId}`); // Navigate to test case
  };

  const handleDeleteClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await checkActionUsage(actionData.id);
      console.log("Check action uses response: ", res);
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
    console.log('Cloned Action Payload:', data);
  };

  return (
    <>
      <Box onClick={(e) => e.stopPropagation()} display="flex" flexDirection={"row"} flexWrap={"nowrap"}>
        <IconButton onClick={handleCloneButton}>
          <CopyAllRounded />
        </IconButton>
        <IconButton onClick={handleDeleteClick}>
          <Delete />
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