import type {
  BrowsingRecordDeleteResult,
  BrowsingRecordItem,
  BrowsingRecordQuery,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchBrowsingRecords(
  query: BrowsingRecordQuery = {},
): Promise<BrowsingRecordItem[]> {
  const { data } = await http.get<ApiEnvelope<BrowsingRecordItem[]>>(
    '/admin/dynamics/browsing-records',
    {
      params: query,
    },
  );
  return data.data;
}

export async function deleteBrowsingRecord(
  browseRecordId: string,
): Promise<BrowsingRecordDeleteResult> {
  const { data } = await http.delete<ApiEnvelope<BrowsingRecordDeleteResult>>(
    `/admin/dynamics/browsing-records/${browseRecordId}`,
  );
  return data.data;
}
