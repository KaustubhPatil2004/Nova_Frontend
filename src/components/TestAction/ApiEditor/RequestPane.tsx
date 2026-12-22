import { Alert, Box, Button, InputBase, MenuItem, Select, Tab, Tabs } from '@mui/material';
import { ClipboardEvent, useRef } from 'react';
import { Parameter } from '@/types/testAction.types';
import { ApiDraft, HTTP_METHODS, NO_BODY, findPlainSecrets, parseQuery, validateUrl, withQuery } from './apiRequest';
import AuthEditor, { AuthTypeSelect } from './AuthEditor';
import BodyEditor, { BodyTypeSelect } from './BodyEditor';
import { CurlResult, looksLikeCurl, parseCurl } from './curlParser';
import { KeyValueTable, TextTable } from './KeyValueTable';
import { LINE, methodColor } from './styles';

export const SECTIONS = ['Params', 'Body', 'Headers', 'Auth'] as const;
export type Section = (typeof SECTIONS)[number];

interface Props {
  draft: ApiDraft;
  savedName: string;
  /** Used when the name is left empty. Without one, a name is required. */
  defaultName: string;
  section: Section;
  notes: string[];
  error: string;
  dirty: boolean;
  saving: boolean;
  parameters: Parameter[];
  onEdit: (change: Partial<ApiDraft>) => void;
  onSection: (section: Section) => void;
  onError: (error: string) => void;
  onDismissNotes: () => void;
  onPasteCurl: (result: CurlResult) => void;
  onSave: () => void;
}

