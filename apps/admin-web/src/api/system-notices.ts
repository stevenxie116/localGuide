import type {
  CreateSystemNoticePayload,
  SystemNoticeDeleteResult,
  SystemNoticeItem,
  SystemNoticeList,
  SystemNoticeQuery,
  UpdateSystemNoticePayload,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchSystemNotices(query: SystemNoticeQuery = {}): Promise<SystemNoticeList> {
  const { data } = await http.get<ApiEnvelope<SystemNoticeList>>('/admin/ads/system-notices', {
    params: query,
  });
  return data.data;
}

export async function createSystemNotice(
  payload: CreateSystemNoticePayload,
): Promise<SystemNoticeItem> {
  const { data } = await http.post<ApiEnvelope<SystemNoticeItem>>(
    '/admin/ads/system-notices',
    payload,
  );
  return data.data;
}

export async function updateSystemNotice(
  noticeId: string,
  payload: UpdateSystemNoticePayload,
): Promise<SystemNoticeItem> {
  const { data } = await http.patch<ApiEnvelope<SystemNoticeItem>>(
    `/admin/ads/system-notices/${noticeId}`,
    payload,
  );
  return data.data;
}

export async function deleteSystemNotice(noticeId: string): Promise<SystemNoticeDeleteResult> {
  const { data } = await http.delete<ApiEnvelope<SystemNoticeDeleteResult>>(
    `/admin/ads/system-notices/${noticeId}`,
  );
  return data.data;
}
