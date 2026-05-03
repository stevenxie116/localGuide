import axios from 'axios';

import { useAuthStore } from '@/stores/auth';

type BackendErrorResponse = {
  message?: unknown;
};

type ErrorWithResponse = {
  response?: {
    data?: BackendErrorResponse;
  };
};

export const http = axios.create({
  baseURL: '/',
  timeout: 10000,
});

export function getBackendErrorMessage(error: unknown, fallback = '操作失败'): string {
  if (typeof error !== 'object' || error === null || !('response' in error)) {
    return fallback;
  }

  const message = (error as ErrorWithResponse).response?.data?.message;
  if (Array.isArray(message)) {
    const text = message
      .map((item) => String(item).trim())
      .filter(Boolean)
      .join('；');
    return text || fallback;
  }
  if (typeof message === 'string' && message.trim()) {
    return message.trim();
  }
  return fallback;
}

http.interceptors.request.use((config) => {
  const auth = useAuthStore();
  if (auth.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }
  return config;
});
