/**
 * The HTTP client of the app: a small wrapper around the native fetch for the API requests of the browser and of server-side rendering
 */

export interface HttpResponse<T = unknown> {
  data: T;
  status: number;
  /** Header names are lowercase */
  headers: Record<string, string>;
}

export interface HttpConfig {
  /** Appended to the URL as a query string, `undefined` and `null` values are left out and arrays become `key[]` */
  params?: object;
  headers?: Record<string, unknown>;
  /** Sent as the body of a request that has no body argument of its own (`delete`) */
  data?: unknown;
  /** How the answer is read, JSON (falling back to the text) by default */
  responseType?: 'blob' | 'text';
}

/** A request that got a non-2xx answer, or none at all (`response` is missing then) */
export class HttpError<T = unknown> extends Error {
  readonly isHttpError = true;

  constructor(
    message: string,
    public response?: HttpResponse<T>
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export const isHttpError = (error: unknown): error is HttpError => typeof error === 'object' && error !== null && 'isHttpError' in error;

const CSRF_COOKIE = /(?:^|;\s*)XSRF-TOKEN=([^;]*)/;

const buildUrl = (baseURL: string | undefined, url: string, params: object | undefined): string => {
  const isAbsolute = /^([a-z][a-z\d+\-.]*:)?\/\//i.test(url);
  const full = baseURL && !isAbsolute ? `${baseURL.replace(/\/+$/, '')}/${url.replace(/^\/+/, '')}` : url;

  const query = new URLSearchParams();
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) value.forEach((item) => query.append(`${key}[]`, String(item)));
    else query.append(key, String(value));
  });
  const queryString = query.toString();

  return queryString ? `${full}${full.includes('?') ? '&' : '?'}${queryString}` : full;
};

const readBody = async (response: Response, responseType: HttpConfig['responseType']): Promise<unknown> => {
  if (responseType === 'blob' && response.ok) return response.blob();

  const text = await response.text();
  if (responseType === 'text') return text;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
};

const defaults: { baseURL?: string } = {};

async function request<T>(method: string, url: string, body: unknown, config: HttpConfig = {}): Promise<HttpResponse<T>> {
  const headers = new Headers({ accept: 'application/json, text/plain, */*' });
  Object.entries(config.headers ?? {}).forEach(([name, value]) => {
    if (value !== undefined) headers.set(name, String(value));
  });

  let payload: BodyInit | undefined;
  // The browser sets the content type of forms itself (with the boundary of multipart ones)
  if (body instanceof FormData || body instanceof URLSearchParams || typeof body === 'string') {
    payload = body;
  } else if (body !== undefined) {
    payload = JSON.stringify(body);
    headers.set('content-type', 'application/json');
  }

  // The API checks writes made with a session cookie against the token in this cookie (same origin only, the server has no cookie jar)
  const token = typeof document === 'undefined' ? null : document.cookie.match(CSRF_COOKIE)?.[1];
  const target = buildUrl(defaults.baseURL, url, config.params);
  if (token && new URL(target, window.location.href).origin === window.location.origin) {
    headers.set('x-xsrf-token', decodeURIComponent(token));
  }

  let response: Response;
  let data: unknown;
  try {
    response = await fetch(target, { method, headers, body: payload });
    data = await readBody(response, config.responseType);
  } catch (e) {
    throw new HttpError(e instanceof Error ? e.message : 'Network Error');
  }

  const result = { data: data as T, status: response.status, headers: Object.fromEntries(response.headers) };
  if (!response.ok) throw new HttpError(`Request failed with status code ${response.status}`, result);

  return result;
}

const http = {
  defaults,
  get: <T = unknown>(url: string, config?: HttpConfig) => request<T>('GET', url, undefined, config),
  delete: <T = unknown>(url: string, config?: HttpConfig) => request<T>('DELETE', url, config?.data, config),
  post: <T = unknown>(url: string, data?: unknown, config?: HttpConfig) => request<T>('POST', url, data, config),
  put: <T = unknown>(url: string, data?: unknown, config?: HttpConfig) => request<T>('PUT', url, data, config),
  patch: <T = unknown>(url: string, data?: unknown, config?: HttpConfig) => request<T>('PATCH', url, data, config),
};

export default http;
