import type {
  AdminAccount,
  DictionaryItem,
  MessageTemplateItem,
  ServiceConfigItem,
  SystemConfigOverview,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchSystemConfigOverview(): Promise<SystemConfigOverview> {
  const { data } = await http.get<ApiEnvelope<SystemConfigOverview>>(
    '/admin/system/config-overview',
  );
  return data.data;
}

export async function fetchServiceConfigs(): Promise<ServiceConfigItem[]> {
  const { data } = await http.get<ApiEnvelope<ServiceConfigItem[]>>(
    '/admin/system/service-configs',
  );
  return data.data;
}

export async function fetchDictionaries(): Promise<DictionaryItem[]> {
  const { data } = await http.get<ApiEnvelope<DictionaryItem[]>>('/admin/system/dictionaries');
  return data.data;
}

export async function fetchMessageTemplates(): Promise<MessageTemplateItem[]> {
  const { data } = await http.get<ApiEnvelope<MessageTemplateItem[]>>(
    '/admin/system/message-templates',
  );
  return data.data;
}

export async function fetchAdminAccounts(): Promise<AdminAccount[]> {
  const { data } = await http.get<ApiEnvelope<AdminAccount[]>>('/admin/system/accounts');
  return data.data;
}
