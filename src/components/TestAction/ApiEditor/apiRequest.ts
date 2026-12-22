import { Parameter } from '@/types/testAction.types';
import { Headers, RequestBody, TestApiResponse } from '@/types/testApi.types';

/**
 * Conversion between a saved API record and the flat state the editor works on.
 *
 * Saved text (URL, raw body) is the source of truth. Tables are views over it, so a value nobody
 * touched is written back byte for byte.
 */

export const FORM_URLENCODED = 'application/x-www-form-urlencoded';
export const MULTIPART = 'multipart/form-data';
export const NO_BODY = 'none';

export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

export const BODY_MODES: { value: string; label: string }[] = [
  { value: NO_BODY, label: 'No Body' },
  { value: 'application/json', label: 'JSON' },
  { value: 'application/xml', label: 'XML' },
  { value: 'text/xml', label: 'XML (SOAP, text/xml)' },
  { value: 'text/plain', label: 'Text' },
  { value: MULTIPART, label: 'Multipart Form' },
  { value: FORM_URLENCODED, label: 'Form URL Encoded' },
];

export interface KeyValueRow {
  key: string;
  value: string;
  /** Original text of the row. Kept until the row is edited so its encoding is not rewritten. */
  source?: string;
}

export interface HeaderRow {
  key: string;
  value: string;
  /** The saved header this row came from. Reused as is while key and value are unchanged. */
  saved?: Headers;
}

export interface ApiDraft {
  _id?: string;
  apiName: string;
  method: string;
  url: string;
  headers: HeaderRow[];
  /** NO_BODY or a request type. */
  bodyMode: string;
  bodyText: string;
  /** The saved body, reused as is while type and text are unchanged. */
  savedBody?: { requestType: string; body: RequestBody };
}

export interface ApiPayload {
  apiName: string;
  method: string;
  url: string;
  requestType: string;
  headers: Headers[];
  body: RequestBody;
}

const PLACEHOLDER = /\{\{\$[^{}]*\}\}/;
const PLACEHOLDERS = /\{\{\$([^{}]+)\}\}/g;
const WHOLE_PLACEHOLDER = /^\{\{\$([^{}]+)\}\}$/;

export const hasPlaceholder = (text: string) => PLACEHOLDER.test(text);

export const emptyDraft = (): ApiDraft => ({
  apiName: '', method: 'GET', url: '', headers: [], bodyMode: NO_BODY, bodyText: '',
});

/** The old editor wrapped a parameter header again on every save: {{${{$x}}}} means {{$x}}. */
const unwrap = (value: string) => value.replace(/(?:\{\{\$){2,}([^{}]*)(?:\}\}){2,}/g, '{{$$$1}}');

export function toDraft(api: TestApiResponse): ApiDraft {
  const raw = api.body?.raw ?? '';
  return {
    _id: api._id,
    apiName: api.apiName,
    method: api.method,
    url: api.url,
    headers: (api.headers ?? []).map((header) => {
      const saved = header.value?.value ?? '';
      let value = unwrap(saved);
      // Some records flag a bare name as a parameter; show it in the {{$name}} form it stands for.
      if (header.value?.isParameter && value && !hasPlaceholder(value)) value = `{{$${value}}}`;
      return { key: header.key, value, saved: header.value ? header : undefined };
    }),
    bodyMode: raw ? api.requestType : NO_BODY,
    bodyText: raw,
    savedBody: api.body ? { requestType: api.requestType, body: api.body } : undefined,
  };
}

/** Name for a duplicate: "Copy" is added until no other API has the name. */
export function copyName(name: string, taken: string[]): string {
  const used = new Set(taken.map((other) => other.trim()));
  let copy = `${name.trim()}Copy`;
  while (used.has(copy)) copy += 'Copy';
  return copy;
}

function toHeaders(rows: HeaderRow[], original: HeaderRow[], parameters: Parameter[]): Headers[] {
  return rows
    .filter((row) => row.key.trim() && row.value.trim())
    .map((row) => {
      const before = original.find((o) => o.saved && o.saved === row.saved);
      if (before?.saved && before.key === row.key && before.value === row.value) return before.saved;
      const name = row.value.trim().match(WHOLE_PLACEHOLDER)?.[1];
      return {
        key: row.key.trim(),
        value: {
          value: row.value.trim(),
          isParameter: !!name && !name.includes('->'),
          paramType: parameters.find((p) => p.name === name)?.paramType,
        },
      };
    });
}

