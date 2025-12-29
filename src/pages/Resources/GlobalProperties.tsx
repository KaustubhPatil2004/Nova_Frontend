import { Box, Typography, Button, IconButton } from '@mui/material';
import { Add, Edit } from '@mui/icons-material';
import { useState } from 'react';
import PaginationTable from '@/components/common/PaginationTable';
import GlobalPropertyModal from '@/components/ResourcesModal/GlobalPropertyModal';
import { GlobalProperty } from '@/types/globalProperty';

export default function GlobalProperties() {
  const [rows, setRows] = useState<GlobalProperty[]>([
    {
      id: '1',
      globalProperty: 'BASE_URL',
      appEnvironment: 'UAT',
      value: 'https://uat.example.com',
      isProtected:true
    }
  ]);

  const [openModal, setOpenModal] = useState(false);
  const [editRow, setEditRow] = useState<GlobalProperty | null>(null);

  const headers = [
    { headerName: 'Global Property', minWidth: 180 },
    { headerName: 'App Environment', minWidth: 150 },
    { headerName: 'Value', minWidth: 200 },
    { headerName: 'Action', minWidth: 100 }
  ];

  const tableRows = rows.map((r) => ({
    ...r,
    'Global Property': r.globalProperty,
    'App Environment': r.appEnvironment,
    'Value': r.value,
    'Action': (
      <IconButton
        size="small"
        onClick={() => {
          setEditRow(r);
          setOpenModal(true);
        }}
      >
        <Edit fontSize="small" />
      </IconButton>
    )
  }));

  const handleSave = (data: GlobalProperty) => {
    setRows((prev) => {
      const exists = prev.find((p) => p.id === data.id);
      return exists
        ? prev.map((p) => (p.id === data.id ? data : p))
        : [...prev, data];
    });
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 2
        }}
      >
        <Typography variant="h4">Resources</Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => {
            setEditRow(null);
            setOpenModal(true);
          }}
        >
          Add Global Property
        </Button>
      </Box>

      <PaginationTable
        headers={headers}
        rows={tableRows}
        rowsPerPageProp={10}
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
