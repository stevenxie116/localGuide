import type { AgencyLedgerOverview, AgencyLedgerQuery, DeleteResult } from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchAgencyLedger(
  query: AgencyLedgerQuery = {},
): Promise<AgencyLedgerOverview> {
  const { data } = await http.get<ApiEnvelope<AgencyLedgerOverview>>(
    '/admin/finance/agency-ledger',
    {
      params: query,
    },
  );
  return data.data;
}

export async function deleteAgencyLedgerRecord(ledgerRecordId: string): Promise<DeleteResult> {
  const { data } = await http.delete<ApiEnvelope<DeleteResult>>(
    `/admin/finance/agency-ledger/${ledgerRecordId}`,
  );
  return data.data;
}
