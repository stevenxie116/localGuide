import type {
  DeleteResult,
  WithdrawalAccountItem,
  WithdrawalAccountQuery,
  WithdrawalAccountUpdatePayload,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchWithdrawalAccounts(
  query: WithdrawalAccountQuery = {},
): Promise<WithdrawalAccountItem[]> {
  const { data } = await http.get<ApiEnvelope<WithdrawalAccountItem[]>>(
    '/admin/finance/withdrawal-accounts',
    {
      params: query,
    },
  );
  return data.data;
}

export async function updateWithdrawalAccount(
  withdrawalAccountId: string,
  payload: WithdrawalAccountUpdatePayload,
): Promise<WithdrawalAccountItem> {
  const { data } = await http.patch<ApiEnvelope<WithdrawalAccountItem>>(
    `/admin/finance/withdrawal-accounts/${withdrawalAccountId}`,
    payload,
  );
  return data.data;
}

export async function deleteWithdrawalAccount(withdrawalAccountId: string): Promise<DeleteResult> {
  const { data } = await http.delete<ApiEnvelope<DeleteResult>>(
    `/admin/finance/withdrawal-accounts/${withdrawalAccountId}`,
  );
  return data.data;
}
