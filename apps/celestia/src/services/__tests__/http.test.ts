import { afterEach, describe, expect, it, vi } from 'vitest';

import http, { isHttpError } from 'src/services/http';

const answer = (response: Response) => {
  const fetchMock = vi.fn(async (..._args: unknown[]) => response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};
const sent = (fetchMock: ReturnType<typeof answer>) => fetchMock.mock.calls[0] as unknown as [string, RequestInit & { headers: Headers }];

describe('http', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    delete http.defaults.baseURL;
  });

  it('joins the base URL, builds the query string and reads JSON', async () => {
    const fetchMock = answer(new Response('{"ok":true}'));
    http.defaults.baseURL = 'https://api.example.com/';
    const { data } = await http.get('/show', { params: { page: 2, q: undefined, ids: [1, 2] } });
    expect(data).toEqual({ ok: true });
    expect(sent(fetchMock)[0]).toBe('https://api.example.com/show?page=2&ids%5B%5D=1&ids%5B%5D=2');
  });

  it('sends objects as JSON and leaves forms to the browser', async () => {
    const json = answer(new Response(''));
    await http.delete('/x', { data: { a: 1 } });
    expect(sent(json)[1].body).toBe('{"a":1}');
    expect(sent(json)[1].headers.get('content-type')).toBe('application/json');

    const form = answer(new Response(''));
    const body = new FormData();
    await http.post('/x', body);
    expect(sent(form)[1].body).toBe(body);
    expect(sent(form)[1].headers.has('content-type')).toBe(false);
  });

  it('throws with the response for a failed request', async () => {
    answer(new Response('{"message":"no"}', { status: 429, headers: { 'Retry-After': '5' } }));
    const error = await http.post('/x').catch((e: unknown) => e);
    expect(isHttpError(error) && error.response).toMatchObject({ status: 429, data: { message: 'no' }, headers: { 'retry-after': '5' } });
  });

  it('throws without a response when there is no answer', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('fetch failed');
      })
    );
    const error = await http.get('/x').catch((e: unknown) => e);
    expect(isHttpError(error)).toBe(true);
    expect((error as { response?: unknown }).response).toBeUndefined();
  });
});
