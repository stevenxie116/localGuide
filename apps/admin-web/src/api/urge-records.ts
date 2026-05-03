import type { UrgeRecordItem, UrgeRecordQuery } from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchUrgeRecords(query: UrgeRecordQuery = {}): Promise<UrgeRecordItem[]> {
  const { data } = await http.get<ApiEnvelope<UrgeRecordItem[]>>('/admin/orders/urge-records', {
    params: query,
  });
  return data.data;
}
