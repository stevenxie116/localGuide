import type { RefundRecordOverview, RefundRecordQuery } from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchRefundRecords(
  query: RefundRecordQuery = {},
): Promise<RefundRecordOverview> {
  const { data } = await http.get<ApiEnvelope<RefundRecordOverview>>(
    '/admin/finance/refund-records',
    {
      params: query,
    },
  );
  return data.data;
}
