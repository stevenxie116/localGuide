import type {
  CreateServiceCategoryPayload,
  ServiceCategoryDeleteResult,
  ServiceCategoryItem,
  ServiceCategoryList,
  ServiceCategoryQuery,
  UpdateServiceCategoryPayload,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchServiceCategories(
  query: ServiceCategoryQuery = {},
): Promise<ServiceCategoryList> {
  const { data } = await http.get<ApiEnvelope<ServiceCategoryList>>('/admin/services/categories', {
    params: query,
  });
  return data.data;
}

export async function createServiceCategory(
  payload: CreateServiceCategoryPayload,
): Promise<ServiceCategoryItem> {
  const { data } = await http.post<ApiEnvelope<ServiceCategoryItem>>(
    '/admin/services/categories',
    payload,
  );
  return data.data;
}

export async function updateServiceCategory(
  categoryId: string,
  payload: UpdateServiceCategoryPayload,
): Promise<ServiceCategoryItem> {
  const { data } = await http.patch<ApiEnvelope<ServiceCategoryItem>>(
    `/admin/services/categories/${categoryId}`,
    payload,
  );
  return data.data;
}

export async function deleteServiceCategory(
  categoryId: string,
): Promise<ServiceCategoryDeleteResult> {
  const { data } = await http.delete<ApiEnvelope<ServiceCategoryDeleteResult>>(
    `/admin/services/categories/${categoryId}`,
  );
  return data.data;
}
