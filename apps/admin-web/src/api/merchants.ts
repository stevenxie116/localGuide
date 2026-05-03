import type { MerchantManagementOverview } from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchMerchantManagementOverview(): Promise<MerchantManagementOverview> {
  const { data } = await http.get<ApiEnvelope<MerchantManagementOverview>>(
    '/admin/merchants/overview',
  );
  return data.data;
}
