import type {
  CreateVirtualDynamicPostPayload,
  DynamicPostAuditPayload,
  DynamicPostDeleteResult,
  DynamicPostItem,
  DynamicPostOverview,
  DynamicPostQuery,
  ToggleDynamicPostRecommendPayload,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchDynamicPostOverview(
  query: DynamicPostQuery = {},
): Promise<DynamicPostOverview> {
  const { data } = await http.get<ApiEnvelope<DynamicPostOverview>>('/admin/dynamics/posts', {
    params: query,
  });
  return data.data;
}

export async function createVirtualDynamicPost(
  payload: CreateVirtualDynamicPostPayload,
): Promise<DynamicPostItem> {
  const { data } = await http.post<ApiEnvelope<DynamicPostItem>>(
    '/admin/dynamics/posts/virtual',
    payload,
  );
  return data.data;
}

export async function auditDynamicPost(
  postId: string,
  payload: DynamicPostAuditPayload,
): Promise<DynamicPostItem> {
  const { data } = await http.patch<ApiEnvelope<DynamicPostItem>>(
    `/admin/dynamics/posts/${postId}/audit`,
    payload,
  );
  return data.data;
}

export async function toggleDynamicPostRecommend(
  postId: string,
  payload: ToggleDynamicPostRecommendPayload,
): Promise<DynamicPostItem> {
  const { data } = await http.patch<ApiEnvelope<DynamicPostItem>>(
    `/admin/dynamics/posts/${postId}/recommend`,
    payload,
  );
  return data.data;
}

export async function deleteDynamicPost(postId: string): Promise<DynamicPostDeleteResult> {
  const { data } = await http.delete<ApiEnvelope<DynamicPostDeleteResult>>(
    `/admin/dynamics/posts/${postId}`,
  );
  return data.data;
}
