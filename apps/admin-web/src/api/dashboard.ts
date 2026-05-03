import type { ApiEnvelope } from '@/types/auth';
import type { BusinessDashboardOverview, DashboardOverview } from '@/types/dashboard';

import { http } from './http';

export async function fetchDashboardOverview(): Promise<DashboardOverview> {
  const { data } = await http.get<ApiEnvelope<DashboardOverview>>('/admin/dashboard/overview');
  return data.data;
}

export async function fetchBusinessDashboardOverview(): Promise<BusinessDashboardOverview> {
  const { data } = await http.get<ApiEnvelope<BusinessDashboardOverview>>(
    '/admin/dashboard/business-overview',
  );
  return data.data;
}
