import type { SupportOverview } from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchSupportOverview(): Promise<SupportOverview> {
  const { data } = await http.get<ApiEnvelope<SupportOverview>>('/admin/support/overview');
  return data.data;
}
