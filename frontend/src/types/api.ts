export interface EnrollRequest {
  username: string;
  pin: string;
  images_b64: string[];
}

export interface EnrollResponse {
  message: string;
  user_id?: string;
}

export interface AuthRequest {
  username: string;
  pin: string;
  image_b64: string;
}

export interface AuthResponse {
  message: string;
  similarity?: number;
  authenticated: boolean;
}

export type AuditResult =
  | 'SUCCESS'
  | 'FAIL_FACE'
  | 'FAIL_PIN'
  | 'FAIL_LOCKOUT'
  | 'FAIL_LIVENESS';

export interface AuditLog {
  result: AuditResult;
  similarity: number | null;
  attempted_at: string;
  ip_address: string | null;
}

export interface StatusResponse {
  username: string;
  enrolled_at: string;
  last_auth_at: string | null;
  fail_count: number;
  locked_out: boolean;
  lockout_until: string | null;
  recent_logs: AuditLog[];
}

export interface ApiError {
  error?: string;
  detail?: string;
  message?: string;
}
