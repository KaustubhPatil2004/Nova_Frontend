import React from 'react';
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, IconButton, Avatar, Chip, Stack, Box, Typography, TextField } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { User } from '@/types/login.types';


type Props = {
  users: User[];
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  page: number;
  rowsPerPage: number;
  setPage: (p: number) => void;
  setRowsPerPage: (r: number) => void;
  openEditDialogReset: (u: User) => void;
  confirmDeleteUser: (id: string) => void;
  isSm: boolean;
};

export default function UsersTable({ users, searchQuery, setSearchQuery, page, rowsPerPage, setPage, setRowsPerPage, openEditDialogReset, confirmDeleteUser, isSm }: Props) {
  const filtered = users.filter(u => u.name?.toLowerCase().includes(searchQuery.toLowerCase()) || (u.username || '').toLowerCase().includes(searchQuery.toLowerCase()) || (u.email || '').toLowerCase().includes(searchQuery.toLowerCase()));

  const handleChangePage = (_: any, newPage: number) => setPage(newPage);
  const handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLInputElement>) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); };


  const renderAssignmentsLimited = (items: { team?: string; squad?: string }[], limit = 3) => {
    if (!items || !items.length) return <Typography variant="caption" color="text.secondary">No assignments</Typography>;
    const labels = items.map(it => `${it.team || 'Unassigned'} / ${it.squad || 'Unassigned'}`);
    const show = labels.slice(0, limit);
    const remaining = labels.length - show.length;
    return (
      <Stack direction="row" spacing={0.5} alignItems="center" sx={{ flexWrap: 'wrap' }}>
        {show.map((lbl, i) => (
          <Chip key={`${lbl}__${i}`} size="small" label={lbl} sx={{ whiteSpace: 'nowrap', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }} />
        ))}
        {remaining > 0 && <Chip size="small" label={`+${remaining}`} />}
      </Stack>
    );
  };

  return (
    <Paper sx={{ p: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <TextField size="small" placeholder="Search users" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} sx={{ width: isSm ? '100%' : 320 }} />
      </Box>
      <TableContainer sx={{ maxHeight: 360 }}>
        <Table stickyHeader size="small">
          <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Team and Squad</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
          </TableHead>
          <TableBody>
            {filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((u) => (
              <TableRow key={u.id} hover>
                <TableCell>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Avatar>{u.firstName?.[0] ?? u.name?.[0]}</Avatar>
                    <Box>
                      <Typography variant="body2">{u.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{u.username} • {u.email}</Typography>
                    </Box>
                  </Stack>
                </TableCell>
                <TableCell>
                  {renderAssignmentsLimited(u.teams)}
                </TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => openEditDialogReset(u)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" onClick={() => confirmDeleteUser(u.id)}><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination component="div" count={filtered.length} page={page} rowsPerPage={rowsPerPage} onPageChange={handleChangePage} onRowsPerPageChange={handleChangeRowsPerPage} />
    </Paper>
  );
}
