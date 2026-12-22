import { describe, expect, it } from 'vitest';
import { TestApiResponse } from '@/types/testApi.types';
import { Parameter } from '@/types/testAction.types';
import {
  buildBody, copyName, emptyDraft, findPlainSecrets, parseQuery, readAuth, toDraft, toPayload, validateBody, validateUrl, withQuery, writeAuth,
} from '../apiRequest';

const parameters: Parameter[] = [{ name: 'token', type: 'string', paramType: 'input', description: '' }];
const api = (over: Partial<TestApiResponse> = {}): TestApiResponse => ({
  _id: '1', apiName: 'A', method: 'POST', url: 'https://a.test/q?q=SELECT%20Id+FROM%20Case&x=%27a%27',
  requestType: 'application/json',
  headers: [{ key: 'Authorization', value: { value: '{{$token}}', isParameter: true, paramType: 'input' } }],
  body: { raw: '{"a": {{$token}}}', parameters: [], structured: { custom: 'kept' } },
  createdBy: '', createdAt: '', modifiedBy: '', modifiedAt: '', context: 'c', ...over,
});
const save = (a: TestApiResponse, edit: (d: ReturnType<typeof toDraft>) => object = () => ({})) => {
  const draft = toDraft(a);
  return toPayload({ ...draft, ...edit(draft) }, draft, parameters);
};

describe('loading and saving', () => {
  it('returns an untouched API unchanged', () => {
    const a = api();
    const { apiName, method, url, requestType, headers, body } = a;
    expect(save(a)).toEqual({ apiName, method, url, requestType, headers, body });
  });

  it('keeps the exact name steps refer to, but trims a new one', () => {
    expect(save(api({ apiName: 'Lab test ' })).apiName).toBe('Lab test ');
    expect(save(api({ apiName: 'Lab test ' }), () => ({ apiName: ' New ' })).apiName).toBe('New');
  });

  it('repairs a header the old editor wrapped twice', () => {
    const draft = toDraft(api({ headers: [{ key: 'H', value: { value: '{{${{$token}}}}', isParameter: true } }] }));
    expect(draft.headers[0].value).toBe('{{$token}}');
  });

  it('copes with a header that has no value', () => {
    expect(save(api({ headers: [{ key: 'Cookie' } as never] })).headers).toEqual([]);
  });

  it('flags only a whole {{$name}} header as a parameter', () => {
    const values = ['{{$token}}', 'Bearer {{$token}}', '{{$Login->data->id}}'];
    expect(save(api(), () => ({ headers: values.map((value) => ({ key: 'H', value })) })).headers.map((h) => h.value.isParameter))
      .toEqual([true, false, false]);
  });

  it('saves No Body as empty text', () => {
    expect(save(api(), () => ({ bodyMode: 'none' })).body).toEqual({ raw: '', parameters: [], structured: null });
    expect(toPayload({ ...emptyDraft(), url: 'x' }, emptyDraft(), []).requestType).toBe('application/json');
  });

  it('builds multipart fields the test runner reads', () => {
    expect(buildBody('a={{$token}}\nb=x-{{$token}}\nc=@/tmp/f=1', 'multipart/form-data', parameters).structured).toEqual({
      type: 'form-data',
      fields: {
        a: { value: 'token', isParameter: true, paramType: 'input', isFile: false },
        b: { value: 'x-{{$token}}', isParameter: false, isFile: false },
        c: { value: '/tmp/f=1', isParameter: false, isFile: true },
      },
    });
  });
});

describe('query params', () => {
  it('re-encodes only the row that was edited', () => {
    const { url } = api();
    const rows = parseQuery(url);
    expect(rows.map((r) => r.value)).toEqual(['SELECT Id FROM Case', "'a'"]);
    expect(withQuery(url, rows)).toBe(url);
    expect(withQuery(url, [rows[0], { key: 'x', value: 'b c&{{$token}}' }])).toBe('https://a.test/q?q=SELECT%20Id+FROM%20Case&x=b%20c%26{{$token}}');
  });

  it('adds and removes a query, keeping the hash', () => {
    expect(withQuery('https://a.test#top', [{ key: 'a', value: '1' }])).toBe('https://a.test?a=1#top');
    expect(withQuery('https://a.test?a=1#top', [])).toBe('https://a.test#top');
  });
});

describe('auth, validation and secrets', () => {
  it('reads and writes the Authorization header', () => {
    const basic = writeAuth([{ key: 'X', value: '1' }], { type: 'basic', username: 'é', password: 'a:b' });
    expect(readAuth(basic)).toEqual({ type: 'basic', username: 'é', password: 'a:b' });
    expect(readAuth(writeAuth(basic, { type: 'bearer', token: '' }))).toEqual({ type: 'bearer', token: '' });
    expect(writeAuth(basic, { type: 'none' })).toEqual([{ key: 'X', value: '1' }]);
    expect(readAuth([{ key: 'authorization', value: '{{$token}}' }])).toEqual({ type: 'custom', value: '{{$token}}' });
  });

  it('validates URLs and bodies', () => {
    expect(validateUrl('https://a.test/{{$id}}')).toBe('');
    expect(validateUrl('{{$base}}/x')).toBe('');
    expect(validateUrl('a.test')).not.toBe('');
    expect(validateBody('{"a": {{$token}}}', 'application/json')).toBe('');
    expect(validateBody('{"a": "{{$token}}"}', 'application/json')).toContain('Remove the quotes');
    expect(validateBody('{"a": }', 'application/json')).toContain('Invalid JSON');
    expect(validateBody('<a>{{$token}}</a>', 'text/xml')).toBe('');
    expect(validateBody('<a>', 'text/xml')).toContain('Invalid XML');
  });

  it('finds credentials typed as plain text', () => {
    const draft = {
      ...emptyDraft(), url: 'https://a.test?access_token=1&q=2', bodyMode: 'application/json', bodyText: '{"password": "x", "secret": {{$s}}}',
      headers: [{ key: 'Authorization', value: 'Bearer {{$token}}' }, { key: 'x-api-key', value: 'k' }],
    };
    expect(findPlainSecrets(draft)).toEqual(['x-api-key', 'access_token', 'password']);
  });
});

describe('duplicate', () => {
  it('adds Copy until the name is free', () => {
    expect(copyName('Login', ['Login'])).toBe('LoginCopy');
    expect(copyName('Login', ['Login', 'LoginCopy'])).toBe('LoginCopyCopy');
    expect(copyName('LoginCopy', ['Login', 'LoginCopy'])).toBe('LoginCopyCopy');
    expect(copyName('Login ', ['Login ', 'LoginCopy '])).toBe('LoginCopyCopy');
  });

  it('keeps everything but the id and name', () => {
    const source = api();
    const copy = { ...toDraft(source), _id: undefined, apiName: 'ACopy' };
    const { method, url, requestType, headers, body } = source;
    expect(toPayload(copy, copy, parameters)).toEqual({ apiName: 'ACopy', method, url, requestType, headers, body });
  });
});
