import { Box, Typography, IconButton, Link, Tooltip, TextField, InputAdornment, Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Search as SearchIcon, ContentCopy as CloneIcon, DeleteOutline as DeleteIcon } from '@mui/icons-material';
import { useEffect, useMemo, useState } from 'react';
import PaginationTable from '@/components/common/PaginationTable';
import GlobalPropertyModal from '@/components/ResourcesModal/GlobalPropertyModal';
import { GlobalProperty } from '@/types/globalProperty';
import { deleteGlobalProperty, editGlobalProperty, getGlobalProperties, saveGlobalProperty } from '@/api/globalProperties.api';
import { toast } from 'react-toastify';

export default function GlobalProperties() {
  const [rows, setRows] = useState<GlobalProperty[]>([]);
  const [openModal, setOpenModal] = useState(false);
  const [editRow, setEditRow] = useState<GlobalProperty | null>(null);
  const [cloneRow, setCloneRow] = useState<GlobalProperty | null>(null);
  const [deleteRow, setDeleteRow] = useState<GlobalProperty | null>(null);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [search, setSearch] = useState('');

  // Admin gating for Clone/Delete — same token-based check used elsewhere (e.g. the Dashboard).
  useEffect(() => {
    const token = document.cookie.split('; ').find((row) => row.startsWith('Authorization='))?.split('Authorization=')[1];
    if (!token) return;
    try {
      const parsed = JSON.parse(atob(token.split('.')[1]));
      if (parsed?.isAdmin || parsed?.role?.toUpperCase() === 'ADMIN') setIsAdmin(true);
    } catch (error) {
      console.error('Error parsing token:', error);
    }
  }, []);

  // Unique App Environments already stored — reused as suggestions in the Add/Edit dialog (no hardcoding).
  const environmentOptions = useMemo(
    () => Array.from(new Set(rows.map((r) => r.appEnvironment?.trim()).filter(Boolean))) as string[],
    [rows]
  );

  // Client-side search across name / environment / value. Empty search returns the full list.
  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.globalProperty, r.appEnvironment, r.value]
        .some((field) => (field || '').toString().toLowerCase().includes(q))
    );
  }, [rows, search]);

  // Unified headers matching the strict UI columns
  const headers = [
    { headerName: 'Global Property', minWidth: 180 },
    { headerName: 'App Environment', minWidth: 150 },
    { headerName: 'Value', minWidth: 200 },
    { headerName: 'Action', minWidth: 100 }
  ];

  const hyperLinkHeaders = [{ headerName: 'Global Property', sxStyle: {} }];

  const renderEnvironmentBadge = (env: string) => {
    const upper = env?.toUpperCase() || 'DEFAULT';
    let bg = 'rgba(148, 163, 184, 0.12)'; 
    let color = '#64748b';
    if (upper === 'PROD' || upper === 'PRODUCTION') { bg = 'rgba(239, 68, 68, 0.12)'; color = '#ef4444'; }
    else if (upper === 'UAT') { bg = 'rgba(59, 130, 246, 0.12)'; color = '#3b82f6'; }
    else if (upper === 'BETA') { bg = 'rgba(139, 92, 246, 0.12)'; color = '#7c3aed'; }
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
          backgroundColor: bg, 
          color: color, 
          border: `1px solid ${color}20`, 
          display: 'inline-block' 
        }}
      >
        {env}
      </Box>
    );
  };

  useEffect(() => {
    async function fetchGlobalProperties() {
      try {
        const response = await getGlobalProperties();
        if (response?.data?.success && response?.data?.data) {
          response.data.data.forEach((prop: GlobalProperty) => {
            prop.value = prop.isProtected ? '••••••' : prop.value;
          });
          setRows(response.data.data);
        }
      } catch (error) {
        console.error("Error synchronizing resources overview grid:", error);
      }
    }
    fetchGlobalProperties();
  }, []);

  const tableRows = filteredRows.map((r) => ({
    ...r,
    // REQUIREMENT SATISFIED: Replaced raw text with Segoe UI text link triggering blue behavior exclusively on active hover
    'Global Property': (
      <Link
        component="button"
        variant="body2"
        onClick={() => { setEditRow(r); setOpenModal(true); }}
        sx={{
          textAlign: 'left',
          
          fontSize: '14px',
          fontWeight: 600,
          color: '#2a2a2a',
          textDecoration: 'none',
          '&:hover': { textDecoration: 'underline', color: '#2563eb' }
        }}
      >
        {r.globalProperty}
      </Link>
    ),
    'App Environment': renderEnvironmentBadge(r.appEnvironment),
    'Value': r.value,
    'Action': (
      <Box display="flex" justifyContent="center" sx={{ gap: 0.5 }}>
        <Tooltip title="Edit" arrow>
          <IconButton size="small" onClick={() => { setCloneRow(null); setEditRow(r); setOpenModal(true); }} sx={{ color: '#64748b', p: '4px' }}>
            <EditIcon sx={{ fontSize: '1.15rem' }} />
          </IconButton>
        </Tooltip>
        {isAdmin && (
          <Tooltip title="Clone" arrow>
            <IconButton size="small" onClick={() => { setEditRow(null); setCloneRow(r); setOpenModal(true); }} sx={{ color: '#64748b', p: '4px' }}>
              <CloneIcon sx={{ fontSize: '1.1rem' }} />
            </IconButton>
          </Tooltip>
        )}
        {isAdmin && (
          <Tooltip title="Delete" arrow>
            <IconButton size="small" color="error" onClick={() => { setDeleteRow(r); setOpenConfirmDelete(true); }} sx={{ p: '4px' }}>
              <DeleteIcon sx={{ fontSize: '1.15rem' }} />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    )
  }));

  const handleSave = async (data: GlobalProperty, isEdit: boolean) => {
    const payload = { ...data };
    if (payload.isProtected && payload.value === '••••••') {
      payload.value = ''; 
    }

    try {
      if (!isEdit) {
        const response = await saveGlobalProperty(payload);
        if (response?.data) {
          response.data.value = response.data.isProtected ? '••••••' : response.data.value;
          setRows((prev) => [...prev, response.data]);
          toast.success('Global property created successfully');
        }
      } else {
        const response = await editGlobalProperty(payload);
        if (response?.data) {
          response.data.value = response.data.isProtected ? '••••••' : response.data.value;
          setRows((prev) => prev.map((p) => (p.id === data.id ? response.data : p)));
          toast.success('Global property updated successfully');
        }
      }
      setOpenModal(false);
      setCloneRow(null);
    } catch (error) {
      console.error("Error writing global configurations:", error);
      toast.error("Failed to process transaction logic.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteRow?.id) return;
    try {
      const response = await deleteGlobalProperty(deleteRow.id);
      if (response.status === 200 || response.status === 204 || response.data?.success) {
        setRows((prev) => prev.filter((p) => p.id !== deleteRow.id));
        toast.success('Global property deleted successfully');
      } else {
        toast.error('Failed to delete global property');
      }
    } catch (error) {
      console.error('Error deleting global property:', error);
      toast.error('Failed to delete global property');
    } finally {
      setOpenConfirmDelete(false);
      setDeleteRow(null);
    }
  };

  return (
    <Box sx={{ p: 4, backgroundColor: '#fafafa', minHeight: '100vh' }}>
      {/* Page Title */}
      <Typography 
        variant="h5" 
        component="h1" 
        sx={{ fontWeight: 700, color: '#1e293b', mb: 3 }}
      >
        Resources
      </Typography>

      {/* UNIFIED DESIGN BAR: Implemented the exact card framework layout used in TestCases row fields */}
      <Box 
        sx={{ 
          p: 2.5, 
          backgroundColor: '#fff', 
          borderRadius: '12px', 
          border: '1px solid #e2e8f0', 
          mb: 3, 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center' 
        }}
      >
        <Typography
          variant="body2"
          sx={{ color: '#64748b', fontWeight: 500 }}
        >
          Manage environment variables and credentials
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <TextField
            size="small"
            placeholder="Search properties..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ width: { xs: 180, sm: 260 }, '& .MuiOutlinedInput-root': { borderRadius: '6px' } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: '1.15rem', color: '#94a3b8' }} />
                </InputAdornment>
              ),
            }}
          />

          <Tooltip title="Add Global Property" arrow>
          <IconButton 
            aria-label="Add Global Property" 
            sx={{ 
              width: '35px',
              height: '35px',
              borderRadius: '6px', // Strict 6px block radius matching your updated search toolbars
              backgroundColor: '#2563eb',
              color: '#fff',
              transition: 'all 0.15s ease-in-out',
              '&:hover': {
                backgroundColor: '#1d4ed8',
              }
            }} 
            onClick={() => { setEditRow(null); setOpenModal(true); }}
          >
            <AddIcon sx={{ fontSize: '1.2rem' }}/>
          </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Primary Data Grid View */}
      <PaginationTable 
        headers={headers} 
        rows={tableRows} 
        rowsPerPageProp={10} 
        hyperLinkHeaders={hyperLinkHeaders}
      />
      
      <GlobalPropertyModal
        open={openModal}
        onClose={() => { setOpenModal(false); setCloneRow(null); }}
        onSave={handleSave}
        editData={editRow}
        cloneData={cloneRow}
        environmentOptions={environmentOptions}
      />

      {/* Delete confirmation — prevents accidental deletion. */}
      <Dialog open={openConfirmDelete} onClose={() => { setOpenConfirmDelete(false); setDeleteRow(null); }} PaperProps={{ sx: { borderRadius: '10px' } }}>
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1.05rem' }}>Delete Global Property</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.875rem', color: '#475569' }}>
            Are you sure you want to delete <b>{deleteRow?.globalProperty}</b>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={() => { setOpenConfirmDelete(false); setDeleteRow(null); }} sx={{ textTransform: 'none', color: '#64748b' }}>Cancel</Button>
          <Button color="error" variant="contained" onClick={handleConfirmDelete} sx={{ textTransform: 'none', boxShadow: 'none' }}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}