import { Autocomplete, Box, IconButton, InputBase, Typography } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useState } from 'react';
import { Parameter } from '@/types/testAction.types';
import { KeyValueRow } from './apiRequest';
import { LINE } from './styles';

const OPEN_PLACEHOLDER = /\{\{\$([^{}]*)$/;

const ROW = { display: 'grid', gridTemplateColumns: '2fr 3fr 40px', alignItems: 'center', justifyItems: 'stretch' } as const;
const CELL = { px: 1.5, py: 0.5, minWidth: 0, borderRight: 1, borderColor: LINE } as const;

interface ParamInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  parameters: Parameter[];
  placeholder?: string;
}

/** Text field that suggests the action's parameters while the text ends in an open `{{$`. */
export function ParamInput({ label, value, onChange, parameters, placeholder }: ParamInputProps) {
  const search = value.match(OPEN_PLACEHOLDER)?.[1].toLowerCase();
  const options = search === undefined ? [] : parameters.map((p) => p.name).filter((name) => name.toLowerCase().includes(search));
  return (
    <Autocomplete
      freeSolo
      fullWidth
      disableClearable
      size="small"
      options={options}
      filterOptions={(all) => all}
      value={value}
      inputValue={value}
      onInputChange={(_, text, reason) => { if (reason === 'input') onChange(text); }}
      onChange={(_, name, reason) => {
        if (reason === 'selectOption') onChange(value.replace(OPEN_PLACEHOLDER, () => `{{$${name}}}`));
      }}
      renderInput={(params) => (
        <InputBase
          ref={params.InputProps.ref}
          fullWidth
          placeholder={placeholder}
          inputProps={{ ...params.inputProps, 'aria-label': label, className: undefined }}
          sx={{ fontSize: 14 }}
        />
      )}
    />
  );
}

interface KeyValueTableProps<T extends KeyValueRow> {
  /** Names the rows for screen readers, e.g. "Header". */
  name: string;
  rows: T[];
  onChange: (rows: T[]) => void;
  parameters: Parameter[];
  hint?: string;
}

/** Editable rows with a spare blank row at the end, so there is no "Add" button to press. */
export function KeyValueTable<T extends KeyValueRow>({ name, rows, onChange, parameters, hint }: KeyValueTableProps<T>) {
  const last = rows[rows.length - 1];
  const shown = !last || last.key || last.value ? [...rows, { key: '', value: '' } as T] : rows;
  const update = (index: number, change: Partial<KeyValueRow>) =>
    onChange(shown.map((row, i) => (i === index ? { ...row, source: undefined, ...change } : row)));

  return (
    <Box>
      {hint && <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{hint}</Typography>}
      <Box sx={{ border: 1, borderColor: LINE, borderRadius: '8px', overflow: 'hidden' }}>
        <Box sx={{ ...ROW, bgcolor: 'background.default', fontSize: 13, fontWeight: 600, color: 'text.secondary' }}>
          <Box sx={CELL}>Name</Box>
          <Box sx={CELL}>Value</Box>
          <span />
        </Box>
        {shown.map((row, index) => (
          <Box key={index} sx={{ ...ROW, borderTop: 1, borderColor: LINE }}>
            <Box sx={CELL}>
              <InputBase
                fullWidth
                value={row.key}
                placeholder="Name"
                onChange={(e) => update(index, { key: e.target.value })}
                inputProps={{ 'aria-label': `${name} name ${index + 1}` }}
                sx={{ fontSize: 14 }}
              />
            </Box>
            <Box sx={CELL}>
              <ParamInput
                label={`${name} value ${index + 1}`}
                value={row.value}
                placeholder="Value"
                parameters={parameters}
                onChange={(value) => update(index, { value })}
              />
            </Box>
            <IconButton
              size="small"
              aria-label={`Delete ${name.toLowerCase()} ${index + 1}`}
              sx={{ visibility: index === shown.length - 1 && !row.key && !row.value ? 'hidden' : 'visible', '&:hover': { color: 'error.main' } }}
              onClick={() => onChange(shown.filter((_, i) => i !== index))}
            >
              <DeleteIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

interface TextTableProps {
  name: string;
  text: string;
  parse: (text: string) => KeyValueRow[];
  serialize: (rows: KeyValueRow[]) => string;
  onChange: (text: string) => void;
  parameters: Parameter[];
  hint?: string;
}

/** A table over a piece of text (query string, form body). Half-typed rows live only in the table. */
export function TextTable({ text, parse, serialize, onChange, ...table }: TextTableProps) {
  const [state, setState] = useState(() => ({ text, rows: parse(text) }));
  // The text changed somewhere else (typing in the URL bar, a cURL paste): read it again.
  if (state.text !== text) setState({ text, rows: parse(text) });
  return (
    <KeyValueTable
      {...table}
      rows={state.rows}
      onChange={(rows) => {
        const next = serialize(rows);
        setState({ text: next, rows });
        onChange(next);
      }}
    />
  );
}
