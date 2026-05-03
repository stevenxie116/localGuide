import type {
  MarketingActivity,
  MarketingBanner,
  MarketingCoupon,
  MarketingPush,
  PointsReward,
  PointsRule,
  ReferralRule,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchMarketingBanners(): Promise<MarketingBanner[]> {
  const { data } = await http.get<ApiEnvelope<MarketingBanner[]>>('/admin/marketing/banners');
  return data.data;
}

export async function fetchMarketingActivities(): Promise<MarketingActivity[]> {
  const { data } = await http.get<ApiEnvelope<MarketingActivity[]>>('/admin/marketing/activities');
  return data.data;
}

export async function fetchMarketingCoupons(): Promise<MarketingCoupon[]> {
  const { data } = await http.get<ApiEnvelope<MarketingCoupon[]>>('/admin/marketing/coupons');
  return data.data;
}

export async function fetchMarketingPushes(): Promise<MarketingPush[]> {
  const { data } = await http.get<ApiEnvelope<MarketingPush[]>>('/admin/marketing/pushes');
  return data.data;
}

export async function fetchReferralRules(): Promise<ReferralRule[]> {
  const { data } = await http.get<ApiEnvelope<ReferralRule[]>>('/admin/marketing/referral-rules');
  return data.data;
}

export async function fetchPointsRules(): Promise<PointsRule[]> {
  const { data } = await http.get<ApiEnvelope<PointsRule[]>>('/admin/marketing/points-rules');
  return data.data;
}

export async function fetchPointsRewards(): Promise<PointsReward[]> {
  const { data } = await http.get<ApiEnvelope<PointsReward[]>>('/admin/marketing/points-rewards');
  return data.data;
}
