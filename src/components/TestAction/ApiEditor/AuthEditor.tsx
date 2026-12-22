import { Box, InputBase, MenuItem, Select, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { Parameter } from '@/types/testAction.types';
import { Auth, HeaderRow, hasPlaceholder, readAuth, writeAuth } from './apiRequest';
import { ParamInput } from './KeyValueTable';
import { LINE, inlineSelectSx } from './styles';

interface Props {
  headers: HeaderRow[];
  parameters: Parameter[];
  onChange: (headers: HeaderRow[]) => void;
}

const START: Record<Auth['type'], Auth> = {
  none: { type: 'none' },
  bearer: { type: 'bearer', token: '' },
  basic: { type: 'basic', username: '', password: '' },
  custom: { type: 'custom', value: '' },
};

const LABELS: Record<Auth['type'], string> = { none: 'No Auth', bearer: 'Bearer Token', basic: 'Basic Auth', custom: 'Custom' };

export function AuthTypeSelect({ headers, onChange }: Pick<Props, 'headers' | 'onChange'>) {
  const { type } = readAuth(headers);
  return (
    <Select
      variant="standard"
      disableUnderline
      value={type}
      onChange={(e) => onChange(writeAuth(headers, START[e.target.value as Auth['type']]))}
      sx={inlineSelectSx}
      SelectDisplayProps={{ 'aria-label': `Auth type: ${LABELS[type]}` }}
    >
      {Object.entries(LABELS).map(([value, label]) => <MenuItem key={value} dense value={value}>{label}</MenuItem>)}
    </Select>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>{label}</Typography>
      <Box sx={{ border: 1, borderColor: LINE, borderRadius: '8px', px: 1.5, py: 0.5, '&:focus-within': { borderColor: 'primary.main' } }}>
        {children}
      </Box>
    </Box>
  );
}

/** A view over the Authorization header, so this tab and the Headers tab can never disagree. */
export default function AuthEditor({ headers, parameters, onChange }: Props) {
  const auth = readAuth(headers);
  const set = (next: Auth) => onChange(writeAuth(headers, next));
  if (auth.type === 'none') return <Typography variant="body2" color="text.secondary">No Auth</Typography>;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, maxWidth: 560 }}>
      {auth.type === 'bearer' && (
        <Field label="Token">
          <ParamInput label="Token" value={auth.token} placeholder="{{$Login Response->data->access_token}}" parameters={parameters} onChange={(token) => set({ ...auth, token })} />
        </Field>
      )}
      {auth.type === 'basic' && (
        <>
          <Field label="Username">
            <InputBase fullWidth value={auth.username} inputProps={{ 'aria-label': 'Username' }} sx={{ fontSize: 14 }} onChange={(e) => set({ ...auth, username: e.target.value.replace(/:/g, '') })} />
          </Field>
          <Field label="Password">
            <InputBase fullWidth type="password" autoComplete="new-password" value={auth.password} inputProps={{ 'aria-label': 'Password' }} sx={{ fontSize: 14 }} onChange={(e) => set({ ...auth, password: e.target.value })} />
          </Field>
          {hasPlaceholder(auth.username + auth.password) && (
            <Typography variant="body2" color="error">
              Basic Auth is encoded when you save, so {'{{$param}}'} won't be replaced here. Use Bearer or Custom for parameters.
            </Typography>
          )}
        </>
      )}
      {auth.type === 'custom' && (
        <Field label="Authorization value">
          <ParamInput label="Authorization value" value={auth.value} parameters={parameters} onChange={(value) => set({ ...auth, value })} />
        </Field>
      )}
      <Typography variant="body2" color="text.secondary">Saved as the Authorization header.</Typography>
    </Box>
  );
}
