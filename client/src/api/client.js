const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, token } = options;

  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    return {
      ok: false,
      status: 0,
      message: 'Could not reach the server. Please check your internet connection or try again.',
      fieldErrors: {},
      data: null,
    };
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      message: payload?.message || 'Request failed. Please try again.',
      fieldErrors: payload?.fieldErrors || {},
      data: payload,
    };
  }

  return {
    ok: true,
    status: response.status,
    message: payload?.message || '',
    fieldErrors: {},
    data: payload,
  };
}
