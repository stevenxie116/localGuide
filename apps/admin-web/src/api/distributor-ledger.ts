import type {
  DeleteResult,
  DistributorLedgerOverview,
  DistributorLedgerQuery,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchDistributorLedger(
  query: DistributorLedgerQuery = {},
): Promise<DistributorLedgerOverview> {
  const { data } = await http.get<ApiEnvelope<DistributorLedgerOverview>>(
    '/admin/finance/distributor-ledger',
    {
      params: query,
    },
  );
  return data.data;
}

export async function deleteDistributorLedgerRecord(ledgerRecordId: string): Promise<DeleteResult> {
  const { data } = await http.delete<ApiEnvelope<DeleteResult>>(
    `/admin/finance/distributor-ledger/${ledgerRecordId}`,
  );
  return data.data;
}
