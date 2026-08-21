import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Avatar, Typography, Box, Paper, Stack, TextField, IconButton, Divider } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import { User } from '@/types/login.types';

type Props = {
  editUser: User | null;
  closeEditDialog: () => void;
  editNewSquad: string;
  setEditNewSquad: (s: string) => void;
  editNewTeam: string;
  setEditNewTeam: (s: string) => void;
  addTeamSquadToUser: (id: string, team: string, squad: string) => void;
  removeTeamSquadFromUser: (id: string, team: string, squad: string) => void;
};

export default function EditUserDialog({ editUser, closeEditDialog, editNewSquad, setEditNewSquad, editNewTeam, setEditNewTeam, addTeamSquadToUser, removeTeamSquadFromUser }: Props) {
  if (!editUser) return null;

  return (
    <Dialog open={!!editUser} onClose={closeEditDialog} fullWidth maxWidth="sm">
      <DialogTitle>
        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar>{editUser.firstName?.[0] ?? editUser.name?.[0]}</Avatar>
          <Box>
            <Typography variant="subtitle1">{editUser.name}</Typography>
            <Typography variant="caption" color="text.secondary">{editUser.username} • {editUser.email}</Typography>
          </Box>
        </Stack>
        <IconButton onClick={closeEditDialog} sx={{ position: 'absolute', right: 8, top: 8 }} size="small"><CloseIcon fontSize="small"/></IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <Paper variant="outlined" sx={{ p: 1 }}>
            <Typography variant="subtitle2">Assignments</Typography>
            <Box sx={{ maxHeight: 200, overflow: 'auto', mt: 1 }}>
              <Stack spacing={1}>
                {editUser.teams.map((ts, idx) => (
                  <Box key={`${ts.team}__${ts.squad}`}>
                    <Paper variant="outlined" sx={{ p: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography sx={{ fontSize: 14 }}>{ts.team} / <Typography component="span" sx={{ color: 'text.secondary' }}>{ts.squad}</Typography></Typography>
                      </Box>
                      <IconButton size="small" color="error" onClick={() => removeTeamSquadFromUser(editUser.id, ts.team, ts.squad)}>
                        <DeleteIcon sx={{ fontSize: 18 }} />
                      </IconButton>
                    </Paper>
                    {idx < editUser.teams.length - 1 && <Divider />}
                  </Box>
                ))}
              </Stack>
            </Box>
          </Paper>

          {/* Combined add: require both squad and team, add together */}
          <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
            <TextField size="small" placeholder="New squad" value={editNewSquad} onChange={(e) => setEditNewSquad(e.target.value)} fullWidth />
            <TextField size="small" placeholder="New team" value={editNewTeam} onChange={(e) => setEditNewTeam(e.target.value)} fullWidth />
            <IconButton
              color="primary"
              disabled={!editNewSquad.trim() || !editNewTeam.trim()}
              onClick={() => {
                const s = editNewSquad.trim();
                const t = editNewTeam.trim();
                if (!s || !t) return;
                addTeamSquadToUser(editUser.id, t, s);
                setEditNewSquad('');
                setEditNewTeam('');
              }}
            >
              <AddIcon />
            </IconButton>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={closeEditDialog}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