export function toPayload(draft: ApiDraft, original: ApiDraft, parameters: Parameter[]): ApiPayload {
  const raw = draft.bodyMode === NO_BODY ? '' : draft.bodyText;
  // The backend requires a request type even when nothing is sent.
  const requestType = draft.bodyMode === NO_BODY
    ? draft.savedBody?.requestType ?? 'application/json'
    : draft.bodyMode;
  const saved = draft.savedBody;
  const body = saved && saved.requestType === requestType && (saved.body.raw ?? '') === raw
    ? saved.body
    : buildBody(raw, requestType, parameters);
  return {
    // Steps find an API by its exact name, so an old name with a stray space must survive a save.
    apiName: draft.apiName === original.apiName ? draft.apiName : draft.apiName.trim(),
    method: draft.method,
    url: draft.url === original.url ? draft.url : draft.url.trim(),
    requestType,
    headers: toHeaders(draft.headers, original.headers, parameters),
    body,
  };
}

/** What the user can change, for comparing two drafts. */
export const draftSignature = (draft: ApiDraft) => JSON.stringify([
  draft.apiName, draft.method, draft.url,
  draft.headers.filter((h) => h.key || h.value).map((h) => [h.key, h.value]),
  draft.bodyMode, draft.bodyMode === NO_BODY ? '' : draft.bodyText,
]);

// ---------------------------------------------------------------------------------------------
// Query string and form-urlencoded rows

const decode = (text: string) => {
  try {
    return decodeURIComponent(text.replace(/\+/g, ' '));
  } catch {
    return text;
  }
};

/** Percent-encodes text but leaves {{$placeholders}} readable for the test runner. */
export const encodeKeepingPlaceholders = (text: string) =>
  text.split(/(\{\{\$[^{}]*\}\})/).map((part, i) => (i % 2 ? part : encodeURIComponent(part))).join('');

export function parsePairs(text: string): KeyValueRow[] {
  if (!text) return [];
  return text.split('&').filter(Boolean).map((source) => {
    const eq = source.indexOf('=');
    return eq < 0
      ? { key: decode(source), value: '', source }
      : { key: decode(source.slice(0, eq)), value: decode(source.slice(eq + 1)), source };
  });
}

export const serializePairs = (rows: KeyValueRow[]) => rows
  .filter((row) => row.source !== undefined || row.key)
  .map((row) => row.source ?? `${encodeKeepingPlaceholders(row.key)}=${encodeKeepingPlaceholders(row.value)}`)
  .join('&');

export function splitUrl(url: string): { base: string; query: string; hash: string } {
  const hashAt = url.indexOf('#');
  const hash = hashAt < 0 ? '' : url.slice(hashAt);
  const rest = hashAt < 0 ? url : url.slice(0, hashAt);
  const queryAt = rest.indexOf('?');
  return queryAt < 0
    ? { base: rest, query: '', hash }
    : { base: rest.slice(0, queryAt), query: rest.slice(queryAt + 1), hash };
}

export const parseQuery = (url: string) => parsePairs(splitUrl(url).query);

export function withQuery(url: string, rows: KeyValueRow[]): string {
  const { base, hash } = splitUrl(url);
  const query = serializePairs(rows);
  return `${base}${query ? `?${query}` : ''}${hash}`;
}

// ---------------------------------------------------------------------------------------------
// Multipart rows: one `name=value` line per field, `@` marks a file

export const parseFormLines = (text: string): KeyValueRow[] =>
  text.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
    const eq = line.indexOf('=');
    return eq < 0
      ? { key: line, value: '' }
      : { key: line.slice(0, eq).trim(), value: line.slice(eq + 1).trim() };
  });

export const serializeFormLines = (rows: KeyValueRow[]) => rows
  .filter((row) => row.key)
  .map((row) => `${row.key}=${row.value.replace(/\r?\n/g, ' ')}`)
  .join('\n');

