import type { AnalyticsOverview } from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchAnalyticsOverview(): Promise<AnalyticsOverview> {
  const { data } = await http.get<ApiEnvelope<AnalyticsOverview>>('/admin/analytics/overview');
  return data.data;
}
