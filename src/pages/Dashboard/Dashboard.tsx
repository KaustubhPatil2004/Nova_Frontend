import { Box, Typography, Button, TextField, Stack, Dialog, DialogTitle, DialogContent, DialogActions, useTheme, useMediaQuery } from '@mui/material';
import { Add, Dashboard as DashboardIcon } from '@mui/icons-material';
import { useEffect, useState } from 'react';
import Overview from '@/components/Dashboard/Overview';
import UsersTable from '@/components/Dashboard/UsersTable';
import Charts from '@/components/Dashboard/Charts';
import EditUserDialog from '@/components/Dashboard/EditUserDialog';
import { TestCaseSummary } from '@/types/testCase.types';
import { getTestCaseSummary } from '@/api/testCase.api';
import { toast } from 'react-toastify';
import { User } from '@/types/login.types';
import { addUserApi, deleteUser, fetchUsersSummary, addTeamSquadToUserApi, removeTeamSquadFromUserApi } from '@/api/login.api';
import SearchableDropdown from '@/components/common/SearchableDropdown';
import { roles } from '@/config/login.config';

export default function Dashboard() {
  const [testCaseSummary, setTestCaseSummary] = useState<TestCaseSummary[]>([{ squad: '', team: '', totalTestCases: 0, inProgressTestCases: 0, passedTestCases: 0, failedTestCases: 0 } as TestCaseSummary]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [newFirstName, setNewFirstName] = useState('');
  const [newLastName, setNewLastName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newUserSquad, setNewUserSquad] = useState('');
  const [newUserTeam, setNewUserTeam] = useState('');
  const [role, setRole] = useState('');
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ open: boolean; id?: string }>({ open: false });
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [editNewSquad, setEditNewSquad] = useState('');
  const [editNewTeam, setEditNewTeam] = useState('');

  const theme = useTheme();
  const isSm = useMediaQuery(theme.breakpoints.down('sm'));
  const [squadStatsNew, setSquadStatsNew] = useState([] as any[]);
  const [teamStatsNew, setTeamStatsNew] = useState([] as any[]);

  useEffect(() => {
    const token = document.cookie.split('; ').find(row => row.startsWith('Authorization='))?.split("Authorization=")[1];
    if (!token) return;
    try {
      const parsed = JSON.parse(atob(token.split(".")[1]));
      if (parsed?.role?.toUpperCase() === 'ADMIN') {
        setIsAdmin(true);
      }
    } catch (error) {
      console.error('Error parsing token:', error);
    }
  }, []);

  const fetchTestCaseSummary = async () => {
    try {
      const response = await getTestCaseSummary();
      if (response.status >= 400) return;
      setTestCaseSummary(response.data);
      
      setSquadStatsNew(response.data.map((s: TestCaseSummary) => ({ 
        name: s.squad ?? 'Unassigned', 
        total: s.totalTestCases, 
        passed: s.passedTestCases || 0, 
        failed: s.failedTestCases || 0 
      })).sort((a: any, b: any) => b.total - a.total));

      setTeamStatsNew(response.data.map((s: TestCaseSummary) => ({ 
        name: s.team ?? 'Unassigned', 
        total: s.totalTestCases, 
        passed: s.passedTestCases || 0, 
        failed: s.failedTestCases || 0 
      })).sort((a: any, b: any) => b.total - a.total));

    } catch (error) {
      console.error('Error fetching test case metrics data:', error);
    }
  };

  const fetchUserDetails = async () => {
    if (isAdmin) {
      try {
        const res = await fetchUsersSummary();
        if (res.status < 400) setUsers(res.data);
      } catch (error) {
        console.error('Failed to synchronize user directory listings:', error);
        toast.error('Failed to fetch user profiles directory securely.');
      }
    }
  };

  useEffect(() => { fetchTestCaseSummary(); }, []);
  useEffect(() => { fetchUserDetails(); }, [isAdmin]);

  const addUser = async () => {
    const first = newFirstName.trim(); const last = newLastName.trim(); const username = newUsername.trim(); const email = newEmail.trim(); const userRole = role.trim();
    if (!first || !last || !username || !email || !userRole) return toast.error('Please fill all mandatory user fields');
    
    const newUser = { id: `${Date.now()}`, name: `${first} ${last}`, firstName: first, lastName: last, username, email, role: userRole, teams: newUserTeam && newUserSquad ? [{ team: newUserTeam.trim(), squad: newUserSquad.trim() }] : [] };
    
    try {
      const response = await addUserApi(newUser);
      if (response.status >= 400) return toast.error('Failed to append profile records');
      
      newUser.id = response.data.userId;
      setUsers(u => [...u, newUser]);
      setNewFirstName(''); setNewLastName(''); setNewUsername(''); setNewEmail(''); setNewUserSquad(''); setNewUserTeam(''); setRole('');
      setOpenAddDialog(false);
      toast.success('User profile created successfully');
    } catch (error) {
      console.error('Network failure during creation routine executions:', error);
      toast.error('Network connection timeout. Failed to commit user profile.');
    }
  };

  const removeUser = async (id: string) => {
    try {
      const response = await deleteUser(id);
      if (response.status >= 400) return toast.error('Failed to remove user');
      setUsers(u => u.filter(x => x.id !== id));
      setConfirmDelete({ open: false });
      toast.success('User removed successfully');
    } catch {
      toast.error('Network exception encountered during execution loops.');
    }
  };

  // FIXED: Wrapped inside try/catch boundary loops to clear async unhandled failure anomalies cleanly
  const addTeamSquadToUser = async (id: string, team: string, squad: string) => {
    try {
      const response = await addTeamSquadToUserApi(id, team, squad);
      if (response.status >= 400) return toast.error('Failed to map assignments');
      toast.success('Team/squad assigned successfully');
      fetchUserDetails();
    } catch (error) {
      console.error('Exception during team assignment execution loop:', error);
      toast.error('Network failure. Failed to complete team assignment.');
    }
  };

  // FIXED: Wrapped inside try/catch boundary loops to clear async unhandled failure anomalies cleanly
  const removeTeamSquadFromUser = async (id: string, team: string, squad: string) => {
    try {
      const response = await removeTeamSquadFromUserApi(id, team, squad);
      if (response.status >= 400) return toast.error('Failed to strip assignments');
      toast.success('Team/squad unassigned successfully');
      fetchUserDetails();
    } catch (error) {
      console.error('Exception during team unassignment execution loop:', error);
      toast.error('Network failure. Failed to remove team assignment.');
    }
  };

  return (
    <Box sx={{ p: 4, backgroundColor: '#fafafa', minHeight: '100vh' }}>
      <Box sx={{ mb: 3 }}><Typography variant="h5" component="h1" sx={{ fontWeight: 700, color: '#1e293b', display: 'flex', alignItems: 'center', gap: 1.5 }}><DashboardIcon sx={{ color: '#0f172a' }} /> Dashboard</Typography></Box>
      <Box sx={{ mb: 4 }}><Overview squadStats={squadStatsNew} teamStats={teamStatsNew} testCaseSummary={testCaseSummary} /></Box>
      
      {isAdmin && (
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2.5 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#1e293b', fontSize: '1.25rem' }}>User & Squad/Team Management</Typography>
          <Button variant="contained" startIcon={<Add />} onClick={() => setOpenAddDialog(true)} sx={{ textTransform: 'none', borderRadius: '8px', fontWeight: 600, boxShadow: 'none', backgroundColor: '#2563eb', px: 2.5, py: 1, '&:hover': { backgroundColor: '#1d4ed8', boxShadow: 'none' } }}>Add User</Button>
        </Stack>
      )}

      {isAdmin && (
        <Box sx={{ width: '100%', mb: 4 }}>
          <UsersTable users={users} searchQuery={searchQuery} setSearchQuery={(v: string) => { setSearchQuery(v); setPage(0); }} page={page} rowsPerPage={rowsPerPage} setPage={setPage} setRowsPerPage={setRowsPerPage} openEditDialogReset={(u) => setEditUser(u)} confirmDeleteUser={(id: string) => setConfirmDelete({ open: true, id })} isSm={isSm} />
        </Box>
      )}
      <Box sx={{ mt: 3 }}><Charts squadStats={squadStatsNew} teamStats={teamStatsNew} isSm={isSm} /></Box>

      {isAdmin && (
        <Dialog open={openAddDialog} onClose={() => setOpenAddDialog(false)} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: '14px', p: 1 } }}>
          <DialogTitle sx={{ fontWeight: 700 }}>Add New User</DialogTitle>
          <DialogContent>
            <Stack direction="row" spacing={2} sx={{ mt: 1, mb: 2 }}><TextField label="First Name" value={newFirstName} fullWidth onChange={e => setNewFirstName(e.target.value)} /><TextField label="Last Name" value={newLastName} fullWidth onChange={e => setNewLastName(e.target.value)} /></Stack>
            <Stack direction="row" spacing={2} sx={{ mb: 2 }}><TextField label="Username" value={newUsername} fullWidth onChange={e => setNewUsername(e.target.value)} /><TextField label="Email" value={newEmail} fullWidth onChange={e => setNewEmail(e.target.value)} /></Stack>
            <Stack direction="row" spacing={2} sx={{ mb: 2 }}><TextField label="Squad" value={newUserSquad} fullWidth onChange={e => setNewUserSquad(e.target.value)} /><TextField label="Team" value={newUserTeam} fullWidth onChange={e => setNewUserTeam(e.target.value)} /></Stack>
            <SearchableDropdown label="Role" data={roles} onSelect={(r) => setRole(r?.id || '')} />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setOpenAddDialog(false)}>Cancel</Button>
            <Button variant="contained" onClick={addUser} disabled={!newFirstName.trim() || !newLastName.trim() || !newUsername.trim() || !newEmail.trim() || !newUserSquad.trim() || !newUserTeam.trim() || !role.trim()}>Add User</Button>
          </DialogActions>
        </Dialog>
      )}

      {isAdmin && editUser && (
        <EditUserDialog
          editUser={editUser}
          closeEditDialog={() => setEditUser(null)}
          editNewSquad={editNewSquad}
          setEditNewSquad={setEditNewSquad}
          editNewTeam={editNewTeam}
          setEditNewTeam={setEditNewTeam}
          addTeamSquadToUser={addTeamSquadToUser}
          removeTeamSquadFromUser={removeTeamSquadFromUser}
        />
      )}

      <Dialog open={confirmDelete.open} onClose={() => setConfirmDelete({ open: false })} PaperProps={{ sx: { borderRadius: '12px' } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Confirm Delete</DialogTitle>
        <DialogContent><Typography sx={{ color: '#475569' }}>Are you sure you want to remove this user from the platform?</Typography></DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmDelete({ open: false })} sx={{ textTransform: 'none', color: '#64748b' }}>Cancel</Button>
          <Button color="error" variant="contained" onClick={() => confirmDelete.id && removeUser(confirmDelete.id)} sx={{ textTransform: 'none', borderRadius: '8px', boxShadow: 'none' }}>Remove User</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}