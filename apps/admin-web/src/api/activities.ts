import type {
  ActivityDeleteResult,
  ActivityItem,
  ActivityList,
  ActivityQuery,
  CreateActivityPayload,
  UpdateActivityPayload,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchActivities(query: ActivityQuery = {}): Promise<ActivityList> {
  const { data } = await http.get<ApiEnvelope<ActivityList>>('/admin/activities', {
    params: query,
  });
  return data.data;
}

export async function createActivity(payload: CreateActivityPayload): Promise<ActivityItem> {
  const { data } = await http.post<ApiEnvelope<ActivityItem>>('/admin/activities', payload);
  return data.data;
}

export async function updateActivity(
  activityId: string,
  payload: UpdateActivityPayload,
): Promise<ActivityItem> {
  const { data } = await http.patch<ApiEnvelope<ActivityItem>>(
    `/admin/activities/${activityId}`,
    payload,
  );
  return data.data;
}

export async function deleteActivity(activityId: string): Promise<ActivityDeleteResult> {
  const { data } = await http.delete<ApiEnvelope<ActivityDeleteResult>>(
    `/admin/activities/${activityId}`,
  );
  return data.data;
}
