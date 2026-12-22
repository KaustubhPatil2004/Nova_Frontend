import { Box, Button, InputBase, Typography } from '@mui/material';
import { useState } from 'react';
import { CurlResult, parseCurl } from './curlParser';
import { LINE, codeSx } from './styles';

interface Props {
  /** Shows the parsed request in the editor. Nothing is saved here. */
  onImport: (result: CurlResult) => void;
}

export default function CurlImport({ onImport }: Props) {
  const [command, setCommand] = useState('');
  const [problem, setProblem] = useState('');

  const handleImport = () => {
    try {
      onImport(parseCurl(command));
      setCommand('');
      setProblem('');
    } catch (e) {
      setProblem((e as Error).message);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 2, height: '100%' }}>
      <Box>
        <Typography sx={{ fontWeight: 600 }}>Import cURL</Typography>
        <Typography variant="body2" color="text.secondary">
          Paste a command and import it. It opens on the left, where you can edit it and then save.
        </Typography>
      </Box>
      <InputBase
        multiline
        fullWidth
        value={command}
        onChange={(e) => { setCommand(e.target.value); setProblem(''); }}
        placeholder={"curl 'https://api.example.com/users' \\\n  -H 'Authorization: Bearer {{$token}}'"}
        inputProps={{ 'aria-label': 'cURL command', spellCheck: false }}
        sx={{
          ...codeSx, flex: 1, minHeight: 160, overflowY: 'auto', alignItems: 'flex-start', p: 1.5, bgcolor: 'background.default',
          border: 1, borderColor: problem ? 'error.main' : LINE, borderRadius: '8px', wordBreak: 'break-all',
          '&.Mui-focused': { borderColor: problem ? 'error.main' : 'primary.main' },
        }}
      />
      {problem && <Typography variant="body2" color="error" role="alert">{problem}</Typography>}
      <Button variant="contained" disabled={!command.trim()} onClick={handleImport} sx={{ alignSelf: 'flex-end', '&.Mui-disabled': { background: '#e2e8f0', color: '#64748b' } }}>
        Import
      </Button>
    </Box>
  );
}
