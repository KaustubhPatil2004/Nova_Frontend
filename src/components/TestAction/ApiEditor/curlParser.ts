import {
  ApiDraft, FORM_URLENCODED, HTTP_METHODS, HeaderRow, KeyValueRow, MULTIPART, NO_BODY,
  emptyDraft, encodeBasic, encodeKeepingPlaceholders, serializeFormLines, splitUrl,
} from './apiRequest';

export interface CurlResult {
  draft: ApiDraft;
  /** Things in the command that NOVA could not carry over, or changed. */
  warnings: string[];
}

export const looksLikeCurl = (text: string) => /^\s*(?:\$\s+)?curl(?:\.exe)?\s/i.test(text);

const SHORT_OPTIONS: Record<string, string> = {
  X: 'request', H: 'header', d: 'data', F: 'form', u: 'user', A: 'user-agent', e: 'referer', b: 'cookie',
  G: 'get', I: 'head', T: 'upload-file', k: 'insecure', o: 'output', m: 'max-time', x: 'proxy', w: 'write-out',
  E: 'cert', c: 'cookie-jar', K: 'config', D: 'dump-header', r: 'range', C: 'continue-at', y: 'speed-time',
  Y: 'speed-limit', z: 'time-cond', P: 'ftp-port', Q: 'quote', t: 'telnet-option', U: 'proxy-user',
  s: 'silent', S: 'show-error', L: 'location', v: 'verbose', i: 'include', f: 'fail', g: 'globoff',
  N: 'no-buffer', O: 'remote-name', J: 'remote-header-name', '#': 'progress-bar', a: 'append', j: 'junk-session-cookies',
  n: 'netrc', q: 'disable', R: 'remote-time', Z: 'parallel', l: 'list-only', p: 'proxytunnel',
  '0': 'http1.0', '4': 'ipv4', '6': 'ipv6',
};

// Options followed by a value that do not affect what NOVA saves.
const IGNORED_WITH_VALUE = new Set([
  'output', 'max-time', 'connect-timeout', 'write-out', 'cookie-jar', 'config', 'dump-header', 'range',
  'continue-at', 'speed-time', 'speed-limit', 'time-cond', 'ftp-port', 'quote', 'telnet-option', 'retry',
  'retry-delay', 'retry-max-time', 'max-redirs', 'resolve', 'connect-to', 'ciphers', 'limit-rate', 'interface',
  'keepalive-time', 'tls-max', 'proto', 'proto-default', 'proto-redir', 'trace', 'trace-ascii', 'stderr',
  'output-dir', 'max-filesize', 'expect100-timeout', 'dns-servers', 'unix-socket', 'local-port',
]);

const UNSUPPORTED_WITH_VALUE = new Set([
  'proxy', 'proxy-user', 'cert', 'cert-type', 'key', 'key-type', 'pass', 'cacert', 'capath', 'upload-file', 'aws-sigv4',
]);

const IGNORED_FLAGS = new Set([
  'silent', 'show-error', 'location', 'location-trusted', 'verbose', 'include', 'fail', 'fail-with-body', 'globoff',
  'no-buffer', 'remote-name', 'remote-header-name', 'progress-bar', 'append', 'junk-session-cookies', 'netrc',
  'disable', 'remote-time', 'parallel', 'list-only', 'proxytunnel', 'compressed', 'http1.0', 'http1.1', 'http2',
  'http2-prior-knowledge', 'http3', 'ipv4', 'ipv6', 'tlsv1', 'tlsv1.0', 'tlsv1.1', 'tlsv1.2', 'tlsv1.3',
  'no-keepalive', 'path-as-is', 'create-dirs', 'no-progress-meter', 'tcp-nodelay', 'basic', 'ssl-no-revoke',
]);

// The HTTP client sets these itself. Sending a copied value either fails or corrupts the response.
const CLIENT_HEADERS = new Set([
  'content-length', 'connection', 'transfer-encoding', 'expect', 'keep-alive', 'upgrade', 'te', 'accept-encoding',
]);

const ANSI_ESCAPES: Record<string, string> = { n: '\n', t: '\t', r: '\r', a: '\x07', b: '\b', f: '\f', v: '\v', e: '\x1b', E: '\x1b' };

