import type {
  CreateVirtualServiceReviewPayload,
  ServiceReviewAuditPayload,
  ServiceReviewDeleteResult,
  ServiceReviewItem,
  ServiceReviewOverview,
  ServiceReviewQuery,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchServiceReviewOverview(
  query: ServiceReviewQuery = {},
): Promise<ServiceReviewOverview> {
  const { data } = await http.get<ApiEnvelope<ServiceReviewOverview>>(
    '/admin/orders/service-reviews',
    {
      params: query,
    },
  );
  return data.data;
}

export async function createVirtualServiceReview(
  payload: CreateVirtualServiceReviewPayload,
): Promise<ServiceReviewItem> {
  const { data } = await http.post<ApiEnvelope<ServiceReviewItem>>(
    '/admin/orders/service-reviews/virtual',
    payload,
  );
  return data.data;
}

export async function auditServiceReview(
  reviewId: string,
  payload: ServiceReviewAuditPayload,
): Promise<ServiceReviewItem> {
  const { data } = await http.patch<ApiEnvelope<ServiceReviewItem>>(
    `/admin/orders/service-reviews/${reviewId}/audit`,
    payload,
  );
  return data.data;
}

export async function deleteServiceReview(reviewId: string): Promise<ServiceReviewDeleteResult> {
  const { data } = await http.delete<ApiEnvelope<ServiceReviewDeleteResult>>(
    `/admin/orders/service-reviews/${reviewId}`,
  );
  return data.data;
}
