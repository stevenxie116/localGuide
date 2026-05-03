import type {
  CreateServiceReviewTagPayload,
  ServiceReviewTagDeleteResult,
  ServiceReviewTagItem,
  ServiceReviewTagList,
  ServiceReviewTagQuery,
  UpdateServiceReviewTagPayload,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchServiceReviewTags(
  query: ServiceReviewTagQuery = {},
): Promise<ServiceReviewTagList> {
  const { data } = await http.get<ApiEnvelope<ServiceReviewTagList>>(
    '/admin/orders/service-review-tags',
    {
      params: query,
    },
  );
  return data.data;
}

export async function createServiceReviewTag(
  payload: CreateServiceReviewTagPayload,
): Promise<ServiceReviewTagItem> {
  const { data } = await http.post<ApiEnvelope<ServiceReviewTagItem>>(
    '/admin/orders/service-review-tags',
    payload,
  );
  return data.data;
}

export async function updateServiceReviewTag(
  tagId: string,
  payload: UpdateServiceReviewTagPayload,
): Promise<ServiceReviewTagItem> {
  const { data } = await http.patch<ApiEnvelope<ServiceReviewTagItem>>(
    `/admin/orders/service-review-tags/${tagId}`,
    payload,
  );
  return data.data;
}

export async function deleteServiceReviewTag(tagId: string): Promise<ServiceReviewTagDeleteResult> {
  const { data } = await http.delete<ApiEnvelope<ServiceReviewTagDeleteResult>>(
    `/admin/orders/service-review-tags/${tagId}`,
  );
  return data.data;
}
