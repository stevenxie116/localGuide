import type {
  AdminEscort,
  DeleteResult,
  EscortBindServicesPayload,
  EscortFormPayload,
  EscortListQuery,
  EscortOperationOverview,
  TalentCategory,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export type EscortQuery = EscortListQuery;

export async function fetchEscorts(query: EscortListQuery = {}): Promise<AdminEscort[]> {
  const { data } = await http.get<ApiEnvelope<AdminEscort[]>>('/admin/escorts', {
    params: query,
  });
  return data.data;
}

export async function fetchEscortDetail(escortId: string): Promise<AdminEscort> {
  const { data } = await http.get<ApiEnvelope<AdminEscort>>(`/admin/escorts/${escortId}`);
  return data.data;
}

export async function fetchTalentCategories(): Promise<TalentCategory[]> {
  const { data } = await http.get<ApiEnvelope<TalentCategory[]>>('/admin/escorts/categories');
  return data.data;
}

export async function fetchEscortOperationOverview(): Promise<EscortOperationOverview> {
  const { data } = await http.get<ApiEnvelope<EscortOperationOverview>>(
    '/admin/escorts/operation-overview',
  );
  return data.data;
}

/** 新增达人 */
export async function createEscort(payload: EscortFormPayload): Promise<AdminEscort> {
  const { data } = await http.post<ApiEnvelope<AdminEscort>>('/admin/escorts', payload);
  return data.data;
}

/** 编辑达人 */
export async function updateEscort(
  escortId: string,
  payload: Partial<EscortFormPayload>,
): Promise<AdminEscort> {
  const { data } = await http.patch<ApiEnvelope<AdminEscort>>(
    `/admin/escorts/${escortId}`,
    payload,
  );
  return data.data;
}

/** 绑定服务 */
export async function bindEscortServices(
  escortId: string,
  payload: EscortBindServicesPayload,
): Promise<AdminEscort> {
  const { data } = await http.patch<ApiEnvelope<AdminEscort>>(
    `/admin/escorts/${escortId}/bind-services`,
    payload,
  );
  return data.data;
}

/** 删除达人 */
export async function deleteEscort(escortId: string): Promise<DeleteResult> {
  const { data } = await http.delete<ApiEnvelope<DeleteResult>>(`/admin/escorts/${escortId}`);
  return data.data;
}
