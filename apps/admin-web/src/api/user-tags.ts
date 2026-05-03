import type {
  CreateUserTagPayload,
  UpdateUserTagPayload,
  UserTagDeleteResult,
  UserTagItem,
  UserTagList,
  UserTagQuery,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchUserTags(query: UserTagQuery = {}): Promise<UserTagList> {
  const { data } = await http.get<ApiEnvelope<UserTagList>>('/admin/users/user-tags', {
    params: query,
  });
  return data.data;
}

export async function createUserTag(payload: CreateUserTagPayload): Promise<UserTagItem> {
  const { data } = await http.post<ApiEnvelope<UserTagItem>>('/admin/users/user-tags', payload);
  return data.data;
}

export async function updateUserTag(
  tagId: string,
  payload: UpdateUserTagPayload,
): Promise<UserTagItem> {
  const { data } = await http.patch<ApiEnvelope<UserTagItem>>(
    `/admin/users/user-tags/${tagId}`,
    payload,
  );
  return data.data;
}

export async function deleteUserTag(tagId: string): Promise<UserTagDeleteResult> {
  const { data } = await http.delete<ApiEnvelope<UserTagDeleteResult>>(
    `/admin/users/user-tags/${tagId}`,
  );
  return data.data;
}
