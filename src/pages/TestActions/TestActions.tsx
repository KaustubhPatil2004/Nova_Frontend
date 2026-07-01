import { Box, Typography, IconButton } from '@mui/material';
import { Construction, CopyAllRounded, Delete } from '@mui/icons-material';
import PaginationTable from '@/components/common/PaginationTable';
import SearchBar from '@/components/common/SearchBar';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getAllActions } from '@/api/testAction.api'; 

const headers = [
  { headerName: 'Action Name', minWidth: 200 },
  { headerName: 'Context', minWidth: 140 },
  { headerName: 'Description', minWidth: 220 },
  { headerName: 'Status', minWidth: 130 },
  { headerName: 'Created On', minWidth: 150 },
  { headerName: 'Edit', minWidth: 100 }
];

const hyperLinkHeaders = [{ headerName: 'Action Name', sxStyle: {} }];

export default function TestActions() {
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
          border: `1px solid ${isActive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}` 
        }}
      >
        {statusStr || 'INACTIVE'}
      </Box>
    );
  };

  const filteredHeaders = headers.filter((h: any) => h.headerName !== 'Id');

  const handleSearchOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = event.target.value.toLowerCase();
    setRows(oldData.filter(row =>
      (row['Action Name'] || '').toLowerCase().includes(searchTerm) ||
      (row['Context'] || '').toLowerCase().includes(searchTerm) ||
      (row['Description'] || '').toLowerCase().includes(searchTerm) ||
      (row['Status']?.props?.children || '').toLowerCase().includes(searchTerm)
    ));
  };

  useEffect(() => {
    async function fetchActions() {
      try {
        const response = await getAllActions();
        const actionsList = response?.data?.data || response?.data;
        
        if (Array.isArray(actionsList)) {
          const formattedRows = actionsList.map((action: any) => ({
            Id: action._id,
            'Action Name': action.actionName || action.name || '-',
            Context: action.context || '-',
            Description: action.description || '-',
            Status: renderStatusBadge(action.status),
            'Created On': action.createdAt ? new Date(action.createdAt).toLocaleDateString() : 'N/A',
            'Edit': (
              <Box display="flex" justifyContent="center" sx={{ gap: 0.5 }} onClick={(e) => e.stopPropagation()}>
                <IconButton size="small" sx={{ color: '#64748b', p: '4px' }} onClick={() => toast.success('Action copy routine initiated')}><CopyAllRounded sx={{ fontSize: '1.15rem' }} /></IconButton>
                <IconButton size="small" color="error" sx={{ p: '4px' }} onClick={() => toast.info('Action delete routine initiated')}><Delete sx={{ fontSize: '1.15rem' }} /></IconButton>
              </Box>
            )
          }));
          
          setRows(formattedRows);
          setOldData(formattedRows); 
        }
      } catch (error) {
        console.error("Error loading actions list layout:", error);
        toast.error("Failed to load test actions.");
      }
    }
    fetchActions();
  }, []);

  const onCellClick = (rowData: any, cellName: string) => {
    if (cellName === 'Action Name' || cellName === 'Id') {
      navigate(`/test-actions/${rowData.Id}`);
    }
  };

  return (
    <Box sx={{ p: 4, backgroundColor: '#fafafa', minHeight: '100vh' }}>
      <Typography variant="h5" component="h1" sx={{ fontWeight: 700, color: '#1e293b', mb: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Construction sx={{ color: '#0f172a', fontSize: '1.75rem' }} /> Test Actions
      </Typography>
      <Box sx={{ p: 2.5, backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', mb: 3 }}>
        <SearchBar placeholder="Search Test Actions..." onChange={handleSearchOnChange} sx={{ minWidth: '240px', '& .MuiInputBase-root': { height: '38px' } }} />
      </Box>
      <PaginationTable headers={filteredHeaders} rows={rows} rowsPerPageProp={10} hyperLinkHeaders={hyperLinkHeaders} onCellClick={onCellClick} />
    </Box>
  );
}