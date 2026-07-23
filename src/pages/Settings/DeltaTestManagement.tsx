import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  Link,
  Paper,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import {
  CheckCircle,
  ErrorOutline,
  Save as SaveIcon,
  VpnKey,
  Link as LinkIcon,
  DeleteOutline,
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import {
  clearDeltaTestApiKey,
  getDeltaTestConfig,
  saveDeltaTestConfig,
} from '@/api/deltaTest.api';
import type { DeltaTestConfigStatus } from '@/types/deltaTest.types';

/**
 * DeltaTest Management — admin-only.
 *
 * Where NOVA reports suite results to. Settings live in the database (not env), so the
 * throwaway backend the pipeline starts on the build agent reads the same values without
 * needing anything in the Azure variable group.
 *
 * The API key is write-only: the backend never returns it, so this screen can only set,
 * replace or clear it — never display it.
 */
export default function DeltaTestManagement() {
  const [status, setStatus] = useState<DeltaTestConfigStatus | null>(null);
  const [baseUrl, setBaseUrl] = useState('');
  const [novaWebUrl, setNovaWebUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    const token = document.cookie
      .split('; ')
      .find((row) => row.startsWith('Authorization='))
      ?.split('Authorization=')[1];
    if (!token) {
      setIsAdmin(false);
      return;
    }
    try {
      const parsed = JSON.parse(atob(token.split('.')[1]));
      setIsAdmin(parsed?.role?.toUpperCase() === 'ADMIN');
    } catch {
      setIsAdmin(false);
    }
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getDeltaTestConfig();
      if (res.status === 200 && res.data?.data) {
        setStatus(res.data.data);
        setBaseUrl(res.data.data.baseUrl);
        setNovaWebUrl(res.data.data.novaWebUrl);
        setEnabled(res.data.data.enabled);
      }
    } catch {
      // A 403 here just means the signed-in user isn't an admin; the guard below explains it.
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) void load();
    else if (isAdmin === false) setLoading(false);
  }, [isAdmin]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await saveDeltaTestConfig({
        baseUrl: baseUrl.trim(),
        novaWebUrl: novaWebUrl.trim(),
        enabled,
        // Only sent when the admin actually typed one — an empty field means "keep the
        // stored key", not "erase it". Clearing is an explicit action (button below).
        ...(apiKey.trim() ? { apiKey: apiKey.trim() } : {}),
      });
      if (res.status === 200 && res.data?.data) {
        setStatus(res.data.data);
        setApiKey('');
        toast.success('DeltaTest settings saved');
      } else {
        toast.error('Failed to save DeltaTest settings');
      }
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data
        ?.message;
      toast.error(message ?? 'Failed to save DeltaTest settings');
    } finally {
      setSaving(false);
    }
  };

  const handleClearKey = async () => {
    setSaving(true);
    try {
      const res = await clearDeltaTestApiKey();
      if (res.status === 200 && res.data?.data) {
        setStatus(res.data.data);
        toast.success('DeltaTest API key removed');
      }
    } catch {
      toast.error('Failed to remove the API key');
    } finally {
      setSaving(false);
    }
  };

  if (isAdmin === null || loading) {
    return (
      <Box display="flex" justifyContent="center" py={8}>
        <CircularProgress size={26} />
      </Box>
    );
  }

  if (!isAdmin) {
    return (
      <Box p={3}>
        <Alert severity="warning">
          DeltaTest management is restricted to administrators. These settings hold a
          credential that lets NOVA write results into DeltaTest, so only an admin can view
          or change them.
        </Alert>
      </Box>
    );
  }

  const configured = status?.isConfigured;

  return (
    <Box p={3} sx={{ maxWidth: 820, mx: 'auto' }}>
      <Box display="flex" alignItems="center" gap={1.5} mb={0.5}>
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
          DeltaTest Management
        </Typography>
        <Chip
          size="small"
          icon={configured ? <CheckCircle sx={{ fontSize: 15 }} /> : <ErrorOutline sx={{ fontSize: 15 }} />}
          label={
            configured
              ? status?.enabled
                ? 'Connected'
                : 'Configured (reporting paused)'
              : 'Not configured'
          }
          color={configured && status?.enabled ? 'success' : configured ? 'warning' : 'default'}
          variant="outlined"
        />
        {status?.source === 'environment' && (
          <Chip size="small" label="from env vars" variant="outlined" />
        )}
      </Box>
      <Typography variant="body2" color="text.secondary" mb={2.5}>
        When DeltaTest starts a suite here, NOVA reports each work flow&apos;s result back to
        it automatically — for every work flow whose <b>WF ID</b> matches a DeltaTest test
        case. Leave the base URL empty to disable the integration entirely.
      </Typography>

      {status?.source === 'environment' && (
        <Alert severity="info" sx={{ mb: 2.5 }}>
          These values currently come from environment variables. Saving here stores them in
          the database instead, which also takes effect on the pipeline build agent — no
          Azure variable-group entries needed.
        </Alert>
      )}

      {/* --- Connection ---------------------------------------------------- */}
      <Paper variant="outlined" sx={{ p: 2.5, mb: 2.5, borderRadius: 2 }}>
        <Box display="flex" alignItems="center" gap={1} mb={2}>
          <LinkIcon fontSize="small" color="primary" />
          <Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>Connection</Typography>
        </Box>

        <Typography variant="body2" sx={{ mb: 0.75, fontWeight: 500, fontSize: '0.82rem' }}>
          DeltaTest Base URL
        </Typography>
        <TextField
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          fullWidth
          size="small"
          placeholder="https://cortex.example.com"
          helperText="Root URL of the Cortex/DeltaTest API — no trailing slash, no /deltatest suffix."
          sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: 2, fontSize: '0.875rem' } }}
        />

        <Typography variant="body2" sx={{ mb: 0.75, fontWeight: 500, fontSize: '0.82rem' }}>
          NOVA Public URL
        </Typography>
        <TextField
          value={novaWebUrl}
          onChange={(e) => setNovaWebUrl(e.target.value)}
          fullWidth
          size="small"
          placeholder="https://nova.healthrx.co.in"
          helperText="Used to build the result links shown in DeltaTest — must be reachable from a DeltaTest user's browser, not just from this server."
          sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: 2, fontSize: '0.875rem' } }}
        />

        <Typography variant="body2" sx={{ mb: 0.75, fontWeight: 500, fontSize: '0.82rem' }}>
          DeltaTest API Key
        </Typography>
        <TextField
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          fullWidth
          size="small"
          type="password"
          autoComplete="new-password"
          placeholder={
            status?.isApiKeyConfigured
              ? 'A key is stored — type a new one to replace it'
              : 'cortex_xxxxxxxxxxxxxxxxxxxxxxxx'
          }
          helperText={
            status?.isApiKeyConfigured
              ? 'Stored and encrypted. It can never be displayed again — leave blank to keep it.'
              : 'Paste the key from Cortex. It is encrypted before being stored and never shown again.'
          }
          sx={{ mb: 1.5, '& .MuiOutlinedInput-root': { borderRadius: 2, fontSize: '0.875rem' } }}
        />

        <FormControlLabel
          control={<Switch checked={enabled} onChange={(e) => setEnabled(e.target.checked)} size="small" />}
          label={
            <Typography variant="body2" sx={{ fontSize: '0.82rem' }}>
              Report suite results to DeltaTest
            </Typography>
          }
        />

        <Divider sx={{ my: 2 }} />

        <Box display="flex" alignItems="center" gap={1.5}>
          <Button
            variant="contained"
            size="small"
            startIcon={<SaveIcon sx={{ fontSize: '1rem !important' }} />}
            disabled={saving}
            onClick={handleSave}
            sx={{ textTransform: 'none', borderRadius: '6px' }}
          >
            Save
          </Button>
          {status?.isApiKeyConfigured && (
            <Button
              size="small"
              color="error"
              startIcon={<DeleteOutline sx={{ fontSize: '1rem !important' }} />}
              disabled={saving}
              onClick={handleClearKey}
              sx={{ textTransform: 'none' }}
            >
              Remove API key
            </Button>
          )}
        </Box>
      </Paper>

      {/* --- How to get the key -------------------------------------------- */}
      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
        <Box display="flex" alignItems="center" gap={1} mb={1.5}>
          <VpnKey fontSize="small" color="primary" />
          <Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>
            How to get a DeltaTest API key
          </Typography>
        </Box>
        <Box component="ol" sx={{ pl: 2.5, m: 0, '& li': { mb: 1.1, fontSize: '0.83rem' } }}>
          <li>
            Sign in to <b>Cortex</b> as an <b>administrator</b> — creating keys requires the
            admin role.
          </li>
          <li>
            Open the <b>API Keys</b> page:{' '}
            <Link
              href={baseUrl ? `${baseUrl.replace(/\/$/, '')}/keys` : undefined}
              target="_blank"
              rel="noopener noreferrer"
              underline="hover"
            >
              {baseUrl ? `${baseUrl.replace(/\/$/, '')}/keys` : '<base URL>/keys'}
            </Link>
          </li>
          <li>
            Click <b>Create key</b>, name it something identifiable such as{' '}
            <code>nova-callback</code>, and confirm.
          </li>
          <li>
            <b>Copy the key immediately.</b> Cortex shows the value exactly once — only a
            salted hash is stored, so it can never be retrieved again. If you lose it, create
            a new one.
          </li>
          <li>Paste it into the <b>DeltaTest API Key</b> field above and press Save.</li>
        </Box>
        <Alert severity="info" sx={{ mt: 2, fontSize: '0.8rem' }}>
          The key is used only for the server-to-server results callback. It is encrypted at
          rest, never written to logs, and never stored in a suite-run document.
        </Alert>
      </Paper>
    </Box>
  );
}
