import type {
  AgencyDetail,
  AgencyFormPayload,
  AgencyItem,
  AgencyListQuery,
  AgencyToggleStatusPayload,
  DeleteResult,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchAgencies(query: AgencyListQuery = {}): Promise<AgencyItem[]> {
  const { data } = await http.get<ApiEnvelope<AgencyItem[]>>('/admin/agencies', {
    params: query,
  });
  return data.data;
}

export async function fetchAgencyDetail(agencyId: string): Promise<AgencyDetail> {
  const { data } = await http.get<ApiEnvelope<AgencyDetail>>(`/admin/agencies/${agencyId}`);
  return data.data;
}

export async function createAgency(payload: AgencyFormPayload): Promise<AgencyDetail> {
  const { data } = await http.post<ApiEnvelope<AgencyDetail>>('/admin/agencies', payload);
  return data.data;
}

export async function updateAgency(
  agencyId: string,
  payload: Partial<AgencyFormPayload>,
): Promise<AgencyDetail> {
  const { data } = await http.patch<ApiEnvelope<AgencyDetail>>(
    `/admin/agencies/${agencyId}`,
    payload,
  );
  return data.data;
}

export async function toggleAgencyStatus(
  agencyId: string,
  payload: AgencyToggleStatusPayload,
): Promise<AgencyDetail> {
  const { data } = await http.patch<ApiEnvelope<AgencyDetail>>(
    `/admin/agencies/${agencyId}/status`,
    payload,
  );
  return data.data;
}

export async function deleteAgency(agencyId: string): Promise<DeleteResult> {
  const { data } = await http.delete<ApiEnvelope<DeleteResult>>(`/admin/agencies/${agencyId}`);
  return data.data;
}
