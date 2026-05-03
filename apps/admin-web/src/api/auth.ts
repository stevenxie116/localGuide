import type { AdminLoginRequest, AdminLoginResponse, ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function loginAdmin(payload: AdminLoginRequest): Promise<AdminLoginResponse> {
  const { data } = await http.post<ApiEnvelope<AdminLoginResponse>>('/admin/auth/login', payload);
  return data.data;
}
