import type { PlatformLedgerOverview, PlatformLedgerQuery } from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchPlatformLedger(
  query: PlatformLedgerQuery = {},
): Promise<PlatformLedgerOverview> {
  const { data } = await http.get<ApiEnvelope<PlatformLedgerOverview>>(
    '/admin/finance/platform-ledger',
    {
      params: query,
    },
  );
  return data.data;
}
