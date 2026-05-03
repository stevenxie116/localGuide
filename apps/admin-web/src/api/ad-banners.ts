import type {
  AdBannerDeleteResult,
  AdBannerItem,
  AdBannerList,
  AdBannerQuery,
  CreateAdBannerPayload,
  UpdateAdBannerPayload,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchAdBanners(query: AdBannerQuery = {}): Promise<AdBannerList> {
  const { data } = await http.get<ApiEnvelope<AdBannerList>>('/admin/ads/banners', {
    params: query,
  });
  return data.data;
}

export async function createAdBanner(payload: CreateAdBannerPayload): Promise<AdBannerItem> {
  const { data } = await http.post<ApiEnvelope<AdBannerItem>>('/admin/ads/banners', payload);
  return data.data;
}

export async function updateAdBanner(
  bannerId: string,
  payload: UpdateAdBannerPayload,
): Promise<AdBannerItem> {
  const { data } = await http.patch<ApiEnvelope<AdBannerItem>>(
    `/admin/ads/banners/${bannerId}`,
    payload,
  );
  return data.data;
}

export async function deleteAdBanner(bannerId: string): Promise<AdBannerDeleteResult> {
  const { data } = await http.delete<ApiEnvelope<AdBannerDeleteResult>>(
    `/admin/ads/banners/${bannerId}`,
  );
  return data.data;
}
