import { Box, Button, InputBase, ListSubheader, MenuItem, Paper, Select, Typography } from '@mui/material';
import { KeyboardEvent, useLayoutEffect, useRef, useState } from 'react';
import { Parameter } from '@/types/testAction.types';
import {
  BODY_MODES, FORM_URLENCODED, MULTIPART, NO_BODY, parseFormLines, parsePairs, serializeFormLines, serializePairs, validateBody,
} from './apiRequest';
import { TextTable } from './KeyValueTable';
import { LINE, codeSx, inlineSelectSx } from './styles';

interface Props {
  mode: string;
  text: string;
  method: string;
  parameters: Parameter[];
  onChange: (change: { bodyMode?: string; bodyText?: string }) => void;
}

const PAIRS: Record<string, string> = { '{': '}', '[': ']', '"': '"', "'": "'", '<': '>' };
const CLOSERS = Object.values(PAIRS);
const isForm = (mode: string) => mode === MULTIPART || mode === FORM_URLENCODED;

const GROUPS = [
  { label: 'Form', values: [MULTIPART, FORM_URLENCODED] },
  { label: 'Raw', values: ['application/json', 'application/xml', 'text/xml', 'text/plain'] },
  { label: 'Other', values: [NO_BODY] },
];
const labelOf = (mode: string) => BODY_MODES.find((m) => m.value === mode)?.label ?? mode;

export function BodyTypeSelect({ mode, text, onChange }: Pick<Props, 'mode' | 'text' | 'onChange'>) {
  const change = (next: string) => {
    if (isForm(mode) && isForm(next) && mode !== next) {
      const rows = mode === MULTIPART ? parseFormLines(text) : parsePairs(text);
      const plain = rows.map(({ key, value }) => ({ key, value }));
      onChange({ bodyMode: next, bodyText: next === MULTIPART ? serializeFormLines(plain) : serializePairs(plain) });
    } else {
      onChange({ bodyMode: next });
    }
  };
  const known = GROUPS.some((g) => g.values.includes(mode));
  return (
    <Select
      variant="standard"
      disableUnderline
      value={mode}
      onChange={(e) => change(e.target.value)}
      renderValue={labelOf}
      sx={inlineSelectSx}
      SelectDisplayProps={{ 'aria-label': `Body type: ${labelOf(mode)}` }}
    >
      {GROUPS.flatMap((group) => [
        <ListSubheader key={group.label} sx={{ lineHeight: '30px', fontSize: 11, textTransform: 'uppercase' }}>{group.label}</ListSubheader>,
        ...group.values.map((value) => <MenuItem key={value} dense value={value}>{labelOf(value)}</MenuItem>),
      ])}
      {!known && <MenuItem dense value={mode}>{mode}</MenuItem>}
    </Select>
  );
}

export default function BodyEditor({ mode, text, method, parameters, onChange }: Props) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {mode !== NO_BODY && (method === 'GET' || method === 'HEAD') && (
        <Typography variant="body2" color="warning.main">NOVA doesn't send a body with {method} requests.</Typography>
      )}
      {mode === NO_BODY && <Typography variant="body2" color="text.secondary">No Body</Typography>}
      {mode === MULTIPART && (
        <TextTable
          key={mode} name="Field" text={text} parse={parseFormLines} serialize={serializeFormLines} parameters={parameters}
          onChange={(bodyText) => onChange({ bodyText })}
          hint="Fields without a value are not sent. File uploads aren't supported yet: @path is sent as text."
        />
      )}
      {mode === FORM_URLENCODED && (
        <TextTable
          key={mode} name="Field" text={text} parse={parsePairs} serialize={serializePairs} parameters={parameters}
          onChange={(bodyText) => onChange({ bodyText })}
          hint="Values are URL-encoded for you."
        />
      )}
      {mode !== NO_BODY && !isForm(mode) && (
        <TextBody mode={mode} text={text} parameters={parameters} onChange={(bodyText) => onChange({ bodyText })} />
      )}
    </Box>
  );
}