/** Turns "Copy as cURL (cmd)" text into the quoting the tokenizer below understands. */
function normalizeWindows(text: string): string {
  if (!/\^\r?\n/.test(text) && !/\^"/.test(text)) return text;
  return text.replace(/\^\r?\n/g, ' ').replace(/\^([\s\S])/g, '$1');
}

function tokenize(input: string): { tokens: string[]; variables: string[]; cutAt?: string } {
  const tokens: string[] = [];
  const variables: string[] = [];
  let current = '';
  let started = false;
  let i = 0;
  const push = () => {
    if (started) tokens.push(current);
    current = '';
    started = false;
  };
  // $NAME and ${NAME} are left as typed, since NOVA has no shell to expand them. {{$name}} is ours.
  const noteVariable = () => {
    const name = input.slice(i).match(/^\$\{?([A-Za-z_]\w*)/)?.[1];
    if (name && input.slice(i - 2, i) !== '{{') variables.push(name);
  };
  while (i < input.length) {
    const c = input[i];
    if (/\s/.test(c)) {
      push();
      i++;
    } else if (c === '\\') {
      const lineBreak = input.slice(i + 1).match(/^\r?\n/)?.[0];
      if (lineBreak) {
        i += 1 + lineBreak.length;
      } else {
        current += input[i + 1] ?? '';
        started = true;
        i += 2;
      }
    } else if (c === "'" || (c === '$' && input[i + 1] === "'")) {
      const ansi = c === '$';
      i += ansi ? 2 : 1;
      started = true;
      while (i < input.length && input[i] !== "'") {
        if (ansi && input[i] === '\\') {
          const code = input.slice(i + 1).match(/^(?:u([0-9a-fA-F]{1,4})|U([0-9a-fA-F]{1,8})|x([0-9a-fA-F]{1,2})|([0-7]{1,3}))/);
          if (code) {
            const [match, u, U, x, octal] = code;
            const point = octal ? parseInt(octal, 8) : parseInt(u ?? U ?? x, 16);
            // \uD83D\uDE00 style pairs need code units, not code points.
            current += point > 0xffff ? String.fromCodePoint(point) : String.fromCharCode(point);
            i += 1 + match.length;
          } else {
            current += ANSI_ESCAPES[input[i + 1]] ?? input[i + 1] ?? '';
            i += 2;
          }
        } else {
          current += input[i++];
        }
      }
      if (i >= input.length) throw new Error("The command has an unclosed ' quote.");
      i++;
    } else if (c === '"') {
      i++;
      started = true;
      while (i < input.length && input[i] !== '"') {
        if (input[i] === '\\' && /["\\$`]/.test(input[i + 1] ?? '')) {
          current += input[i + 1];
          i += 2;
        } else if (input[i] === '\\' && /^\\\r?\n/.test(input.slice(i, i + 3))) {
          i += input[i + 1] === '\r' ? 3 : 2;
        } else {
          if (input[i] === '$') noteVariable();
          current += input[i++];
        }
      }
      if (i >= input.length) throw new Error('The command has an unclosed " quote.');
      i++;
    } else if (!started && /^(?:\|\|?|&&|&(?=\s|$)|;|\d?>)/.test(input.slice(i))) {
      return { tokens, variables, cutAt: input.slice(i).split('\n')[0].trim() };
    } else {
      if (c === '$') noteVariable();
      current += c;
      started = true;
      i++;
    }
  }
  push();
  return { tokens, variables };
}

const isJson = (text: string) => {
  try {
    const value = JSON.parse(text.replace(/\{\{\$[^{}]+\}\}/g, '"x"'));
    return typeof value === 'object' && value !== null;
  } catch {
    return false;
  }
};

/** Maps a Content-Type to a NOVA body type. `exact` means the header adds nothing to it. */
function toRequestType(contentType: string): { type: string; exact: boolean } {
  const base = contentType.split(';')[0].trim().toLowerCase();
  const exact = base === contentType.trim().toLowerCase();
  if (['application/json', 'application/xml', 'text/xml', 'text/plain', MULTIPART, FORM_URLENCODED].includes(base)) {
    return { type: base, exact };
  }
  if (base.endsWith('+json')) return { type: 'application/json', exact: false };
  if (base.endsWith('+xml')) return { type: 'application/xml', exact: false };
  return { type: 'text/plain', exact: false };
}

/** Name used when the tester does not type one, e.g. "POST send-email". */
export function suggestName(draft: ApiDraft): string {
  const { base } = splitUrl(draft.url);
  const segments = base.replace(/^[a-z]+:\/\//i, '').split('/').filter(Boolean);
  return `${draft.method} ${segments[segments.length - 1] ?? 'request'}`;
}

export function parseCurl(command: string): CurlResult {
  if (!looksLikeCurl(command)) throw new Error('This is not a cURL command. It should start with "curl".');
  const { tokens, variables, cutAt } = tokenize(normalizeWindows(command.trim().replace(/^\$\s+/, '')));
  const warnings: string[] = [];
  const headers: HeaderRow[] = [];
  const data: string[] = [];
  const form: KeyValueRow[] = [];
  const urls: string[] = [];
  let method = '';
  let user: string | undefined;
  let json = false;
  let asQuery = false;
  let head = false;

  if (cutAt) warnings.push(`Ignored everything after the command: ${cutAt.slice(0, 60)}`);

  const header = (name: string) => headers.find((h) => h.key.toLowerCase() === name.toLowerCase());
  const setHeader = (key: string, value: string) => {
    const existing = header(key);
    if (existing) existing.value = value;
    else headers.push({ key, value });
  };
  const fromFile = (option: string, value: string) =>
    warnings.push(`--${option} reads from a file (${value}). NOVA can't read it, so paste the content yourself.`);

  const apply = (option: string, value: string) => {
    switch (option) {
      case 'request': method = value.toUpperCase(); break;
      case 'url': urls.push(value); break;
      case 'header': {
        if (value.startsWith('@')) { fromFile(option, value); break; }
        const colon = value.indexOf(':', 1);
        const key = (colon < 0 ? value.replace(/;$/, '') : value.slice(0, colon)).trim();
        const text = colon < 0 ? '' : value.slice(colon + 1).trim();
        if (key.startsWith(':') || CLIENT_HEADERS.has(key.toLowerCase())) {
          warnings.push(`Skipped header "${key}": it is set automatically when the API runs.`);
        } else if (!text) {
          warnings.push(`Skipped header "${key}": it has no value.`);
        } else {
          headers.push({ key, value: text });
        }
        break;
      }
      case 'data': case 'data-ascii': case 'data-binary':
        if (value.startsWith('@')) fromFile(option, value);
        else data.push(value);
        break;
      case 'data-raw': data.push(value); break;
      case 'json':
        json = true;
        if (value.startsWith('@')) fromFile(option, value);
        else data.push(value);
        break;
      case 'data-urlencode': {
        const at = value.search(/[=@]/);
        if (at >= 0 && value[at] === '@') fromFile(option, value);
        else if (at < 0) data.push(encodeKeepingPlaceholders(value));
        else data.push(`${at ? value.slice(0, at + 1) : ''}${encodeKeepingPlaceholders(value.slice(at + 1))}`);
        break;
      }
      case 'form': case 'form-string': {
        const eq = value.indexOf('=');
        if (eq < 1) { warnings.push(`Skipped form field "${value}": it has no name=value.`); break; }
        const key = value.slice(0, eq);
        let text = value.slice(eq + 1);
        if (option === 'form') {
          if (text.startsWith('<')) { fromFile(option, text); break; }
          text = text.replace(/;(?:type|filename|encoder)=[^;]*/g, '').replace(/^"([\s\S]*)"$/, '$1');
          if (text.startsWith('@')) warnings.push(`Form field "${key}" is a file. NOVA doesn't upload files yet: it sends the path as text.`);
        }
        if (form.some((row) => row.key === key)) warnings.push(`Form field "${key}" appears more than once. NOVA sends only the last one.`);
        if (!text) warnings.push(`Form field "${key}" is empty, so NOVA won't send it.`);
        if (text.includes('\n')) warnings.push(`Form field "${key}" has line breaks, which were replaced with spaces.`);
        form.push({ key, value: text });
        break;
      }
      case 'user': user = value; break;
      case 'oauth2-bearer': setHeader('Authorization', `Bearer ${value}`); break;
      case 'user-agent': setHeader('User-Agent', value); break;
      case 'referer': setHeader('Referer', value); break;
      case 'cookie':
        if (value.includes('=')) setHeader('Cookie', value);
        else fromFile(option, value);
        break;
      default:
        if (UNSUPPORTED_WITH_VALUE.has(option)) warnings.push(`NOVA doesn't support --${option}, so it was left out.`);
    }
  };

  const VALUE_OPTIONS = new Set([
    'request', 'url', 'header', 'data', 'data-ascii', 'data-binary', 'data-raw', 'json', 'data-urlencode', 'form',
    'form-string', 'user', 'oauth2-bearer', 'user-agent', 'referer', 'cookie', ...IGNORED_WITH_VALUE, ...UNSUPPORTED_WITH_VALUE,
  ]);
  const flag = (option: string) => {
    if (option === 'get') asQuery = true;
    else if (option === 'head') head = true;
    else if (option === 'insecure') warnings.push("NOVA doesn't support -k: the server's certificate must be valid.");
    else if (!IGNORED_FLAGS.has(option)) warnings.push(`Ignored unknown option "--${option}".`);
  };

  let onlyUrls = false;
  for (let t = 1; t < tokens.length; t++) {
    const token = tokens[t];
    const next = (option: string) => {
      if (t + 1 >= tokens.length) throw new Error(`--${option} is missing its value.`);
      return tokens[++t];
    };
    if (onlyUrls || token === '-' || !token.startsWith('-')) {
      urls.push(token);
    } else if (token === '--') {
      onlyUrls = true;
    } else if (token.startsWith('--')) {
      const option = token.slice(2);
      if (VALUE_OPTIONS.has(option)) apply(option, next(option));
      else flag(option);
    } else {
      // Short options can be bundled (-sSL) and can carry their value (-XPOST).
      for (let j = 1; j < token.length; j++) {
        const option = SHORT_OPTIONS[token[j]] ?? token[j];
        if (VALUE_OPTIONS.has(option)) {
          apply(option, token.slice(j + 1) || next(option));
          break;
        }
        flag(option);
      }
    }
  }

  let url = urls[0]?.trim();
  if (!url) throw new Error('The command has no URL.');
  if (urls.length > 1) warnings.push(`The command has ${urls.length} URLs. Only the first was used.`);
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(url) && !url.startsWith('{{')) url = `http://${url}`;

  if (user !== undefined && !header('Authorization')) {
    const colon = user.indexOf(':');
    const [name, password] = colon < 0 ? [user, ''] : [user.slice(0, colon), user.slice(colon + 1)];
    headers.push({ key: 'Authorization', value: `Basic ${encodeBasic(name, password)}` });
  }
  if (json) {
    if (!header('Content-Type')) headers.push({ key: 'Content-Type', value: 'application/json' });
    if (!header('Accept')) headers.push({ key: 'Accept', value: 'application/json' });
  }

  let bodyText = data.join(json ? '' : '&');
  if (asQuery && bodyText) {
    const { base, query, hash } = splitUrl(url);
    url = `${base}?${[query, bodyText].filter(Boolean).join('&')}${hash}`;
    bodyText = '';
  }

  const contentType = header('Content-Type')?.value;
  let bodyMode = NO_BODY;
  let finalHeaders = headers;
  const dropContentType = () => { finalHeaders = headers.filter((h) => h.key.toLowerCase() !== 'content-type'); };
  if (form.length) {
    bodyMode = MULTIPART;
    bodyText = serializeFormLines(form);
    dropContentType();
  } else if (bodyText) {
    if (contentType) {
      const { type, exact } = toRequestType(contentType);
      bodyMode = type;
      if (type === MULTIPART) {
        bodyMode = 'text/plain';
        warnings.push('The multipart body is raw text, so it was added as Text. Use -F fields in the cURL for a real form.');
      } else if (exact) dropContentType();
    } else if (isJson(bodyText)) {
      bodyMode = 'application/json';
      warnings.push('The command has no Content-Type. The body is JSON, so NOVA will send it as application/json.');
    } else {
      bodyMode = FORM_URLENCODED;
    }
  }

  const hasBody = bodyMode !== NO_BODY;
  const finalMethod = method || (head ? 'HEAD' : asQuery ? 'GET' : hasBody ? 'POST' : 'GET');
  if (!HTTP_METHODS.includes(finalMethod)) warnings.push(`"${finalMethod}" is not a common HTTP method. Check it before running.`);
  if (hasBody && (finalMethod === 'GET' || finalMethod === 'HEAD')) {
    warnings.push(`NOVA doesn't send a body with ${finalMethod}, so the body will be ignored.`);
  }

  const draft: ApiDraft = { ...emptyDraft(), method: finalMethod, url, headers: finalHeaders, bodyMode, bodyText };
  if (variables.length) {
    warnings.push(`Shell variables were kept as plain text: ${[...new Set(variables)].map((v) => `$${v}`).join(', ')}. Replace them with {{$name}}.`);
  }
  const foreign = [url, bodyText, ...finalHeaders.map((h) => h.value)].join('\n').match(/\{\{\s*[\w.-]+\s*\}\}/g);
  if (foreign) warnings.push(`${[...new Set(foreign)].join(', ')} won't be replaced. NOVA parameters look like {{$name}}.`);
  return { draft, warnings };
}
