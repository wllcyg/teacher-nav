import type { ClassRoster, StudentRecord } from './roster';

export const API_BASE = (import.meta.env.PUBLIC_API_BASE || '').replace(/\/$/, '');
export const AUTH_TOKEN_KEY = 'teacher_nav_token_v1';
export const AUTH_USER_KEY = 'teacher_nav_user_v1';

export interface AuthUser {
  id: number;
  username: string;
}

interface CloudClassDTO {
  id: number;
  name: string;
  students: {
    id: number;
    name: string;
    studentNo?: string;
    note?: string;
  }[];
}

function mapCloudClasses(items: CloudClassDTO[]): ClassRoster[] {
  return items.map((c) => {
    const details: StudentRecord[] = (c.students || []).map((s) => ({
      id: s.id,
      name: s.name,
      studentNo: s.studentNo || '',
      note: s.note || '',
    }));
    const names = details.map((d) => d.name);
    return {
      id: `db-${c.id}`,
      dbId: c.id,
      name: c.name,
      students: names,
      studentDetails: details,
      remaining: [...names],
    };
  });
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
  localStorage.removeItem('teacher_nav_classes_v1');
  localStorage.removeItem('teacher_nav_active_class_v1');
  localStorage.removeItem('teacher_nav_roster_v1');
  localStorage.removeItem('teacher_nav_groups_cache_v1');
  window.dispatchEvent(new CustomEvent('teacher-auth-changed', { detail: { user: null } }));
  window.dispatchEvent(new CustomEvent('teacher-classes-synced'));
}

export async function pullClassesFromCloud(): Promise<ClassRoster[] | null> {
  const token = getToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE}/api/classes`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      clearAuth();
      return null;
    }
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data.classes) ? mapCloudClasses(data.classes) : null;
  } catch {
    return null;
  }
}

export async function pushClassesToCloud(classes: ClassRoster[]): Promise<ClassRoster[] | null> {
  const token = getToken();
  if (!token) return null;
  try {
    const payload = classes.map((c) => ({
      name: c.name,
      students: c.students,
    }));
    const res = await fetch(`${API_BASE}/api/classes`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ classes: payload }),
    });
    if (res.status === 401) {
      clearAuth();
      return null;
    }
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data.classes) ? mapCloudClasses(data.classes) : null;
  } catch {
    return null;
  }
}

export async function pullFavoritesFromCloud(): Promise<{ hasCloudData: boolean; siteIds: string[] } | null> {
  const token = getToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE}/api/favorites`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      clearAuth();
      return null;
    }
    if (!res.ok) return null;
    const data = await res.json();
    return {
      hasCloudData: Boolean(data.hasCloudData),
      siteIds: Array.isArray(data.siteIds) ? data.siteIds : [],
    };
  } catch {
    return null;
  }
}

export async function pushFavoritesToCloud(siteIds: string[]): Promise<string[] | null> {
  const token = getToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE}/api/favorites`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ siteIds }),
    });
    if (res.status === 401) {
      clearAuth();
      return null;
    }
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data.siteIds) ? data.siteIds : null;
  } catch {
    return null;
  }
}
