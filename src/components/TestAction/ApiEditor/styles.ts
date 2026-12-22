import { SxProps, Theme } from '@mui/material';

const METHOD_COLORS: Record<string, string> = {
  GET: '#15803d', POST: '#7c3aed', PUT: '#b45309', PATCH: '#b45309', DELETE: '#dc2626',
};

export const methodColor = (method: string) => METHOD_COLORS[method.toUpperCase()] ?? '#475569';

export const LINE = '#d5e0ea';

/** Borderless dropdown that sits in the tab row, like a text link with an arrow. */
export const inlineSelectSx: SxProps<Theme> = {
  color: 'primary.main',
  fontSize: 14,
  fontWeight: 600,
  '& .MuiSelect-icon': { color: 'primary.main' },
};

export const codeSx: SxProps<Theme> = {
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  fontSize: 13,
  lineHeight: 1.6,
};
