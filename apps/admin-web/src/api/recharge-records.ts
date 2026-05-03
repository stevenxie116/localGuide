import type { RechargeRecordItem, RechargeRecordQuery } from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchRechargeRecords(
  query: RechargeRecordQuery = {},
): Promise<RechargeRecordItem[]> {
  const { data } = await http.get<ApiEnvelope<RechargeRecordItem[]>>(
    '/admin/finance/recharge-records',
    {
      params: query,
    },
  );
  return data.data;
}
