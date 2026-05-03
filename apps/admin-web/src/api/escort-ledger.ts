import type { EscortLedgerOverview, EscortLedgerQuery } from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchEscortLedger(
  query: EscortLedgerQuery = {},
): Promise<EscortLedgerOverview> {
  const { data } = await http.get<ApiEnvelope<EscortLedgerOverview>>(
    '/admin/finance/escort-ledger',
    {
      params: query,
    },
  );
  return data.data;
}
