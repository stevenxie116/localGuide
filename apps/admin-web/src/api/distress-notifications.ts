import type {
  DistressNotificationItem,
  DistressNotificationOverview,
  DistressNotificationQuery,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchDistressNotifications(
  query: DistressNotificationQuery = {},
): Promise<DistressNotificationOverview> {
  const { data } = await http.get<ApiEnvelope<DistressNotificationOverview>>(
    '/admin/notifications/distress-alerts',
    {
      params: query,
    },
  );
  return data.data;
}

export async function markDistressNotificationRead(
  notificationId: string,
): Promise<DistressNotificationItem> {
  const { data } = await http.patch<ApiEnvelope<DistressNotificationItem>>(
    `/admin/notifications/distress-alerts/${notificationId}/read`,
  );
  return data.data;
}
