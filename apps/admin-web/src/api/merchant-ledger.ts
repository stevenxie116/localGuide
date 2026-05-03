import type { DeleteResult, MerchantLedgerOverview, MerchantLedgerQuery } from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchMerchantLedger(
  query: MerchantLedgerQuery = {},
): Promise<MerchantLedgerOverview> {
  const { data } = await http.get<ApiEnvelope<MerchantLedgerOverview>>(
    '/admin/finance/merchant-ledger',
    {
      params: query,
    },
  );
  return data.data;
}

export async function deleteMerchantLedgerRecord(ledgerRecordId: string): Promise<DeleteResult> {
  const { data } = await http.delete<ApiEnvelope<DeleteResult>>(
    `/admin/finance/merchant-ledger/${ledgerRecordId}`,
  );
  return data.data;
}
