const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

type ApiEnvelope<T> = {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    message?: unknown;
  };
};

const toErrorMessage = (value: unknown, status: number): string => {
  if (typeof value === 'string' && value.trim().length > 0) {
    return value;
  }

  if (value && typeof value === 'object' && 'message' in value) {
    const nested = (value as { message?: unknown }).message;
    if (typeof nested === 'string' && nested.trim().length > 0) {
      return nested;
    }
  }

  if (value !== undefined && value !== null) {
    const serialized = JSON.stringify(value);
    if (serialized && serialized !== '{}' && serialized !== '[]') {
      return serialized;
    }
  }

  return `Request failed (${status})`;
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = (await response.json().catch(() => ({}))) as ApiEnvelope<T>;

  if (!response.ok || payload.success === false) {
    const rawMessage = payload?.error?.message ?? payload?.message;
    const message = toErrorMessage(rawMessage, response.status);
    throw new Error(message);
  }

  return (payload.data as T) ?? (payload as unknown as T);
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body: body === undefined ? undefined : JSON.stringify(body) }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: body === undefined ? undefined : JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

export { API_BASE_URL };