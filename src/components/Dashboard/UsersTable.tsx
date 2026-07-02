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
  
  const getDisplayName = (u: User) => {
    if (u.name && !u.name.includes('•') && !u.name.includes('@')) {
      return u.name;
    }
    if (!u.username) return 'Unknown User';
    
    return u.username
      .split('.')
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  };

  const filtered = users.filter(u => {
    const displayName = getDisplayName(u);
    return (
      displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.username || '').toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const handleChangePage = (_: any, newPage: number) => setPage(newPage);
  const handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLInputElement>) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); };

  const renderAssignmentsLimited = (items: { team?: string; squad?: string }[], limit = 3) => {
    if (!items || !items.length) return <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 500 }}>No assignments</Typography>;
    const labels = items.map(it => `${it.team || 'Unassigned'} / ${it.squad || 'Unassigned'}`);
    const show = labels.slice(0, limit);
    const remaining = labels.length - show.length;
    
    return (
      <Stack direction="row" spacing={0.5} alignItems="center" sx={{ flexWrap: 'wrap', gap: '4px 0' }}>
        {show.map((lbl, i) => (
          <Chip 
            key={`${lbl}__${i}`} 
            size="small" 
            label={lbl} 
            sx={{ 
              whiteSpace: 'nowrap', 
              maxWidth: 180, 
              overflow: 'hidden', 
              textOverflow: 'ellipsis',
              backgroundColor: '#f1f5f9', 
              color: '#334155', 
              border: '1px solid #e2e8f0', 
              fontWeight: 500, 
              borderRadius: '6px'
            }} 
          />
        ))}
        {remaining > 0 && (
          <Chip 
            size="small" 
            label={`+${remaining}`} 
            sx={{ backgroundColor: '#e2e8f0', color: '#475569', fontWeight: 600, borderRadius: '6px' }} 
          />
        )}
      </Stack>
    );
  };

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden', boxShadow: 'none', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
      <Box sx={{ p: 2.5, backgroundColor: '#fff', borderBottom: '1px solid #e2e8f0' }}>
        <TextField 
          size="small" 
          placeholder="Search users..." 
          value={searchQuery} 
          onChange={(e) => setSearchQuery(e.target.value)} 
          sx={{ 
            width: isSm ? '100%' : 320,
            '& .MuiInputBase-root': { height: '36px', fontSize: '0.875rem' }
          }} 
        />
      </Box>
      
      <TableContainer sx={{ maxHeight: 440 }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell style={{ padding: '14px 16px', paddingLeft: '36px', fontWeight: 700, fontSize: '0.875rem', color: '#334155', backgroundColor: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                Name
              </TableCell>
              <TableCell align="center" style={{ padding: '14px 16px', fontWeight: 700, fontSize: '0.875rem', color: '#334155', backgroundColor: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                Team and Squad
              </TableCell>
              <TableCell align="center" style={{ padding: '14px 16px', fontWeight: 700, fontSize: '0.875rem', color: '#334155', backgroundColor: '#f8fafc', borderBottom: '2px solid #cbd5e1', width: '100px' }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((u, rowIndex) => {
              const displayName = getDisplayName(u);
              return (
                <TableRow 
                  key={u.id} 
                  hover
                  sx={{
                    transition: 'background-color 0.15s ease',
                    backgroundColor: rowIndex % 2 === 0 ? '#ffffff' : '#f8fafc', 
                    '&:hover': { backgroundColor: '#f1f5f9 !important' }
                  }}
                >
                  <TableCell sx={{ padding: '12px 16px', paddingLeft: '36px', borderBottom: '1px solid #f1f5f9' }}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      {/* UPDATED: Profile Avatar backdrop changed from violet to corporate blue (#2563eb) */}
                      <Avatar sx={{ width: 32, height: 32, fontSize: '0.85rem', fontWeight: 700, backgroundColor: '#2563eb' }}>
                        {u.firstName?.[0] ?? displayName[0]}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1e293b', lineHeight: 1.2 }}>
                          {displayName}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#64748b', fontSize: '0.75rem', mt: '2px', display: 'block' }}>
                          {u.email}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  
                  <TableCell align="center" sx={{ padding: '12px 16px', borderBottom: '1px solid #f1f5f9' }}>
                    <Box display="flex" justifyContent="center">
                      {renderAssignmentsLimited(u.teams)}
                    </Box>
                  </TableCell>
                  
                  <TableCell align="center" sx={{ padding: '12px 16px', borderBottom: '1px solid #f1f5f9' }}>
                    <Stack direction="row" spacing={0.5} justifyContent="center" alignItems="center">
                      <IconButton size="small" onClick={() => openEditDialogReset(u)} sx={{ color: '#64748b', p: '4px' }}>
                        <EditIcon sx={{ fontSize: '1.15rem' }} />
                      </IconButton>
                      <IconButton size="small" onClick={() => confirmDeleteUser(u.id)} color="error" sx={{ p: '4px' }}>
                        <DeleteIcon sx={{ fontSize: '1.15rem' }} />
                      </IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination 
        component="div" 
        count={filtered.length} 
        page={page} 
        rowsPerPage={rowsPerPage} 
        onPageChange={handleChangePage} 
        onRowsPerPageChange={handleChangeRowsPerPage} 
        sx={{
          borderTop: '1px solid #e2e8f0',
          color: '#64748b',
          '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': { fontSize: '0.85rem' }
        }}
      />
    </Paper>
  );
}