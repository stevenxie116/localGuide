import type { RewardRecordItem, RewardRecordQuery } from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchRewardRecords(
  query: RewardRecordQuery = {},
): Promise<RewardRecordItem[]> {
  const { data } = await http.get<ApiEnvelope<RewardRecordItem[]>>('/admin/orders/reward-records', {
    params: query,
  });
  return data.data;
}
