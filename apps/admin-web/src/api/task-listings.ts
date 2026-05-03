import type { TaskListingItem, TaskListingQuery } from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchTaskListings(query: TaskListingQuery = {}): Promise<TaskListingItem[]> {
  const { data } = await http.get<ApiEnvelope<TaskListingItem[]>>('/admin/tasks/listings', {
    params: query,
  });
  return data.data;
}
