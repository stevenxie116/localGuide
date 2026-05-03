import type {
  AuditRuleConfig,
  ChatMonitorItem,
  MediaAuditItem,
  ReportCase,
  ReviewAuditItem,
  TextAuditItem,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchMediaAudits(status = ''): Promise<MediaAuditItem[]> {
  const { data } = await http.get<ApiEnvelope<MediaAuditItem[]>>('/admin/audit/media', {
    params: { status },
  });
  return data.data;
}

export async function fetchTextAudits(status = ''): Promise<TextAuditItem[]> {
  const { data } = await http.get<ApiEnvelope<TextAuditItem[]>>('/admin/audit/texts', {
    params: { status },
  });
  return data.data;
}

export async function fetchChatAlerts(status = ''): Promise<ChatMonitorItem[]> {
  const { data } = await http.get<ApiEnvelope<ChatMonitorItem[]>>('/admin/audit/chats', {
    params: { status },
  });
  return data.data;
}

export async function fetchReviewAudits(status = ''): Promise<ReviewAuditItem[]> {
  const { data } = await http.get<ApiEnvelope<ReviewAuditItem[]>>('/admin/audit/reviews', {
    params: { status },
  });
  return data.data;
}

export async function fetchReportCases(
  query: {
    category?: string;
    status?: string;
  } = {},
): Promise<ReportCase[]> {
  const { data } = await http.get<ApiEnvelope<ReportCase[]>>('/admin/audit/reports', {
    params: query,
  });
  return data.data;
}

export async function fetchAuditRules(): Promise<AuditRuleConfig[]> {
  const { data } = await http.get<ApiEnvelope<AuditRuleConfig[]>>('/admin/audit/rules');
  return data.data;
}
