import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export type UploadedImage = {
  filename: string;
  url: string;
};

export async function uploadAdminImage(file: File): Promise<UploadedImage> {
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await http.post<ApiEnvelope<UploadedImage>>('/admin/uploads/images', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return data.data;
}
