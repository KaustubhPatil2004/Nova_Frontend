import { Box, Typography, Button, TextField, Dialog, DialogTitle, DialogContent, DialogActions, useTheme, useMediaQuery, Collapse, IconButton, Grow, CircularProgress } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Add, ExpandMore, ExpandLess, Dashboard as DashboardIcon, Close, PersonAddAlt1 } from '@mui/icons-material';
import { useEffect, useState } from 'react';
import Overview from '@/components/Dashboard/Overview';
import UsersTable from '@/components/Dashboard/UsersTable';
import Charts from '@/components/Dashboard/Charts';
import ExecutionActivity from '@/components/Dashboard/ExecutionActivity';
import EditUserDialog from '@/components/Dashboard/EditUserDialog';
import { TestCaseSummary } from '@/types/testCase.types';
import { getTestCaseSummary } from '@/api/testCase.api';
import { toast } from 'react-toastify';
import { User } from '@/types/login.types';
import { addUserApi, deleteUser, fetchUsersSummary, addTeamSquadToUserApi, removeTeamSquadFromUserApi } from '@/api/login.api';
import SearchableDropdown from '@/components/common/SearchableDropdown';
import { roles } from '@/config/login.config';
import type { SxProps, Theme } from '@mui/material';

// Subtle uppercase section header used inside the Add User dialog (kept in one place, not duplicated).
const SECTION_LABEL_SX: SxProps<Theme> = {
  display: 'block',
  fontWeight: 700,
  color: 'text.secondary',
  textTransform: 'uppercase',
  letterSpacing: '0.6px',
  fontSize: '0.72rem',
  mb: 1.5,
};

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
  const [submitting, setSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ open: boolean; id?: string }>({ open: false });
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [editNewSquad, setEditNewSquad] = useState('');
  const [editNewTeam, setEditNewTeam] = useState('');
  const [usersExpanded, setUsersExpanded] = useState(false);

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
        name: s.squad?.trim() || 'Unassigned',
        total: s.totalTestCases,
        passed: s.passedTestCases || 0,
        failed: s.failedTestCases || 0,
        inProgress: s.inProgressTestCases || 0,
      })).sort((a: any, b: any) => b.total - a.total));

      // Team-wise summary: reuse the same dataset as the squad summary, but aggregate the rows by
      // team (multiple squads can belong to one team) so each unique team yields a single card.
      // Same metrics/calculation as Squad-wise — only the grouping key differs (team instead of squad).
      const teamAggregates = response.data.reduce((acc: Record<string, any>, s: TestCaseSummary) => {
        const name = s.team?.trim() || 'Unassigned';
        if (!acc[name]) {
          acc[name] = { name, total: 0, passed: 0, failed: 0, inProgress: 0 };
        }
        acc[name].total += s.totalTestCases || 0;
        acc[name].passed += s.passedTestCases || 0;
        acc[name].failed += s.failedTestCases || 0;
        acc[name].inProgress += s.inProgressTestCases || 0;
        return acc;
      }, {} as Record<string, any>);

      // Success percentage, computed exactly as RingCard does (rounded passed/total * 100).
      const teamPassRate = (t: any) => (t.total > 0 ? Math.round((t.passed / t.total) * 100) : 0);
      // Sort by highest success % first; ties broken by total (desc); full ties keep existing order
      // (Array.prototype.sort is stable).
      setTeamStatsNew(
        (Object.values(teamAggregates) as any[]).sort((a, b) => {
          const rateDiff = teamPassRate(b) - teamPassRate(a);
          if (rateDiff !== 0) return rateDiff;
          return b.total - a.total;
        })
      );

    } catch (error) {
      console.error('Error fetching workflow metrics data:', error);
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

    setSubmitting(true);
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
    } finally {
      setSubmitting(false);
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
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 700, color: '#1e293b', display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <DashboardIcon sx={{ color: '#0f172a' }} /> Dashboard
        </Typography>
      </Box>

      <Box sx={{ mb: 4 }}>
        <Overview testCaseSummary={testCaseSummary} />
      </Box>

      <Box sx={{ mb: 4 }}><ExecutionActivity /></Box>
      <Box sx={{ mb: 4 }}><Charts squadStats={squadStatsNew} teamStats={teamStatsNew} /></Box>

      {isAdmin && (
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box
              sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer' }}
              onClick={() => setUsersExpanded((v) => !v)}
            >
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#1e293b', fontSize: '1.1rem' }}>
                User & Squad/Team Management
              </Typography>
              <IconButton
                size="small"
                sx={{ border: '1px solid #e2e8f0', backgroundColor: '#fff', '&:hover': { backgroundColor: '#f8fafc' } }}
              >
                {usersExpanded ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
              </IconButton>
            </Box>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setOpenAddDialog(true)}
              sx={{ borderRadius: '8px', px: 2.5, py: 1, boxShadow: '0 2px 8px rgba(0,93,172,0.10)' }}
            >
              Add User
            </Button>
          </Box>
          <Collapse in={usersExpanded}>
            <Box sx={{ width: '100%', mt: 2 }}>
              <UsersTable users={users} searchQuery={searchQuery} setSearchQuery={(v: string) => { setSearchQuery(v); setPage(0); }} page={page} rowsPerPage={rowsPerPage} setPage={setPage} setRowsPerPage={setRowsPerPage} openEditDialogReset={(u) => setEditUser(u)} confirmDeleteUser={(id: string) => setConfirmDelete({ open: true, id })} isSm={isSm} />
            </Box>
          </Collapse>
        </Box>
      )}

      {isAdmin && (
        <Dialog
          open={openAddDialog}
          onClose={() => setOpenAddDialog(false)}
          fullWidth
          maxWidth="md"
          slots={{ transition: Grow }}
          aria-labelledby="add-user-dialog-title"
          slotProps={{
            paper: { sx: { borderRadius: 3, width: '100%', maxWidth: 700, boxShadow: '0 24px 60px rgba(15, 23, 42, 0.18)' } },
            backdrop: { sx: { backdropFilter: 'blur(3px)', backgroundColor: 'rgba(15, 23, 42, 0.45)' } },
          }}
        >
          <DialogTitle id="add-user-dialog-title" sx={{ p: 3, pb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                  sx={{
                    width: 44, height: 44, borderRadius: 2, flexShrink: 0,
                    display: 'grid', placeItems: 'center',
                    bgcolor: alpha(theme.palette.primary.main, 0.1), color: 'primary.main',
                  }}
                >
                  <PersonAddAlt1 />
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.25 }}>Add New User</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Create a new workspace user and assign access.
                  </Typography>
                </Box>
              </Box>
              <IconButton aria-label="Close" onClick={() => setOpenAddDialog(false)} size="small" sx={{ mt: -0.5, mr: -0.5 }}>
                <Close fontSize="small" />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers sx={{ p: 3 }}>
            <Box
              component="form"
              id="add-user-form"
              onSubmit={(e) => { e.preventDefault(); addUser(); }}
              noValidate
            >
              <Typography variant="subtitle2" sx={SECTION_LABEL_SX}>User Information</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, mb: 3 }}>
                <TextField required label="First Name" placeholder="e.g. Jane" value={newFirstName} onChange={e => setNewFirstName(e.target.value)} fullWidth size="small" autoFocus />
                <TextField required label="Last Name" placeholder="e.g. Doe" value={newLastName} onChange={e => setNewLastName(e.target.value)} fullWidth size="small" />
                <TextField required label="Username" placeholder="e.g. jane.doe" value={newUsername} onChange={e => setNewUsername(e.target.value)} fullWidth size="small" />
                <TextField required label="Email" type="email" placeholder="jane.doe@company.com" value={newEmail} onChange={e => setNewEmail(e.target.value)} fullWidth size="small" />
              </Box>

              <Typography variant="subtitle2" sx={SECTION_LABEL_SX}>Access Configuration</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                <TextField required label="Squad" placeholder="e.g. Payments" value={newUserSquad} onChange={e => setNewUserSquad(e.target.value)} fullWidth size="small" />
                <TextField required label="Team" placeholder="e.g. Platform" value={newUserTeam} onChange={e => setNewUserTeam(e.target.value)} fullWidth size="small" />
                <SearchableDropdown label="Role" data={roles} onSelect={(r) => setRole(r?.id || '')} sx={{ width: '100%' }} />
              </Box>
            </Box>
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setOpenAddDialog(false)} sx={{ textTransform: 'none' }}>Cancel</Button>
            <Button
              type="submit"
              form="add-user-form"
              variant="contained"
              startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : undefined}
              disabled={submitting || !newFirstName.trim() || !newLastName.trim() || !newUsername.trim() || !newEmail.trim() || !newUserSquad.trim() || !newUserTeam.trim() || !role.trim()}
              sx={{ textTransform: 'none', minWidth: 130 }}
            >
              {submitting ? 'Adding…' : 'Add User'}
            </Button>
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
