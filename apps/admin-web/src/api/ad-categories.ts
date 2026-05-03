import type {
  AdCategoryDeleteResult,
  AdCategoryItem,
  AdCategoryList,
  AdCategoryQuery,
  CreateAdCategoryPayload,
  UpdateAdCategoryPayload,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchAdCategories(query: AdCategoryQuery = {}): Promise<AdCategoryList> {
  const { data } = await http.get<ApiEnvelope<AdCategoryList>>('/admin/ads/categories', {
    params: query,
  });
  return data.data;
}

export async function createAdCategory(payload: CreateAdCategoryPayload): Promise<AdCategoryItem> {
  const { data } = await http.post<ApiEnvelope<AdCategoryItem>>('/admin/ads/categories', payload);
  return data.data;
}

export async function updateAdCategory(
  categoryId: string,
  payload: UpdateAdCategoryPayload,
): Promise<AdCategoryItem> {
  const { data } = await http.patch<ApiEnvelope<AdCategoryItem>>(
    `/admin/ads/categories/${categoryId}`,
    payload,
  );
  return data.data;
}

export async function deleteAdCategory(categoryId: string): Promise<AdCategoryDeleteResult> {
  const { data } = await http.delete<ApiEnvelope<AdCategoryDeleteResult>>(
    `/admin/ads/categories/${categoryId}`,
  );
  return data.data;
}
