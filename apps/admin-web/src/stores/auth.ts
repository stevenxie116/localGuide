import { defineStore } from 'pinia';

import type { AdminRole } from '@/router/access';

const STORAGE_KEY = 'helpplay-admin-auth';

type StoredAuthState = {
  token: string | null;
  role: AdminRole | null;
};

function loadStoredState(): StoredAuthState {
  if (typeof window === 'undefined') {
    return { token: null, role: null };
  }
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return { token: null, role: null };
  try {
    const parsed = JSON.parse(raw) as StoredAuthState;
    return {
      token: parsed.token ?? null,
      role: parsed.role ?? null,
    };
  } catch {
    return { token: null, role: null };
  }
}

export const useAuthStore = defineStore('auth', {
  state: (): StoredAuthState => loadStoredState(),
  getters: {
    isAuthenticated: (state) => Boolean(state.token && state.role),
  },
  actions: {
    setAuth(token: string, role: AdminRole) {
      this.token = token;
      this.role = role;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, role }));
      }
    },
    clearAuth() {
      this.token = null;
      this.role = null;
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    },
  },
});
