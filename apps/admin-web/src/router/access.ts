export type AdminRole = 'super_admin' | 'operator';

export type AuthState = {
  token: string | null;
  role: AdminRole | null;
};

export function resolveAdminPath(path: string, auth: AuthState): string {
  if (path === '/login') return '/login';
  if (!auth.token || !auth.role) return '/login';
  return path;
}
