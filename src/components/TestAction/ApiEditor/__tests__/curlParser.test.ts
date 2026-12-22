import { describe, expect, it } from 'vitest';
import { looksLikeCurl, parseCurl, suggestName } from '../curlParser';

const parse = (command: string) => {
  const { draft, warnings } = parseCurl(command);
  const headers = Object.fromEntries(draft.headers.map((h) => [h.key, h.value]));
  return { method: draft.method, url: draft.url, mode: draft.bodyMode, body: draft.bodyText, headers, warnings };
};

describe('parseCurl', () => {
  it('reads a multi-line JSON request', () => {
    expect(parse(`curl --location --request PATCH 'https://api.test/v1/case?x=1' \\
      --header 'Content-Type: application/json' \\
      --header 'Authorization: Bearer {{$token}}' \\
      --data-raw '{"note": "it'\\''s ok", "id": {{$id}}}'`)).toEqual({
      method: 'PATCH', url: 'https://api.test/v1/case?x=1', mode: 'application/json',
      body: `{"note": "it's ok", "id": {{$id}}}`, headers: { Authorization: 'Bearer {{$token}}' }, warnings: [],
    });
  });

  it('defaults to GET without data and POST with it', () => {
    expect(parse('curl https://a.test').method).toBe('GET');
    expect(parse('curl https://a.test -d a=1 -d b=2')).toMatchObject({
      method: 'POST', mode: 'application/x-www-form-urlencoded', body: 'a=1&b=2', warnings: [],
    });
  });

  it('reads bundled and attached short options', () => {
    expect(parse(`curl -sSLXPUT -H'X-A: 1' "https://a.test/x"`)).toMatchObject({
      method: 'PUT', url: 'https://a.test/x', headers: { 'X-A': '1' }, warnings: [],
    });
  });

  it('does not mistake an option value for the URL', () => {
    expect(parse('curl -o out.json --max-time 5 -w "%{http_code}" https://a.test')).toMatchObject({ url: 'https://a.test', warnings: [] });
  });

  it('moves -G data into the query string', () => {
    expect(parse(`curl -G 'https://a.test/q?z=0' --data-urlencode "q=SELECT Id FROM Case" -d n=1`)).toMatchObject({
      method: 'GET', url: 'https://a.test/q?z=0&q=SELECT%20Id%20FROM%20Case&n=1', mode: 'none', body: '',
    });
  });

  it('turns -u into a Basic Authorization header', () => {
    expect(parse('curl -u admin:pa:ss https://a.test').headers.Authorization).toBe(`Basic ${btoa('admin:pa:ss')}`);
  });

  it('reads multipart fields and warns about files', () => {
    const r = parse(`curl https://a.test -H 'Content-Type: multipart/form-data' -F 'name={{$n}}' -F 'doc=@/tmp/a.pdf;type=application/pdf'`);
    expect(r).toMatchObject({ method: 'POST', mode: 'multipart/form-data', body: 'name={{$n}}\ndoc=@/tmp/a.pdf', headers: {} });
    expect(r.warnings.join()).toContain('"doc" is a file');
  });

  it('keeps a Content-Type that carries more than the body type', () => {
    expect(parse(`curl https://a.test -H 'content-type: application/json; charset=UTF-8' -d '{}'`)).toMatchObject({
      mode: 'application/json', headers: { 'content-type': 'application/json; charset=UTF-8' },
    });
    expect(parse(`curl https://a.test -H 'Content-Type: application/vnd.api+json' -d '{}'`)).toMatchObject({
      mode: 'application/json', headers: { 'Content-Type': 'application/vnd.api+json' },
    });
  });

  it('reads SOAP XML', () => {
    expect(parse(`curl https://a.test -H 'SOAPAction: login' -H 'Content-Type: text/xml' -d '<a><b>1</b></a>'`)).toMatchObject({
      mode: 'text/xml', body: '<a><b>1</b></a>', headers: { SOAPAction: 'login' },
    });
  });

  it('treats a JSON body without Content-Type as JSON, and says so', () => {
    const r = parse(`curl https://a.test -d '{"a":1}'`);
    expect(r.mode).toBe('application/json');
    expect(r.warnings).toHaveLength(1);
  });

  it("reads Chrome's bash format with $'..' quoting", () => {
    expect(parse(`curl 'https://a.test' -H 'accept-encoding: gzip, br, zstd' -b 'a=1; b=2' -H 'content-type: application/json' --data-raw $'{"t":"it\\'s\\u0021\\n"}'`)).toMatchObject({
      body: '{"t":"it\'s!\n"}', headers: { Cookie: 'a=1; b=2' }, mode: 'application/json',
    });
  });

  it("reads Chrome's Windows cmd format", () => {
    expect(parse('curl ^"https://a.test/x?a=1^&b=2^" ^\r\n  -H ^"content-type: application/json^" ^\r\n  --data-raw ^"^{^\\^"a^\\^":1^}^"')).toMatchObject({
      url: 'https://a.test/x?a=1&b=2', body: '{"a":1}', mode: 'application/json',
    });
  });

  it('reports what it left out', () => {
    const w = parse(`curl -k --cert c.pem --weird 'https://{{host}}/x' -H "Authorization: Bearer $TOKEN" -H 'Content-Length: 5' -d @body.json | jq .`).warnings.join('\n');
    for (const text of ['-k', '--cert', '--weird', '{{host}}', '$TOKEN', 'Content-Length', '@body.json', '| jq']) expect(w).toContain(text);
  });

  it('does not report NOVA placeholders as shell variables', () => {
    expect(parse(`curl "https://a.test/{{$id}}" -H "Authorization: Bearer {{$Login->data->token}}"`)).toMatchObject({
      url: 'https://a.test/{{$id}}', headers: { Authorization: 'Bearer {{$Login->data->token}}' }, warnings: [],
    });
  });

  it('adds the scheme curl assumes', () => {
    expect(parse('curl localhost:3000/health').url).toBe('http://localhost:3000/health');
    expect(parse('curl {{$base}}/health').url).toBe('{{$base}}/health');
  });

  it.each([
    ['wget https://a.test', 'not a cURL'],
    ['curl -X POST', 'no URL'],
    [`curl 'https://a.test`, 'unclosed'],
    ['curl https://a.test -H', 'missing its value'],
  ])('rejects %s', (command, message) => {
    expect(() => parseCurl(command)).toThrow(message);
  });

  it('recognises cURL text and suggests a name', () => {
    expect(looksLikeCurl('  $ curl https://a.test')).toBe(true);
    expect(looksLikeCurl('https://a.test/curl x')).toBe(false);
    expect(suggestName(parseCurl('curl https://a.test/v1/send-email?x=1 -d a=1').draft)).toBe('POST send-email');
  });
});
