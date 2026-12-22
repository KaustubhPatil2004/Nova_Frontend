import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, InputBase, List, ListItem, ListItemButton, ListItemIcon, Menu, MenuItem, Tooltip, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SearchIcon from '@mui/icons-material/Search';
import TerminalIcon from '@mui/icons-material/Terminal';
import { useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { addTestApi, updateTestApi } from '@/api/testApi.api';
import { Parameter } from '@/types/testAction.types';
import { TestApiResponse } from '@/types/testApi.types';
import { ApiDraft, NO_BODY, copyName, draftSignature, emptyDraft, toDraft, toPayload } from './apiRequest';
import CurlImport from './CurlImport';
import { CurlResult, suggestName } from './curlParser';
import RequestPane, { Section } from './RequestPane';
import { LINE, methodColor } from './styles';

interface Props {
  onClose: () => void;
  apis: TestApiResponse[];
  context: string;
  parameters: Parameter[];
  /** API to open first. Leave out to start with a new one. */
  initialApi?: TestApiResponse | null;
  /** Start with an unsaved copy of `initialApi` instead of the API itself. */
  duplicate?: boolean;
  onApisChange: (apis: TestApiResponse[]) => void;
}

interface OpenRequest {
  id: number;
  /** Shown until the request has a name, e.g. "Untitled 1". */
  title: string;
  /** Set on a duplicate until it is saved: the name it gets if the user leaves the name empty. */
  copyName?: string;
  original: ApiDraft;
  draft: ApiDraft;
  section: Section;
  notes: string[];
  error: string;
  saving: boolean;
}

const isDirty = (request: OpenRequest) => !!request.copyName || draftSignature(request.draft) !== draftSignature(request.original);
const titleOf = (request: OpenRequest) => request.draft.apiName || request.title;

/** The section that has something in it, so an opened request doesn't start on an empty table. */
const firstSection = (draft: ApiDraft): Section =>
  (draft.url.includes('?') ? 'Params' : draft.bodyMode !== NO_BODY ? 'Body' : draft.headers.length ? 'Headers' : 'Params');

/**
 * API workspace: the context's APIs on the left, open requests as tabs, cURL import on the right.
 * Nothing reaches the server until Save. Render it only while it is open, so it starts fresh.
 */
export default function ApiEditorDialog({ onClose, apis, context, parameters, initialApi, duplicate, onApisChange }: Props) {
  const nextId = useRef(2);
  const untitled = useRef(initialApi ? 0 : 1);
  const makeRequest = (id: number, draft: ApiDraft, title = ''): OpenRequest => ({
    id, title, original: draft, draft, section: firstSection(draft), notes: [], error: '', saving: false,
  });
  const makeCopy = (id: number, api: TestApiResponse, openNames: string[] = []): OpenRequest => {
    const name = copyName(api.apiName, [...apis.map((other) => other.apiName), ...openNames]);
    const draft = { ...toDraft(api), _id: undefined, apiName: name };
    return { ...makeRequest(id, draft, name), copyName: name };
  };
  const [requests, setRequests] = useState<OpenRequest[]>(() => [
    !initialApi ? makeRequest(1, emptyDraft(), 'Untitled 1')
      : duplicate ? makeCopy(1, initialApi)
        : makeRequest(1, toDraft(initialApi)),
  ]);
  const [activeId, setActiveId] = useState(1);
  const [showCurl, setShowCurl] = useState(!initialApi);
  const [search, setSearch] = useState('');
  const [discard, setDiscard] = useState<{ names: string[]; run: () => void } | null>(null);

  const [menu, setMenu] = useState<{ api: TestApiResponse; top: number; left: number } | null>(null);

  const active = requests.find((request) => request.id === activeId);
  const saving = requests.some((request) => request.saving);

  const update = (id: number, change: Partial<OpenRequest> | ((request: OpenRequest) => Partial<OpenRequest>)) =>
    setRequests((all) => all.map((request) => (
      request.id === id ? { ...request, ...(typeof change === 'function' ? change(request) : change) } : request
    )));
  const open = (request: OpenRequest) => {
    setRequests((all) => [...all, request]);
    setActiveId(request.id);
  };
  const openNew = () => open(makeRequest(nextId.current++, emptyDraft(), `Untitled ${++untitled.current}`));
  const openApi = (api: TestApiResponse) => {
    const already = requests.find((request) => request.draft._id && request.draft._id === api._id);
    if (already) setActiveId(already.id);
    else open(makeRequest(nextId.current++, toDraft(api)));
  };

  const duplicateApi = (api: TestApiResponse) => open(makeCopy(nextId.current++, api, requests.map(titleOf)));

  /** Runs an action that closes these requests, asking first if any has unsaved changes. */
  const closing = (closed: OpenRequest[], run: () => void) => {
    if (closed.some((request) => request.saving)) return;
    const names = closed.filter(isDirty).map(titleOf);
    if (names.length) setDiscard({ names, run });
    else run();
  };
  const closeRequest = (request: OpenRequest) => closing([request], () => {
    const index = requests.findIndex((r) => r.id === request.id);
    const rest = requests.filter((r) => r.id !== request.id);
    setRequests(rest);
    if (request.id === activeId) setActiveId((rest[index] ?? rest[index - 1])?.id ?? 0);
  });

  const fillFromCurl = (request: OpenRequest, { draft, warnings }: CurlResult): Partial<OpenRequest> => ({
    draft: { ...draft, _id: request.draft._id, savedBody: request.draft.savedBody, apiName: request.draft.apiName || suggestName(draft) },
    section: firstSection(draft),
    notes: warnings,
    error: '',
  });
  // An import never overwrites work: it reuses the open request only if that one is still blank.
  const importCurl = (result: CurlResult) => {
    if (active && !active.draft._id && !isDirty(active)) {
      update(active.id, (request) => fillFromCurl(request, result));
    } else {
      const request = makeRequest(nextId.current++, emptyDraft(), `Untitled ${++untitled.current}`);
      open({ ...request, ...fillFromCurl(request, result) });
    }
  };

  const save = async (request: OpenRequest) => {
    const sent = { ...request.draft, apiName: request.draft.apiName.trim() ? request.draft.apiName : request.copyName ?? '' };
    update(request.id, { saving: true, error: '', draft: sent });
    const fail = (error: string) => update(request.id, { saving: false, error });
    try {
      const payload = toPayload(sent, request.original, parameters);
      const existing = apis.find((api) => api._id && api._id === sent._id);
      const response = existing
        ? await updateTestApi({ ...payload, _id: existing._id, context: existing.context } as TestApiResponse)
        : await addTestApi(payload, context);
      if ((response.status !== 200 && response.status !== 201) || !response.data) {
        const message = (response.data as { message?: string | string[] } | undefined)?.message;
        fail([message ?? response.statusText].flat().join(', ') || 'The API could not be saved.');
        return;
      }
      const saved = toDraft(response.data);
      const record = response.data;
      onApisChange(existing ? apis.map((api) => (api._id === record._id ? record : api)) : [...apis, record]);
      update(request.id, (current) => ({
        saving: false,
        notes: [],
        copyName: undefined,
        original: saved,
        // Keep anything typed while the save was running.
        draft: draftSignature(current.draft) === draftSignature(sent)
          ? saved
          : { ...current.draft, _id: saved._id, savedBody: saved.savedBody },
      }));
      toast.success(existing ? 'API updated successfully' : 'API added successfully');
    } catch (e) {
      fail((e as Error).message || 'The API could not be saved.');
    }
  };

  const visibleApis = apis.filter((api) => `${api.apiName} ${api.url}`.toLowerCase().includes(search.trim().toLowerCase()));
  const closeAll = () => closing(requests, onClose);

  return (
    <Dialog open onClose={closeAll} maxWidth={false} fullWidth aria-labelledby="api-editor-title" slotProps={{ paper: { sx: { m: 2, height: 'calc(100% - 32px)', maxHeight: 'none', width: 'calc(100% - 32px)' } } }}>
      <Box sx={{ px: 2, height: 46, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: LINE }}>
        <Typography id="api-editor-title" component="h2" sx={{ fontWeight: 600 }}>APIs{context ? ` – ${context}` : ''}</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Button size="small" variant={showCurl ? 'text' : 'outlined'} startIcon={<TerminalIcon />} aria-pressed={showCurl} onClick={() => setShowCurl(!showCurl)}>
            {showCurl ? 'Hide cURL' : 'Import cURL'}
          </Button>
          <IconButton size="small" aria-label="Close" onClick={closeAll}><CloseIcon /></IconButton>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <Box sx={{ width: 250, flexShrink: 0, borderRight: 1, borderColor: LINE, display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
          <Box sx={{ height: 44, flexShrink: 0, px: 1.5, display: 'flex', alignItems: 'center', gap: 1, borderBottom: 1, borderColor: LINE }}>
            <SearchIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
            <InputBase fullWidth placeholder="Search APIs" value={search} onChange={(e) => setSearch(e.target.value)} inputProps={{ 'aria-label': 'Search APIs' }} sx={{ fontSize: 14 }} />
          </Box>
          <List dense aria-label="APIs" sx={{ flex: 1, overflowY: 'auto', py: 0.5 }}>
            {visibleApis.map((api) => (
              <ListItem
                key={api._id ?? api.apiName}
                disablePadding
                onContextMenu={(e) => { e.preventDefault(); setMenu({ api, top: e.clientY, left: e.clientX }); }}
                secondaryAction={(
                  <Tooltip title="Duplicate">
                    <IconButton size="small" edge="end" aria-label={`Duplicate ${api.apiName}`} onClick={() => duplicateApi(api)}>
                      <ContentCopyIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                  </Tooltip>
                )}
                sx={{
                  '& .MuiListItemSecondaryAction-root': { opacity: 0 },
                  '&:hover .MuiListItemSecondaryAction-root, &:focus-within .MuiListItemSecondaryAction-root': { opacity: 1 },
                }}
              >
                <ListItemButton selected={!!api._id && api._id === active?.draft._id} title={api.apiName} onClick={() => openApi(api)} sx={{ py: 0.25, px: 1.5 }}>
                  <Typography component="span" sx={{ width: 50, flexShrink: 0, fontSize: 11, fontWeight: 600, color: methodColor(api.method) }}>{api.method.toUpperCase()}</Typography>
                  <Typography component="span" noWrap sx={{ fontSize: 13.5 }}>{api.apiName}</Typography>
                </ListItemButton>
              </ListItem>
            ))}
            {!visibleApis.length && <Typography variant="body2" color="text.secondary" sx={{ px: 1.5, py: 1 }}>No APIs found.</Typography>}
          </List>
        </Box>

        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <Box role="group" aria-label="Open requests" sx={{ height: 44, flexShrink: 0, px: 1, display: 'flex', alignItems: 'flex-end', gap: 0.5, overflowX: 'auto', borderBottom: 1, borderColor: LINE }}>
            {requests.map((request) => {
              const isActive = request.id === activeId;
              return (
                <Box
                  key={request.id}
                  sx={{
                    display: 'flex', alignItems: 'center', flexShrink: 0, height: 36, pr: 0.5, mb: '-1px', borderRadius: '8px 8px 0 0',
                    border: 1, borderColor: isActive ? LINE : 'transparent', borderBottomColor: isActive ? '#fff' : 'transparent',
                    bgcolor: isActive ? '#fff' : 'background.default',
                  }}
                >
                  <Box
                    component="button"
                    type="button"
                    aria-current={isActive || undefined}
                    title={titleOf(request)}
                    onClick={() => setActiveId(request.id)}
                    sx={{ all: 'unset', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 0.75, height: '100%', pl: 1.25, fontSize: 13.5, '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', borderRadius: '6px' } }}
                  >
                    <Box component="span" sx={{ fontSize: 12, fontWeight: 600, color: methodColor(request.draft.method) }}>{request.draft.method}</Box>
                    <Box component="span" sx={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{titleOf(request)}</Box>
                    {isDirty(request) && <Box component="span" role="img" aria-label="Unsaved" sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: 'primary.main' }} />}
                  </Box>
                  <IconButton size="small" aria-label={`Close ${titleOf(request)}`} onClick={() => closeRequest(request)} sx={{ p: 0.25, ml: 0.5 }}>
                    <CloseIcon sx={{ fontSize: 15 }} />
                  </IconButton>
                </Box>
              );
            })}
            <Tooltip title="New API"><IconButton size="small" aria-label="New API" onClick={openNew} sx={{ mb: 0.5 }}><AddIcon fontSize="small" /></IconButton></Tooltip>
          </Box>

          <Box sx={{ flex: 1, minHeight: 0, display: 'flex' }}>
            {active ? (
              <RequestPane
                key={active.id}
                draft={active.draft}
                savedName={active.original._id ? active.original.apiName : ''}
                defaultName={active.copyName ?? ''}
                section={active.section}
                notes={active.notes}
                error={active.error}
                dirty={isDirty(active)}
                saving={saving}
                parameters={parameters}
                onEdit={(change) => update(active.id, (request) => ({ draft: { ...request.draft, ...change }, error: '' }))}
                onSection={(section) => update(active.id, { section })}
                onError={(error) => update(active.id, { error })}
                onDismissNotes={() => update(active.id, { notes: [] })}
                onPasteCurl={(result) => update(active.id, (request) => fillFromCurl(request, result))}
                onSave={() => save(active)}
              />
            ) : (
              <Box sx={{ flex: 1, display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 1.5 }}>
                <Typography color="text.secondary">Pick an API on the left, or start a new one.</Typography>
                <Button variant="contained" startIcon={<AddIcon />} onClick={openNew}>New API</Button>
              </Box>
            )}
            {showCurl && (
              <Box sx={{ width: '36%', flexShrink: 0, borderLeft: 1, borderColor: LINE }}>
                <CurlImport onImport={importCurl} />
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      <Menu open={!!menu} onClose={() => setMenu(null)} anchorReference="anchorPosition" anchorPosition={menu ?? undefined}>
        <MenuItem dense onClick={() => { if (menu) duplicateApi(menu.api); setMenu(null); }}>
          <ListItemIcon><ContentCopyIcon sx={{ fontSize: 17 }} /></ListItemIcon>
          Duplicate
        </MenuItem>
      </Menu>

      <Dialog open={!!discard} onClose={() => setDiscard(null)}>
        <DialogTitle>Discard unsaved changes?</DialogTitle>
        <DialogContent>These haven't been saved: {discard?.names.join(', ')}.</DialogContent>
        <DialogActions>
          <Button onClick={() => setDiscard(null)}>Keep editing</Button>
          <Button color="error" variant="contained" onClick={() => { setDiscard(null); discard?.run(); }}>Discard</Button>
        </DialogActions>
      </Dialog>
    </Dialog>
  );
}
