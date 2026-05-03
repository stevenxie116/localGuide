import type { ItineraryRecordItem, ItineraryRecordQuery } from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchItineraryRecords(
  query: ItineraryRecordQuery = {},
): Promise<ItineraryRecordItem[]> {
  const { data } = await http.get<ApiEnvelope<ItineraryRecordItem[]>>(
    '/admin/orders/itinerary-records',
    {
      params: query,
    },
  );
  return data.data;
}
