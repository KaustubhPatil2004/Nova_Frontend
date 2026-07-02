import { Box, Typography, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Button, Link } from '@mui/material';
import { Assessment, CopyAllRounded, Delete } from '@mui/icons-material';
import TestActionHeader from '@/components/TestAction/TestActionHeader';
import PaginationTable from '@/components/common/PaginationTable';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { deleteAction, getAllActions } from '@/api/testAction.api';
import { headers, hyperLinkHeaders } from '@/config/actionConfig';
import { useNavigate } from 'react-router-dom';
import CloneActionModal from '@/components/TestAction/CloneActionModal';
import { checkActionUsage } from '@/api/testCase.api';
import { contextOption } from '@/types/context.types';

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
  onDelete: (id: string) => void;
}

export default function TestActions() {
  const [rows, setRows] = useState<any[]>([]);
  const [oldData, setOldData] = useState<any[]>([]);
  const navigate = useNavigate();

  const filteredHeaders = headers.filter((h: any) => h.headerName !== 'Id');

  const handleSearchOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = event.target.value.toLowerCase();
    const filteredRows = oldData.filter((row) =>
      (row['Action Name']?.props?.children || row['Action Name'] || '').toString().toLowerCase().includes(searchTerm) ||
      row['Context'].toLowerCase().includes(searchTerm) ||
      row['Description'].toLowerCase().includes(searchTerm) ||
      row['Status'].props.children.toLowerCase().includes(searchTerm)
    );
    setRows(filteredRows);
  };

  const onSelectContext = (option: contextOption | null) => {
    if (option === null) return;
    const filteredRows = oldData.filter((row) =>
      row['Context'].toLowerCase().includes(option.label.toLowerCase())
    );
    setRows(filteredRows);
  };

  const onCellClick = (rowData: any, cellName: string) => {
    if (cellName === 'Action Name') {
      navigate(`/test-actions/${rowData.Id}`);
    }
  };

  const renderStatusBadge = (statusStr: string) => {
    const isActive = statusStr?.toUpperCase() === 'ACTIVE' || statusStr === 'true';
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
          border: `1px solid ${isActive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}` 
        }}
      >
        {isActive ? 'ACTIVE' : 'INACTIVE'}
      </Box>
    );
  };

  useEffect(() => {
    async function fetchActions() {
      try {
        const response = await getAllActions();
        const actions = response.data.data;
        const formattedRows = actions.map((action) => ({
          Id: action._id,
          'Action Name': (
            <Link
              component="button"
              variant="body2"
              onClick={() => navigate(`/test-actions/${action._id}`)}
              sx={{
                textAlign: 'left',
                fontFamily: 'Segoe UI',
                fontSize: '14px',
                fontWeight: 600,
                color: '#2a2a2a',
                textDecoration: 'none',
                '&:hover': { textDecoration: 'underline', color: '#2563eb' }
              }}
            >
              {action.actionName}
            </Link>
          ),
          Context: action.context || 'No Context',
          Description: action.description || 'No Description',
          Status: renderStatusBadge(action.isActive ? 'ACTIVE' : 'INACTIVE'),
          'Created On': new Date(action.createdAt).toLocaleDateString(),
          'Last Modified On': new Date(action.modifiedAt).toLocaleDateString(),
          Edit: (
            <EditAction actionData={{ id: action._id, actionName: action.actionName, description: action.description || '', context: action.context || 'No Context' }} onRefresh={fetchActions} onDelete={(id) => setRows(prev => prev.filter(r => r.Id !== id))} />
          ),
        }));
        setOldData(formattedRows);
        setRows(formattedRows);
      } catch (error) { toast.error('Failed to fetch actions.'); }
    }
    fetchActions();
  }, []);

  return (
    <Box sx={{ p: 4, backgroundColor: '#fafafa', minHeight: '100vh' }}>
      <Typography variant="h5" sx={{ fontFamily: 'Segoe UI', fontWeight: 700, color: '#1e293b', mb: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Assessment sx={{ fontSize: '1.75rem' }} /> Test Actions
      </Typography>
      
      <Box sx={{ p: 2.5, backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', mb: 3 }}>
        <TestActionHeader searchOnchange={handleSearchOnChange} onSelectContext={onSelectContext} />
      </Box>

      <PaginationTable headers={filteredHeaders} rows={rows} rowsPerPageProp={10} hyperLinkHeaders={hyperLinkHeaders} onCellClick={onCellClick} />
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

  const handleCloneSave = (data: { actionId: string; actionName: string; description: string; }) => {
    onRefresh(data.actionName, actionData.context, data.description, 'Active', data.actionId);
  };

  return (
    <>
      <Box onClick={(e) => e.stopPropagation()} display="flex" flexDirection={"row"} flexWrap={"nowrap"} sx={{ gap: 0.5 }}>
        <IconButton size="small" sx={{ color: '#64748b', p: '4px' }} onClick={handleCloneButton}>
          <CopyAllRounded sx={{ fontSize: '1.15rem' }} />
        </IconButton>
        <IconButton size="small" color="error" sx={{ p: '4px' }} onClick={handleDeleteClick}>
          <Delete sx={{ fontSize: '1.15rem' }} />
        </IconButton>
        
        <CloneActionModal open={openCloneModal} onClose={() => setOpenCloneModal(false)} actionData={actionData} onSave={handleCloneSave} />

        <Dialog open={openUsageModal} onClose={() => setOpenUsageModal(false)} PaperProps={{ sx: { borderRadius: '10px' } }}>
          <DialogTitle sx={{ fontFamily: 'Segoe UI', fontWeight: 700, fontSize: '1.05rem' }}>Cannot Delete Action</DialogTitle>
          <DialogContent>
            <Typography gutterBottom sx={{ fontFamily: 'Segoe UI', fontSize: '0.875rem', color: '#475569', mb: 1.5 }}>
              This action is used in the following test cases:
            </Typography>
            <Box component="ul" sx={{ pl: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {usageList.map((tc) => (
                <li key={tc.id}>
                  <Link component="button" variant="body2" onClick={() => handleTestCaseClick(tc.id)} sx={{ cursor: 'pointer', textDecoration: 'none', color: '#2563eb', fontWeight: 600, '&:hover': { textDecoration: 'underline' } }}>
                    {tc.name}
                  </Link>
                </li>
              ))}
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 2, pt: 0 }}>
            <Button onClick={() => setOpenUsageModal(false)} sx={{ textTransform: 'none', color: '#64748b', fontFamily: 'Segoe UI' }}>Close</Button>
          </DialogActions>
        </Dialog>

        <Dialog open={openConfirmDelete} onClose={() => setOpenConfirmDelete(false)} PaperProps={{ sx: { borderRadius: '10px' } }}>
          <DialogTitle sx={{ fontFamily: 'Segoe UI', fontWeight: 700, fontSize: '1.05rem' }}>Confirm Delete</DialogTitle>
          <DialogContent>
            <Typography sx={{ fontFamily: 'Segoe UI', fontSize: '0.875rem', color: '#475569' }}>Are you sure you want to delete <b>{actionData.actionName}</b>?</Typography>
          </DialogContent>
          <DialogActions sx={{ p: 2, pt: 0 }}>
            <Button onClick={() => setOpenConfirmDelete(false)} sx={{ textTransform: 'none', color: '#64748b', fontFamily: 'Segoe UI' }}>Cancel</Button>
            <Button color="error" variant="contained" onClick={handleConfirmDelete} sx={{ textTransform: 'none', boxShadow: 'none', fontFamily: 'Segoe UI' }}>Delete</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </>
  );
}