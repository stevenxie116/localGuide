import type {
  CreateServicePayload,
  ServiceDeleteResult,
  ServiceItem,
  ServiceList,
  ServiceQuery,
  UpdateServicePayload,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchServices(query: ServiceQuery = {}): Promise<ServiceList> {
  const { data } = await http.get<ApiEnvelope<ServiceList>>('/admin/services', {
    params: query,
  });
  return data.data;
}

export async function fetchServiceDetail(serviceId: string): Promise<ServiceItem> {
  const { data } = await http.get<ApiEnvelope<ServiceItem>>(`/admin/services/${serviceId}`);
  return data.data;
}

export async function createService(payload: CreateServicePayload): Promise<ServiceItem> {
  const { data } = await http.post<ApiEnvelope<ServiceItem>>('/admin/services', payload);
  return data.data;
}

export async function updateService(
  serviceId: string,
  payload: UpdateServicePayload,
): Promise<ServiceItem> {
  const { data } = await http.patch<ApiEnvelope<ServiceItem>>(
    `/admin/services/${serviceId}`,
    payload,
  );
  return data.data;
}

export async function deleteService(serviceId: string): Promise<ServiceDeleteResult> {
  const { data } = await http.delete<ApiEnvelope<ServiceDeleteResult>>(
    `/admin/services/${serviceId}`,
  );
  return data.data;
}