/** One request: name, URL bar with Save, and the Params / Body / Headers / Auth sections. */
export default function RequestPane({
  draft, savedName, defaultName, section, notes, error, dirty, saving, parameters, onEdit, onSection, onError, onDismissNotes, onPasteCurl, onSave,
}: Props) {
  const nameRef = useRef<HTMLInputElement>(null);
  const urlError = draft.url ? validateUrl(draft.url) : '';
  const secrets = dirty ? findPlainSecrets(draft) : [];
  const params = parseQuery(draft.url).length;
  const headers = draft.headers.filter((h) => h.key).length;
  const count = { Params: params, Body: 0, Headers: headers, Auth: 0 };

  const save = () => {
    if (!draft.apiName.trim() && !defaultName) {
      onError('Give the API a name before saving.');
      nameRef.current?.focus();
    } else {
      onSave();
    }
  };

  const handlePaste = (e: ClipboardEvent) => {
    const text = e.clipboardData.getData('text');
    if (!looksLikeCurl(text)) return;
    e.preventDefault();
    try {
      onPasteCurl(parseCurl(text));
    } catch (problem) {
      onError((problem as Error).message);
    }
  };

  return (
    <Box
      sx={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column' }}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
          e.preventDefault();
          if (dirty && !saving && !validateUrl(draft.url)) save();
        }
      }}
    >
      <Box sx={{ px: 2, pt: 1.25, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <InputBase
          fullWidth
          value={draft.apiName}
          placeholder={defaultName || 'API name'}
          inputRef={nameRef}
          inputProps={{ 'aria-label': 'API name' }}
          onChange={(e) => onEdit({ apiName: e.target.value })}
          sx={{ fontWeight: 600, px: 1, borderRadius: '6px', '&:hover, &.Mui-focused': { bgcolor: 'background.default' } }}
        />
        {savedName && savedName !== draft.apiName && (
          <Alert severity="info" sx={{ py: 0 }}>Steps find this API by name. Update any step that uses "{savedName}".</Alert>
        )}
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Box
            sx={{
              flex: 1, minWidth: 0, height: 40, display: 'flex', alignItems: 'center', border: 1, borderRadius: '8px',
              borderColor: urlError ? 'error.main' : LINE, '&:focus-within': { borderColor: urlError ? 'error.main' : 'primary.main' },
            }}
          >
            <Select
              variant="standard"
              disableUnderline
              value={draft.method}
              onChange={(e) => onEdit({ method: e.target.value })}
              SelectDisplayProps={{ 'aria-label': `Method: ${draft.method}` }}
              sx={{ pl: 1.5, mr: 1, fontSize: 14, fontWeight: 700, color: methodColor(draft.method) }}
            >
              {[...new Set([...HTTP_METHODS, draft.method])].map((m) => (
                <MenuItem key={m} dense value={m} sx={{ fontWeight: 700, color: methodColor(m) }}>{m}</MenuItem>
              ))}
            </Select>
            <InputBase
              fullWidth
              value={draft.url}
              placeholder="Enter URL or paste a cURL request"
              onChange={(e) => onEdit({ url: e.target.value })}
              onPaste={handlePaste}
              inputProps={{ 'aria-label': 'URL', 'aria-invalid': !!urlError, spellCheck: false }}
              sx={{ fontSize: 14, pr: 1.5 }}
            />
          </Box>
          <Button
            variant="contained"
            disabled={!dirty || saving || !!validateUrl(draft.url)}
            onClick={save}
            title="Save (Ctrl/⌘ + S)"
            sx={{ height: 40, minWidth: 92, borderRadius: '8px', '&.Mui-disabled': { background: '#e2e8f0', color: '#64748b' } }}
          >
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </Box>
        {urlError && <Box sx={{ color: 'error.main', fontSize: 12 }}>{urlError}</Box>}
        {error && <Alert severity="error" sx={{ py: 0 }} onClose={() => onError('')}>{error}</Alert>}
        {notes.length > 0 && (
          <Alert severity="info" sx={{ py: 0 }} onClose={onDismissNotes}>
            Check these before you save:
            <Box component="ul" sx={{ m: 0, pl: 2.5 }}>{notes.map((note) => <li key={note}>{note}</li>)}</Box>
          </Alert>
        )}
        {secrets.length > 0 && (
          <Alert severity="warning" sx={{ py: 0 }}>
            {secrets.join(', ')} will be saved as plain text that others in your team can read. Use a {'{{$parameter}}'} or a protected global property instead.
          </Alert>
        )}
      </Box>

      <Box sx={{ mx: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: LINE }}>
        <Tabs value={section} onChange={(_, next) => onSection(next)} sx={{ minHeight: 42 }}>
          {SECTIONS.map((name) => (
            <Tab
              key={name}
              value={name}
              label={(
                <span>
                  {name}
                  {(count[name] > 0 || (name === 'Body' && draft.bodyMode !== NO_BODY)) && (
                    <Box component="sup" sx={{ ml: 0.5, fontSize: 10, lineHeight: 0, color: 'primary.main' }}>{count[name] || '●'}</Box>
                  )}
                </span>
              )}
              sx={{ textTransform: 'none', minHeight: 42, minWidth: 0, px: 0, mr: 3 }}
            />
          ))}
        </Tabs>
        {section === 'Body' && <BodyTypeSelect mode={draft.bodyMode} text={draft.bodyText} onChange={onEdit} />}
        {section === 'Auth' && <AuthTypeSelect headers={draft.headers} onChange={(next) => onEdit({ headers: next })} />}
      </Box>

      <Box role="tabpanel" aria-label={section} sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
        {section === 'Params' && (
          <TextTable
            name="Param" text={draft.url} parse={parseQuery} parameters={parameters} hint="Query"
            serialize={(rows) => withQuery(draft.url, rows)} onChange={(url) => onEdit({ url })}
          />
        )}
        {section === 'Body' && (
          <BodyEditor mode={draft.bodyMode} text={draft.bodyText} method={draft.method} parameters={parameters} onChange={onEdit} />
        )}
        {section === 'Headers' && (
          <KeyValueTable name="Header" rows={draft.headers} onChange={(next) => onEdit({ headers: next })} parameters={parameters} hint="Headers without a value are not saved. Type {{$ to insert a parameter." />
        )}
        {section === 'Auth' && <AuthEditor headers={draft.headers} parameters={parameters} onChange={(next) => onEdit({ headers: next })} />}
      </Box>
    </Box>
  );
}
