import type {
  AuthRequest,
  AuthResponse,
  EnrollRequest,
  EnrollResponse,
  StatusResponse,
} from '@/types/api';

const BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  'http://localhost:8000/api/biometric';

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await res.json() as T & { error?: string; detail?: string };

  if (!res.ok) {
    const msg =
      (data as { error?: string; detail?: string }).error ??
      (data as { error?: string; detail?: string }).detail ??
      `Request failed with status ${res.status}`;
    throw new Error(msg);
  }

  return data;
}

export async function enrollUser(payload: EnrollRequest): Promise<EnrollResponse> {
  return request<EnrollResponse>('/enroll/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function authenticateUser(payload: AuthRequest): Promise<AuthResponse> {
  return request<AuthResponse>('/authenticate/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getStatus(username: string): Promise<StatusResponse> {
  return request<StatusResponse>(`/status/${encodeURIComponent(username)}/`);
}
