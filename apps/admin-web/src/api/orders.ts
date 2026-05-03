import type { AdminOrder, OrderStats, ServiceOrderOverview } from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export type OrderQuery = {
  keyword?: string;
  status?: string;
  serviceType?: string;
  region?: string;
  createdFrom?: string;
  createdTo?: string;
  paymentNo?: string;
  paymentStatus?: string;
  userKeyword?: string;
  escortKeyword?: string;
};

export async function fetchOrders(query: OrderQuery = {}): Promise<AdminOrder[]> {
  const { data } = await http.get<ApiEnvelope<AdminOrder[]>>('/admin/orders', {
    params: query,
  });
  return data.data;
}

export async function fetchOrderDetail(orderId: string): Promise<AdminOrder> {
  const { data } = await http.get<ApiEnvelope<AdminOrder>>(`/admin/orders/${orderId}`);
  return data.data;
}

export async function fetchOrderStats(): Promise<OrderStats[]> {
  const { data } = await http.get<ApiEnvelope<OrderStats[]>>('/admin/orders/stats');
  return data.data;
}

export async function fetchServiceOrderOverview(): Promise<ServiceOrderOverview> {
  const { data } = await http.get<ApiEnvelope<ServiceOrderOverview>>(
    '/admin/orders/service-overview',
  );
  return data.data;
}
