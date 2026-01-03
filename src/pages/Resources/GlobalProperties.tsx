import { Box, Typography, Button, IconButton } from '@mui/material';
import { Add, Edit } from '@mui/icons-material';
import { useEffect, useState } from 'react';
import PaginationTable from '@/components/common/PaginationTable';
import GlobalPropertyModal from '@/components/ResourcesModal/GlobalPropertyModal';
import { GlobalProperty } from '@/types/globalProperty';
import { editGlobalProperty, getGlobalProperties, saveGlobalProperty } from '@/api/globalProperties.api';

export default function GlobalProperties() {
  const [rows, setRows] = useState<GlobalProperty[]>([
    {
      id: '1',
      globalProperty: 'BASE_URL',
      appEnvironment: 'UAT',
      value: 'https://uat.example.com',
      isProtected: true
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

  useEffect(() => {
    async function fetchGlobalProperties() {
      const response = await getGlobalProperties();
      if (response.data.success && response.data.data) {
        response.data.data.forEach((prop) => {
          prop.value = prop.value ? prop.value : prop.isProtected ? '*****' : prop.value;
        })
        setRows(response.data.data);
      }
    }
    fetchGlobalProperties();
  }, []);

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

  const handleSave = async (data: GlobalProperty, isEdit: boolean) => {
    if (!isEdit) {
      const response = await saveGlobalProperty(data);
      if (response.data) {
        response.data.value = response.data.isProtected ? '*****' : response.data.value;
        setRows((prev) => {
          const exists = prev.find((p) => p.id === data.id);
          return exists
            ? prev.map((p) => (p.id === data.id ? data : p))
            : [...prev, response.data];
        });
      }
    } else {
      const response = await editGlobalProperty(data);
      response.data.value = response.data.isProtected ? '*****' : response.data.value;
      setRows((prev) =>
        prev.map((p) => (p.id === data.id ? response.data : p))
      );
    }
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
