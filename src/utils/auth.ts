import type { ClassRoster } from './roster';

export const AUTH_TOKEN_KEY = 'teacher_nav_token_v1';
export const AUTH_USER_KEY = 'teacher_nav_user_v1';

export interface AuthUser {
  id: number;
  username: string;
}

export function getToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAuth(token: string, user: AuthUser): void {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new CustomEvent('teacher-auth-changed', { detail: { user } }));
}

export function clearAuth(): void {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
  window.dispatchEvent(new CustomEvent('teacher-auth-changed', { detail: { user: null } }));
}

export async function pullClassesFromCloud(): Promise<ClassRoster[] | null> {
  const token = getToken();
  if (!token) return null;
  try {
    const res = await fetch('/api/classes', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      clearAuth();
      return null;
    }
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data.classes) ? data.classes : null;
  } catch {
    return null;
  }
}

export async function pushClassesToCloud(classes: ClassRoster[]): Promise<boolean> {
  const token = getToken();
  if (!token) return false;
  try {
    const res = await fetch('/api/classes', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ classes }),
    });
    if (res.status === 401) {
      clearAuth();
      return false;
    }
    return res.ok;
  } catch {
    return false;
  }
}
