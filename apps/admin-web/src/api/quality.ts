import type { AdminComplaint, AdminReview } from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchReviews(score = ''): Promise<AdminReview[]> {
  const { data } = await http.get<ApiEnvelope<AdminReview[]>>('/admin/quality/reviews', {
    params: { score },
  });
  return data.data;
}

export async function fetchComplaints(status = ''): Promise<AdminComplaint[]> {
  const { data } = await http.get<ApiEnvelope<AdminComplaint[]>>('/admin/quality/complaints', {
    params: { status },
  });
  return data.data;
}
