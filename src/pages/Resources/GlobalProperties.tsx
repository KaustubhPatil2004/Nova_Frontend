import { Box, Typography, IconButton, Link, Tooltip } from '@mui/material';
import { Add as AddIcon, Edit as EditIcon } from '@mui/icons-material';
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

  const tableRows = rows.map((r) => ({
    ...r,
    // REQUIREMENT SATISFIED: Replaced raw text with Segoe UI text link triggering blue behavior exclusively on active hover
    'Global Property': (
      <Link
        component="button"
        variant="body2"
        onClick={() => { setEditRow(r); setOpenModal(true); }}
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
        {r.globalProperty}
      </Link>
    ),
    'App Environment': renderEnvironmentBadge(r.appEnvironment),
    'Value': r.value,
    'Action': (
      <Box display="flex" justifyContent="center">
        <IconButton size="small" onClick={() => { setEditRow(r); setOpenModal(true); }} sx={{ color: '#64748b', p: '4px' }}>
          <EditIcon sx={{ fontSize: '1.15rem' }} />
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
      {/* Page Title */}
      <Typography 
        variant="h5" 
        component="h1" 
        sx={{ fontFamily: 'Segoe UI', fontWeight: 700, color: '#1e293b', mb: 3 }}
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
          sx={{ fontFamily: 'Segoe UI', color: '#64748b', fontWeight: 500 }}
        >
          Manage environment variables and credentials
        </Typography>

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

      {/* Primary Data Grid View */}
      <PaginationTable 
        headers={headers} 
        rows={tableRows} 
        rowsPerPageProp={10} 
        hyperLinkHeaders={hyperLinkHeaders}
      />
      
      <GlobalPropertyModal 
        open={openModal} 
        onClose={() => setOpenModal(false)} 
        onSave={handleSave} 
        editData={editRow} 
      />
    </Box>
  );
}