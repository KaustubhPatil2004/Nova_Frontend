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
import { addTeamSquadToUserApi, addUserApi, deleteUser, fetchUsersSummary, removeTeamSquadFromUserApi } from '@/api/login.api';
import SearchableDropdown from '@/components/common/SearchableDropdown';
import { roles } from '@/config/login.config';
import { contextOption } from '@/types/context.types';

export default function Dashboard() {
  const [testCaseSummary, setTestCaseSummary] = useState<TestCaseSummary[]>([{
    squad: '',
    team: '',
    totalTestCases: 0,
    inProgressTestCases: 0,
    passedTestCases: 0,
    failedTestCases: 0
  } as TestCaseSummary]);
  // Demo summaries (provided sample) — passed into Overview for preview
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

  const normalizeStats = (arr: any[]) => arr.map((s, _i) => {
    const passed = Number(s.passed ?? 0);
    const failed = Number(s.failed ?? 0);
    const total = Number(s.total ?? (passed + failed));
    return { name: s.name || 'Unassigned', total, passed, failed };
  });
  const normalizeStatsSorted = (arr: any[]) => normalizeStats(arr).sort((a, b) => b.total - a.total);
  const theme = useTheme();
  const isSm = useMediaQuery(theme.breakpoints.down('sm'));
  const [squadStatsNew, setSquadStatsNew] = useState([] as any[]);
  const [teamStatsNew, setTeamStatsNew] = useState([] as any[]);

  useEffect(() => {
    const token = document.cookie.split('; ').find(row => row.startsWith('Authorization='))?.split("Authorization=")[1];
    if (!token) {
      toast.error('No auth token found, please log in');
      return;
    }
    try {
      const extractUserInfoFromToken = atob(token.split(".")[1]);
      const parsed = JSON.parse(extractUserInfoFromToken);
      if (parsed && parsed.role) {
        const userRole = parsed.role;
        if (userRole.toUpperCase() === 'ADMIN') {
          setIsAdmin(true);
          setSquadStatsNew([]);
          setTeamStatsNew([]);
        }

      } else {
        toast.error('Invalid token format: role not found');
      }
    } catch (error) {
      console.error('Error parsing token:', error);
      toast.error('Error parsing auth token, please log in again');
    }

  }, []);

  useEffect(() => {
    const fetchTestCaseSummary = async () => {
      try {
        const response = await getTestCaseSummary();
        if (response.status >= 400) {
          toast.error('Failed to fetch test case summary');
          return;
        }
        setTestCaseSummary(response.data);
        setSquadStatsNew(normalizeStatsSorted(response.data.map((s: TestCaseSummary) => ({
          name: s.squad ?? 'Unassigned',
          total: s.totalTestCases,
          passed: s.passedTestCases,
          failed: s.failedTestCases
        }))));
        const teamMap = response.data.reduce((acc: any, s: TestCaseSummary) => {
          const team = s.team || 'Unassigned';
          const existing = acc.find((t: any) => t.name === team);
          if (existing) {
            existing.total += s.totalTestCases;
            existing.passed += s.passedTestCases;
            existing.failed += s.failedTestCases;
          }
          else {
            acc.push({
              name: team,
              total: s.totalTestCases,
              passed: s.passedTestCases,
              failed: s.failedTestCases
            });
          }
          return acc;
        }, []);

        setTeamStatsNew(normalizeStatsSorted(teamMap));
      } catch (error) {
        console.error('Error fetching test case summary:', error);
        toast.error('An error occurred while fetching test case summary');
      }
    };
    fetchTestCaseSummary();
  }, []);

  useEffect(() => {
    if (isAdmin) {
      const fetchUserDetails = async () => {
        const response = await fetchUsersSummary();
        if (response.status >= 400) {
          toast.error('Failed to fetch users');
          return;
        }
        setUsers(response.data);
      }
      fetchUserDetails();
    }
  }, [isAdmin]);

  // Admin handlers (operate on local dummy state)
  const addUser = async () => {
    const first = newFirstName.trim();
    const last = newLastName.trim();
    const username = newUsername.trim();
    const email = newEmail.trim();
    const userRole = role.trim();
    if (!first || !last || !username || !email || !userRole) return toast.error('Please fill first name, last name, username, email and role');
    const id = `${Date.now()}`;
    const name = `${first} ${last}`;
    const newUser = { id, name, firstName: first, lastName: last, username, email, role: userRole, teams: newUserTeam && newUserSquad ? [{ team: newUserTeam.trim(), squad: newUserSquad.trim() }] : [] };
    const response = await addUserApi(newUser);
    if (response.status >= 400) {
      toast.error('Failed to add user');
      return;
    }
    newUser.id = response.data.userId;
    setUsers(u => [...u, newUser]);
    setNewFirstName(''); setNewLastName(''); setNewUsername(''); setNewEmail(''); setNewUserSquad(''); setNewUserTeam('');
    setOpenAddDialog(false);
    toast.success('User added');
  };
  const setNewRole = (role: contextOption | null) => {
    if (!role) return;
    setRole(role.id);
  }

  const removeUser = async (id: string) => {
    const response = await deleteUser(id);
    if (response.status >= 400) {
      toast.error('Failed to remove user');
      return;
    }
    setUsers(u => u.filter(x => x.id !== id));
    setConfirmDelete({ open: false });
    toast.success('User removed');
  };

  // New: add/remove pair (team + squad) to match `User.teams: TeamSquad[]` shape
  const addTeamSquadToUser = async (id: string, team: string, squad: string) => {
    console.log('Adding team/squad to user:', id, team, squad);
    const response = await addTeamSquadToUserApi(id, team, squad);
    if (response.status >= 400) {
      toast.error('Failed to add team/squad to user');
      return;
    }
    toast.success('Team/squad added to user');
    const t = team.trim(); const s = squad.trim(); if (!t || !s) return;
    setUsers(prev => prev.map(x => {
      if (x.id !== id) return x;
      const exists = x.teams.some(ts => ts.team === t && ts.squad === s);
      if (exists) return x;
      const updated = { ...x, teams: [...x.teams, { team: t, squad: s }] };
      setEditUser(prevEdit => (prevEdit && prevEdit.id === id ? updated : prevEdit));
      return updated;
    }));
  };

  const removeTeamSquadFromUser = async (id: string, team: string, squad: string) => {
    const response = await removeTeamSquadFromUserApi(id, team, squad);
    if (response.status >= 400) {
      toast.error('Failed to remove team/squad from user');
      return;
    }
    toast.success('Team/squad removed from user');
    setUsers(prev => prev.map(x => {
      if (x.id !== id) return x;
      const updated = { ...x, teams: x.teams.filter(ts => !(ts.team === team && ts.squad === squad)) };
      setEditUser(prevEdit => (prevEdit && prevEdit.id === id ? updated : prevEdit));
      return updated;
    }));
  };

  const closeEditDialog = () => setEditUser(null);

  // ensure dialog inputs reset when opening
  const openEditDialogReset = (u: User) => {
    setEditNewSquad(''); setEditNewTeam(''); setEditUser(u);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <DashboardIcon color="primary" />
        Dashboard
      </Typography>

      {/* Overview for non-admin users: modern KPI tiles */}

      <Box sx={{ mt: 2 }}>
        <Overview squadStats={squadStatsNew} teamStats={teamStatsNew} testCaseSummary={testCaseSummary} />
      </Box>

      {/* Dashboard: user management (UI visible to all users; admin-only actions gated) */}
      <Box sx={{ mt: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          {isAdmin && (<Typography variant="h5">User & Squad/Team Management</Typography>)}
          {isAdmin && <Button variant="contained" startIcon={<Add />} onClick={() => setOpenAddDialog(true)}>Add User</Button>}
        </Stack>
        {
          isAdmin && (
            <Box sx={{ width: '100%' }}>
              <UsersTable
                users={users}
                searchQuery={searchQuery}
                setSearchQuery={(v: string) => { setSearchQuery(v); setPage(0); }}
                page={page}
                rowsPerPage={rowsPerPage}
                setPage={setPage}
                setRowsPerPage={setRowsPerPage}
                openEditDialogReset={openEditDialogReset}
                confirmDeleteUser={(id: string) => setConfirmDelete({ open: true, id })}
                isSm={isSm}
              />
            </Box>
          )
        }

        <Box sx={{ mt: 2 }}>
          <Charts squadStats={squadStatsNew} teamStats={teamStatsNew} isSm={isSm} />
        </Box>
        {isAdmin && (
          <Dialog open={openAddDialog} onClose={() => setOpenAddDialog(false)} fullWidth maxWidth="sm">
            <DialogTitle>Add New User</DialogTitle>
            <DialogContent>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 1 }}>
                <TextField label="First Name" value={newFirstName} fullWidth required onChange={e => setNewFirstName(e.target.value)} />
                <TextField label="Last Name" value={newLastName} fullWidth required onChange={e => setNewLastName(e.target.value)} />
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 1 }}>
                <TextField label="Username" value={newUsername} fullWidth required onChange={e => setNewUsername(e.target.value)} />
                <TextField label="Email" value={newEmail} fullWidth required onChange={e => setNewEmail(e.target.value)} />
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 1 }}>
                <TextField label="Squad" value={newUserSquad} fullWidth required onChange={e => setNewUserSquad(e.target.value)} />
                <TextField label="Team" value={newUserTeam} fullWidth required onChange={e => setNewUserTeam(e.target.value)} />
              </Stack>
              <SearchableDropdown label="Role" data={roles} onSelect={(role) => setNewRole(role)} />
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenAddDialog(false)}>Cancel</Button>
              <Button
                variant="contained"
                onClick={addUser}
                disabled={!newFirstName.trim() || !newLastName.trim() || !newUsername.trim() || !newEmail.trim() || !newUserSquad.trim() || !newUserTeam.trim()}
              >Add</Button>
            </DialogActions>
          </Dialog>
        )}

        {isAdmin && (
          <EditUserDialog
            editUser={editUser}
            closeEditDialog={closeEditDialog}
            editNewSquad={editNewSquad}
            setEditNewSquad={setEditNewSquad}
            editNewTeam={editNewTeam}
            setEditNewTeam={setEditNewTeam}
            addTeamSquadToUser={addTeamSquadToUser}
            removeTeamSquadFromUser={removeTeamSquadFromUser}
          />
        )}

        <Dialog open={confirmDelete.open} onClose={() => setConfirmDelete({ open: false })}>
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogContent>
            <Typography>Are you sure you want to remove this user?</Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmDelete({ open: false })}>Cancel</Button>
            <Button color="error" variant="contained" onClick={() => confirmDelete.id && removeUser(confirmDelete.id)}>Remove</Button>
          </DialogActions>
        </Dialog>
      </Box>

    </Box>
  );
}