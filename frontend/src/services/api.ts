const getBaseUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  const baseUrl = envUrl && typeof envUrl === 'string' && envUrl.trim() ? envUrl.trim() : 'http://127.0.0.1:4000/api';
  return baseUrl.replace(/\/+$/, '');
};

const API_BASE_URL = getBaseUrl();
const STORAGE_KEY = 'studentos_auth';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: { message?: string; code?: string };
}

let activeAbortController: AbortController | null = null;

export const cancelPendingRequests = () => {
  if (activeAbortController) {
    activeAbortController.abort();
    activeAbortController = null;
  }
};

function getAuthHeader(): Record<string, string> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed?.user?.id) {
        return { Authorization: `Bearer ${parsed.user.id}` };
      }
    }
  } catch {
    // ignore
  }
  return {};
}

async function request<T>(path: string, init: RequestInit = {}): Promise<ApiResponse<T>> {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${cleanPath}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...(init.headers as Record<string, string> || {}),
  };

  try {
    const response = await fetch(url, {
      ...init,
      headers,
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const errorMessage = payload?.error?.message || payload?.message || `Request failed with status ${response.status}`;
      throw new Error(errorMessage);
    }

    return payload as ApiResponse<T>;
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw error;
      }
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError') || error.name === 'TypeError') {
        throw new Error('Unable to connect to the server. Please check your internet connection or server status.');
      }
      throw error;
    }
    throw new Error('An unexpected network error occurred');
  }
}

export const apiClient = {
  get<T>(path: string) {
    return request<T>(path, { method: 'GET' });
  },
  post<T>(path: string, body: unknown) {
    return request<T>(path, { method: 'POST', body: JSON.stringify(body) });
  },
  put<T>(path: string, body: unknown) {
    return request<T>(path, { method: 'PUT', body: JSON.stringify(body) });
  },
  delete<T>(path: string) {
    return request<T>(path, { method: 'DELETE' });
  },
};