function TextBody({ mode, text, parameters, onChange }: { mode: string; text: string; parameters: Parameter[]; onChange: (text: string) => void }) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [search, setSearch] = useState<string | null>(null);
  const [selected, setSelected] = useState(0);
  // Applied right after React writes the new text, so the next keystroke lands in the right place.
  const pendingCaret = useRef<number | null>(null);
  const error = validateBody(text, mode);
  const matches = search === null ? [] : parameters.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  useLayoutEffect(() => {
    if (pendingCaret.current === null) return;
    inputRef.current?.focus();
    inputRef.current?.setSelectionRange(pendingCaret.current, pendingCaret.current);
    pendingCaret.current = null;
  });

  const track = (value: string, caret: number) => {
    setSearch(value.slice(0, caret).match(/\{\{\$([^{}]*)$/)?.[1] ?? null);
    setSelected(0);
  };
  const replace = (start: number, end: number, insert: string, caret = start + insert.length) => {
    const next = text.slice(0, start) + insert + text.slice(end);
    pendingCaret.current = caret;
    onChange(next);
    track(next, caret);
  };
  const insertParameter = (name: string) => {
    const start = inputRef.current?.selectionStart ?? text.length;
    const end = inputRef.current?.selectionEnd ?? text.length;
    const open = text.slice(0, start).match(/\{\{\$[^{}]*$/)?.[0].length ?? 0;
    // Bracket pairing may already have typed the closing braces.
    const closed = open ? text.slice(end).match(/^\}{0,2}/)?.[0].length ?? 0 : 0;
    replace(start - open, end + closed, `{{$${name}}}`);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    const start = inputRef.current?.selectionStart ?? 0;
    const end = inputRef.current?.selectionEnd ?? 0;
    if (matches.length) {
      const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
      if (step) {
        e.preventDefault();
        setSelected((selected + step + matches.length) % matches.length);
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        insertParameter(matches[selected].name);
        return;
      }
      if (e.key === 'Escape') {
        e.stopPropagation();
        setSearch(null);
        return;
      }
    }
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      replace(start, end, '  ');
    } else if (start === end && !e.ctrlKey && !e.metaKey) {
      const isQuote = e.key === '"' || e.key === "'";
      if (CLOSERS.includes(e.key) && text[start] === e.key) {
        // Type over the closing character that pairing already added.
        e.preventDefault();
        inputRef.current?.setSelectionRange(start + 1, start + 1);
        track(text, start + 1);
      } else if (PAIRS[e.key] && !(isQuote && /\w/.test(text[start - 1] ?? ''))) {
        e.preventDefault();
        replace(start, end, e.key + PAIRS[e.key], start + 1);
      }
    }
  };

  return (
    <>
      {parameters.length > 0 && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          <Typography variant="caption" color="text.secondary">Insert parameter:</Typography>
          {parameters.map((p) => (
            <Button key={p.name} size="small" variant="outlined" sx={{ textTransform: 'none', py: 0 }} onClick={() => insertParameter(p.name)}>
              {p.name}
            </Button>
          ))}
        </Box>
      )}
      <InputBase
        multiline
        minRows={14}
        fullWidth
        value={text}
        error={!!error}
        inputRef={inputRef}
        onChange={(e) => {
          onChange(e.target.value);
          track(e.target.value, (e.target as HTMLTextAreaElement).selectionStart);
        }}
        onKeyDown={handleKeyDown}
        inputProps={{ 'aria-label': 'Request body', spellCheck: false }}
        sx={{
          ...codeSx, p: 1.5, border: 1, borderColor: error ? 'error.main' : LINE, borderRadius: '8px', alignItems: 'flex-start',
          '&.Mui-focused': { borderColor: error ? 'error.main' : 'primary.main' },
        }}
      />
      <Typography variant="caption" color={error ? 'error' : 'text.secondary'}>{error || 'Type {{$ to insert a parameter.'}</Typography>
      {matches.length > 0 && (
        <Paper variant="outlined" role="listbox" aria-label="Parameters" sx={{ maxHeight: 180, overflowY: 'auto', width: 320 }}>
          {matches.map((p, i) => (
            <MenuItem key={p.name} dense role="option" aria-selected={i === selected} selected={i === selected} onClick={() => insertParameter(p.name)}>
              {p.name}
            </MenuItem>
          ))}
        </Paper>
      )}
    </>
  );
}
