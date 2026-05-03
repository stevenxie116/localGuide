import type {
  AdminUser,
  CreateMemberLevelPayload,
  CreateRechargePackagePayload,
  MemberLevelDeleteResult,
  MemberLevelItem,
  RechargePackageDeleteResult,
  RechargePackageItem,
  UpdateMemberLevelPayload,
  UpdateRechargePackagePayload,
  UserOperationOverview,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export type UserQuery = {
  keyword?: string;
  status?: string;
  registeredFrom?: string;
  registeredTo?: string;
  minOrderCount?: number | '';
  region?: string;
  agentName?: string;
  distributorName?: string;
  tag?: string;
  registerSource?: string;
};

export async function fetchUsers(query: UserQuery = {}): Promise<AdminUser[]> {
  const { data } = await http.get<ApiEnvelope<AdminUser[]>>('/admin/users', {
    params: query,
  });
  return data.data;
}

export async function fetchUserDetail(userId: string): Promise<AdminUser> {
  const { data } = await http.get<ApiEnvelope<AdminUser>>(`/admin/users/${userId}`);
  return data.data;
}

export async function fetchUserOperationOverview(): Promise<UserOperationOverview> {
  const { data } = await http.get<ApiEnvelope<UserOperationOverview>>(
    '/admin/users/operation-overview',
  );
  return data.data;
}

export async function fetchRechargePackages(): Promise<RechargePackageItem[]> {
  const { data } = await http.get<ApiEnvelope<RechargePackageItem[]>>(
    '/admin/users/recharge-packages',
  );
  return data.data;
}

export async function createRechargePackage(
  payload: CreateRechargePackagePayload,
): Promise<RechargePackageItem> {
  const { data } = await http.post<ApiEnvelope<RechargePackageItem>>(
    '/admin/users/recharge-packages',
    payload,
  );
  return data.data;
}

export async function updateRechargePackage(
  packageId: string,
  payload: UpdateRechargePackagePayload,
): Promise<RechargePackageItem> {
  const { data } = await http.patch<ApiEnvelope<RechargePackageItem>>(
    `/admin/users/recharge-packages/${packageId}`,
    payload,
  );
  return data.data;
}

export async function deleteRechargePackage(
  packageId: string,
): Promise<RechargePackageDeleteResult> {
  const { data } = await http.delete<ApiEnvelope<RechargePackageDeleteResult>>(
    `/admin/users/recharge-packages/${packageId}`,
  );
  return data.data;
}

export async function fetchMemberLevels(): Promise<MemberLevelItem[]> {
  const { data } = await http.get<ApiEnvelope<MemberLevelItem[]>>('/admin/users/member-levels');
  return data.data;
}

export async function createMemberLevel(
  payload: CreateMemberLevelPayload,
): Promise<MemberLevelItem> {
  const { data } = await http.post<ApiEnvelope<MemberLevelItem>>(
    '/admin/users/member-levels',
    payload,
  );
  return data.data;
}

export async function updateMemberLevel(
  levelId: string,
  payload: UpdateMemberLevelPayload,
): Promise<MemberLevelItem> {
  const { data } = await http.patch<ApiEnvelope<MemberLevelItem>>(
    `/admin/users/member-levels/${levelId}`,
    payload,
  );
  return data.data;
}

export async function deleteMemberLevel(levelId: string): Promise<MemberLevelDeleteResult> {
  const { data } = await http.delete<ApiEnvelope<MemberLevelDeleteResult>>(
    `/admin/users/member-levels/${levelId}`,
  );
  return data.data;
}
