/**
 * Enterprise-grade native fetch layer — zero axios.
 * JWT injection, structured Go errors, 401 refresh, request tracing.
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

let tokenGetter = () => null;
let refreshHandler = null;
let onUnauthorized = null;

const inflightRefresh = { promise: null };

export function configureSecureFetch({ getToken, refreshToken, handleUnauthorized } = {}) {
  if (getToken) tokenGetter = getToken;
  if (refreshToken) refreshHandler = refreshToken;
  if (handleUnauthorized) onUnauthorized = handleUnauthorized;
}

export class ApiError extends Error {
  constructor(message, { status, code, details, requestId } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status ?? 0;
    this.code = code ?? 'UNKNOWN';
    this.details = details ?? null;
    this.requestId = requestId ?? null;
  }
}

function createRequestId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

async function parseResponseBody(response) {
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }
  const text = await response.text();
  return text || null;
}

function extractErrorMessage(body, status) {
  if (!body) return `Request failed (${status})`;
  if (typeof body === 'string') return body;
  if (body.message) return body.message;
  if (body.error) return typeof body.error === 'string' ? body.error : body.error.message;
  if (body.detail) return typeof body.detail === 'string' ? body.detail : JSON.stringify(body.detail);
  return `Request failed (${status})`;
}

async function attemptTokenRefresh() {
  if (!refreshHandler) return false;
  if (!inflightRefresh.promise) {
    inflightRefresh.promise = refreshHandler()
      .then((ok) => Boolean(ok))
      .catch(() => false)
      .finally(() => {
        inflightRefresh.promise = null;
      });
  }
  return inflightRefresh.promise;
}

async function executeFetch(path, options, requestId, isRetry = false) {
  const {
    method = 'GET',
    body,
    headers: customHeaders = {},
    auth = true,
    signal,
    formData,
  } = options;

  if (!navigator.onLine) {
    throw new ApiError('You appear to be offline. Check your connection and try again.', {
      status: 0,
      code: 'OFFLINE',
      requestId,
    });
  }

  // Request ID is kept client-side only — sending it as a header triggers CORS
  // preflight unless the backend explicitly allows X-Request-Id.
  const headers = {
    Accept: 'application/json',
    ...customHeaders,
  };

  if (body !== undefined && body !== null && !formData) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = tokenGetter();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const url = path.startsWith('http') ? path : `${BASE_URL}${path}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: formData ?? (body !== undefined && body !== null ? JSON.stringify(body) : undefined),
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('Network error. Please check your connection and retry.', {
      status: 0,
      code: 'NETWORK_ERROR',
      details: err.message,
      requestId,
    });
  }

  if (response.status === 401 && auth && !isRetry) {
    const refreshed = await attemptTokenRefresh();
    if (refreshed) return executeFetch(path, options, requestId, true);
    onUnauthorized?.();
    throw new ApiError('Session expired. Please sign in again.', {
      status: 401,
      code: 'UNAUTHORIZED',
      requestId,
    });
  }

  const data = await parseResponseBody(response);

  if (!response.ok) {
    throw new ApiError(extractErrorMessage(data, response.status), {
      status: response.status,
      code: data?.code ?? `HTTP_${response.status}`,
      details: data,
      requestId,
    });
  }

  return data;
}

export async function secureFetch(path, options = {}) {
  const requestId = createRequestId();
  return executeFetch(path, options, requestId);
}

export const secureApi = {
  get: (path, opts) => secureFetch(path, { ...opts, method: 'GET' }),
  post: (path, body, opts) => secureFetch(path, { ...opts, method: 'POST', body }),
  patch: (path, body, opts) => secureFetch(path, { ...opts, method: 'PATCH', body }),
  put: (path, body, opts) => secureFetch(path, { ...opts, method: 'PUT', body }),
  delete: (path, opts) => secureFetch(path, { ...opts, method: 'DELETE' }),
  upload: (path, formData, opts) =>
    secureFetch(path, { ...opts, method: 'POST', formData }),
};

export default secureApi;
