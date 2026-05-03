import type { ActivityOrderOverview } from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchActivityOrderOverview(): Promise<ActivityOrderOverview> {
  const { data } = await http.get<ApiEnvelope<ActivityOrderOverview>>(
    '/admin/activity-orders/overview',
  );
  return data.data;
}
