import type {
  DeleteResult,
  DistributorDetail,
  DistributorFormPayload,
  DistributorItem,
  DistributorListQuery,
  DistributorToggleStatusPayload,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchDistributors(
  query: DistributorListQuery = {},
): Promise<DistributorItem[]> {
  const { data } = await http.get<ApiEnvelope<DistributorItem[]>>('/admin/distributors', {
    params: query,
  });
  return data.data;
}

export async function fetchDistributorDetail(distributorId: string): Promise<DistributorDetail> {
  const { data } = await http.get<ApiEnvelope<DistributorDetail>>(
    `/admin/distributors/${distributorId}`,
  );
  return data.data;
}

export async function createDistributor(
  payload: DistributorFormPayload,
): Promise<DistributorDetail> {
  const { data } = await http.post<ApiEnvelope<DistributorDetail>>('/admin/distributors', payload);
  return data.data;
}

export async function updateDistributor(
  distributorId: string,
  payload: Partial<DistributorFormPayload>,
): Promise<DistributorDetail> {
  const { data } = await http.patch<ApiEnvelope<DistributorDetail>>(
    `/admin/distributors/${distributorId}`,
    payload,
  );
  return data.data;
}

export async function toggleDistributorStatus(
  distributorId: string,
  payload: DistributorToggleStatusPayload,
): Promise<DistributorDetail> {
  const { data } = await http.patch<ApiEnvelope<DistributorDetail>>(
    `/admin/distributors/${distributorId}/status`,
    payload,
  );
  return data.data;
}

export async function deleteDistributor(distributorId: string): Promise<DeleteResult> {
  const { data } = await http.delete<ApiEnvelope<DeleteResult>>(
    `/admin/distributors/${distributorId}`,
  );
  return data.data;
}
