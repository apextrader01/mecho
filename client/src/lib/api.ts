const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api';

export function hasAuthToken(): boolean {
  if (typeof window === 'undefined') return false;
  const token = localStorage.getItem('shortedge_token');
  return Boolean(token && token !== 'null' && token !== 'undefined');
}

export function promptLogin(message = 'Please sign in with your mobile number to continue.') {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('shortedge:require-auth', { detail: { message } }));
  }
}

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('shortedge_token') : null;

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> || {})
  };

  if (token && token !== 'null' && token !== 'undefined') {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errMsg = data.error || 'Something went wrong';
    if (res.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('shortedge_token');
      promptLogin('Your session expired or you are not signed in. Please sign in to continue.');
    }
    throw new Error(errMsg);
  }

  return data;
}