// ---------------------------------------------------------------------------------------------
// Validation

export function validateUrl(url: string): string {
  if (!url.trim()) return 'URL is required';
  const text = url.trim().replace(PLACEHOLDERS, 'param');
  if (text.startsWith('/') || /^\{\{\$/.test(url.trim())) return '';
  try {
    return ['http:', 'https:'].includes(new URL(text).protocol) ? '' : 'URL must start with http:// or https://';
  } catch {
    return 'Enter a full URL starting with http:// or https://';
  }
}

export function validateBody(text: string, mode: string): string {
  if (!text.trim()) return '';
  if (mode === 'application/json') {
    if (/"[^"\n]*\{\{\$[^{}]*\}\}[^"\n]*"/.test(text)) {
      return 'Remove the quotes around {{$name}}: NOVA adds them when it runs the step.';
    }
    try {
      JSON.parse(text.replace(PLACEHOLDERS, '"x"'));
    } catch (e) {
      return `Invalid JSON: ${(e as Error).message}`;
    }
  }
  if (mode === 'application/xml' || mode === 'text/xml') {
    const doc = new DOMParser().parseFromString(text.trim().replace(PLACEHOLDERS, 'x'), 'application/xml');
    const error = doc.querySelector('parsererror');
    if (error) return `Invalid XML: ${error.textContent?.trim().split('\n')[0]}`;
  }
  return '';
}

// ---------------------------------------------------------------------------------------------
// Authorization header

export type Auth =
  | { type: 'none' }
  | { type: 'bearer'; token: string }
  | { type: 'basic'; username: string; password: string }
  | { type: 'custom'; value: string };

const isAuthorization = (row: HeaderRow) => row.key.trim().toLowerCase() === 'authorization';

export const encodeBasic = (username: string, password: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(`${username}:${password}`)));

export function readAuth(headers: HeaderRow[]): Auth {
  const value = headers.find(isAuthorization)?.value;
  if (value === undefined) return { type: 'none' };
  const bearer = value.match(/^Bearer(?:\s+|$)([\s\S]*)$/i);
  if (bearer) return { type: 'bearer', token: bearer[1] };
  const basic = value.match(/^Basic\s+([A-Za-z0-9+/=]+)\s*$/i);
  if (basic) {
    try {
      const text = new TextDecoder().decode(Uint8Array.from(atob(basic[1]), (c) => c.charCodeAt(0)));
      const colon = text.indexOf(':');
      if (colon >= 0) return { type: 'basic', username: text.slice(0, colon), password: text.slice(colon + 1) };
    } catch {
      // Not valid base64: show it as is.
    }
  }
  return { type: 'custom', value };
}

export function writeAuth(headers: HeaderRow[], auth: Auth): HeaderRow[] {
  if (auth.type === 'none') return headers.filter((row) => !isAuthorization(row));
  const value = auth.type === 'bearer' ? `Bearer ${auth.token}`
    : auth.type === 'basic' ? `Basic ${encodeBasic(auth.username, auth.password)}`
      : auth.value;
  const index = headers.findIndex(isAuthorization);
  if (index < 0) return [...headers, { key: 'Authorization', value }];
  return headers.map((row, i) => (i === index ? { ...row, value } : row));
}

// ---------------------------------------------------------------------------------------------
// Body structure stored next to the raw text. The test runner reads `structured` for multipart
// bodies; for the other types it only uses `raw`.

type ParamType = Parameter['paramType'];

const paramTypeOf = (parameters: Parameter[], name: string) =>
  parameters.find((p) => p.name === name)?.paramType;

function structureJson(text: string): unknown {
  const names: string[] = [];
  const marked = text.replace(PLACEHOLDERS, (match) => `"__PARAM_${names.push(match) - 1}__"`);
  try {
    return JSON.parse(marked, (_key, value) => {
      const index = typeof value === 'string' ? value.match(/^__PARAM_(\d+)__$/)?.[1] : undefined;
      return index === undefined ? value : names[Number(index)];
    });
  } catch {
    return { raw: text };
  }
}

function structureXml(text: string, parameters: Parameter[]): unknown {
  const parameter = (value: string) => {
    const name = value.match(WHOLE_PLACEHOLDER)?.[1];
    return name ? { type: 'parameter', name, paramType: paramTypeOf(parameters, name) ?? 'unknown' } : undefined;
  };
  const visit = (node: Node): unknown => {
    if (node.nodeType === Node.TEXT_NODE) {
      const value = node.textContent?.trim() ?? '';
      return parameter(value) ?? value;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return null;
    const element = node as Element;
    return {
      tag: element.nodeName,
      attributes: Object.fromEntries(Array.from(element.attributes, (a) => [a.name, parameter(a.value) ?? a.value])),
      children: Array.from(element.childNodes, visit).filter(Boolean),
    };
  };
  const doc = new DOMParser().parseFromString(text.trim(), 'application/xml');
  return { type: 'xml', content: text, parsed: visit(doc.documentElement) };
}

function structureForm(text: string, parameters: Parameter[]): unknown {
  const fields = parseFormLines(text).filter((row) => row.key && row.value).map((row) => {
    const isFile = row.value.startsWith('@');
    const value = isFile ? row.value.slice(1) : row.value;
    const name = value.match(WHOLE_PLACEHOLDER)?.[1];
    // `->` paths are resolved from the text; only a plain name can be looked up as a parameter.
    return [row.key, name && !name.includes('->')
      ? { value: name, isParameter: true, paramType: paramTypeOf(parameters, name), isFile }
      : { value, isParameter: false, isFile }];
  });
  return { type: 'form-data', fields: Object.fromEntries(fields) };
}

function structureText(text: string, parameters: Parameter[]): unknown {
  const segments = text.split(/(\{\{\$[^{}]+\}\})/).filter(Boolean).map((part) => {
    const name = part.match(WHOLE_PLACEHOLDER)?.[1];
    return name
      ? { type: 'parameter', value: name, paramType: paramTypeOf(parameters, name) ?? 'unknown' }
      : { type: 'text', value: part };
  });
  return { type: 'text', content: text, segments };
}

export function buildBody(raw: string, requestType: string, parameters: Parameter[]): RequestBody {
  const used = new Map<string, { key: string; paramName: string; paramType: ParamType }>();
  for (const [key, paramName] of raw.matchAll(PLACEHOLDERS)) {
    const paramType = paramTypeOf(parameters, paramName);
    if (paramType && !used.has(paramName)) used.set(paramName, { key, paramName, paramType });
  }
  let structured: unknown = null;
  if (raw) {
    if (requestType === 'application/json') structured = structureJson(raw);
    else if (requestType === 'application/xml' || requestType === 'text/xml') structured = structureXml(raw, parameters);
    else if (requestType === MULTIPART) structured = structureForm(raw, parameters);
    else if (requestType === 'text/plain') structured = structureText(raw, parameters);
  }
  return { raw, parameters: [...used.values()], structured: structured as RequestBody['structured'] };
}

// ---------------------------------------------------------------------------------------------

const SECRET_NAME = /authorization|cookie|token|secret|password|passwd|api[-_]?key/i;

/** Names of fields that look like a credential typed in as plain text. */
export function findPlainSecrets(draft: ApiDraft): string[] {
  const rows: KeyValueRow[] = [...draft.headers, ...parseQuery(draft.url)];
  if (draft.bodyMode === FORM_URLENCODED) rows.push(...parsePairs(draft.bodyText));
  if (draft.bodyMode === MULTIPART) rows.push(...parseFormLines(draft.bodyText));
  if (draft.bodyMode === 'application/json') {
    for (const [, key, value] of draft.bodyText.matchAll(/"([^"\\]+)"\s*:\s*"([^"]+)"/g)) rows.push({ key, value });
  }
  const isPlain = ({ key, value }: KeyValueRow) => SECRET_NAME.test(key)
    && value.replace(/^(Bearer|Basic)\s*/i, '').trim() !== '' && !hasPlaceholder(value);
  return [...new Set(rows.filter(isPlain).map((row) => row.key))];
}
