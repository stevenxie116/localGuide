import type { TaskBidAuditPayload, TaskBidItem, TaskBidQuery } from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchTaskBids(query: TaskBidQuery = {}): Promise<TaskBidItem[]> {
  const { data } = await http.get<ApiEnvelope<TaskBidItem[]>>('/admin/tasks/bids', {
    params: query,
  });
  return data.data;
}

export async function auditTaskBid(
  bidId: string,
  payload: TaskBidAuditPayload,
): Promise<TaskBidItem> {
  const { data } = await http.patch<ApiEnvelope<TaskBidItem>>(
    `/admin/tasks/bids/${bidId}/audit`,
    payload,
  );
  return data.data;
}
