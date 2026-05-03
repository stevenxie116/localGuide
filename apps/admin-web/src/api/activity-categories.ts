import type {
  ActivityCategoryDeleteResult,
  ActivityCategoryItem,
  ActivityCategoryList,
  ActivityCategoryQuery,
  CreateActivityCategoryPayload,
  UpdateActivityCategoryPayload,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchActivityCategories(
  query: ActivityCategoryQuery = {},
): Promise<ActivityCategoryList> {
  const { data } = await http.get<ApiEnvelope<ActivityCategoryList>>(
    '/admin/activities/categories',
    {
      params: query,
    },
  );
  return data.data;
}

export async function createActivityCategory(
  payload: CreateActivityCategoryPayload,
): Promise<ActivityCategoryItem> {
  const { data } = await http.post<ApiEnvelope<ActivityCategoryItem>>(
    '/admin/activities/categories',
    payload,
  );
  return data.data;
}

export async function updateActivityCategory(
  categoryId: string,
  payload: UpdateActivityCategoryPayload,
): Promise<ActivityCategoryItem> {
  const { data } = await http.patch<ApiEnvelope<ActivityCategoryItem>>(
    `/admin/activities/categories/${categoryId}`,
    payload,
  );
  return data.data;
}

export async function deleteActivityCategory(
  categoryId: string,
): Promise<ActivityCategoryDeleteResult> {
  const { data } = await http.delete<ApiEnvelope<ActivityCategoryDeleteResult>>(
    `/admin/activities/categories/${categoryId}`,
  );
  return data.data;
}
