import { Box, Typography, Button, IconButton } from '@mui/material';
import { Add, Edit } from '@mui/icons-material';
import { useEffect, useState } from 'react';
import PaginationTable from '@/components/common/PaginationTable';
import GlobalPropertyModal from '@/components/ResourcesModal/GlobalPropertyModal';
import { GlobalProperty } from '@/types/globalProperty';
import { editGlobalProperty, getGlobalProperties, saveGlobalProperty } from '@/api/globalProperties.api';
import { toast } from 'react-toastify';

export default function GlobalProperties() {
  const [rows, setRows] = useState<GlobalProperty[]>([]);
  const [openModal, setOpenModal] = useState(false);
  const [editRow, setEditRow] = useState<GlobalProperty | null>(null);

  const headers = [
    { headerName: 'Global Property', minWidth: 180 },
    { headerName: 'App Environment', minWidth: 150 },
    { headerName: 'Value', minWidth: 200 },
    { headerName: 'Action', minWidth: 100 }
  ];

  const renderEnvironmentBadge = (env: string) => {
    const upper = env?.toUpperCase() || 'DEFAULT';
    let bg = 'rgba(148, 163, 184, 0.08)'; 
    let color = '#64748b';
    if (upper === 'PROD' || upper === 'PRODUCTION') { bg = 'rgba(239, 68, 68, 0.08)'; color = '#dc2626'; }
    else if (upper === 'UAT') { bg = 'rgba(59, 130, 246, 0.08)'; color = '#2563eb'; }
    else if (upper === 'BETA') { bg = 'rgba(139, 92, 246, 0.08)'; color = '#7c3aed'; }
    return (
      <Box component="span" sx={{ px: 1.5, py: 0.5, borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: bg, color: color, border: `1px solid ${color}20`, display: 'inline-block' }}>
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

  const tableRows = rows.map((r) => ({
    ...r,
    'Global Property': r.globalProperty,
    'App Environment': renderEnvironmentBadge(r.appEnvironment),
    'Value': r.value,
    'Action': (
      <Box display="flex" justifyContent="center">
        <IconButton size="small" onClick={() => { setEditRow(r); setOpenModal(true); }} sx={{ color: '#64748b', p: '4px' }}>
          <Edit sx={{ fontSize: '1.15rem' }} />
        </IconButton>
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
    } catch (error) {
      console.error("Error writing global configurations:", error);
      toast.error("Failed to process transaction logic.");
    }
  };

  return (
    <Box sx={{ p: 4, backgroundColor: '#fafafa', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 700, color: '#1e293b' }}>Resources</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setEditRow(null); setOpenModal(true); }} sx={{ textTransform: 'none', borderRadius: '8px', fontWeight: 600, boxShadow: 'none', backgroundColor: '#2563eb', px: 2.5, py: 1, '&:hover': { backgroundColor: '#1d4ed8', boxShadow: 'none' } }}>
          Add Global Property
        </Button>
      </Box>

      <PaginationTable headers={headers} rows={tableRows} rowsPerPageProp={10} />
      <GlobalPropertyModal open={openModal} onClose={() => setOpenModal(false)} onSave={handleSave} editData={editRow} />
    </Box>
  );
}