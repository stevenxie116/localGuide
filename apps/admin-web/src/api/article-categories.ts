import type {
  ArticleCategoryDeleteResult,
  ArticleCategoryItem,
  ArticleCategoryList,
  CreateArticleCategoryPayload,
  UpdateArticleCategoryPayload,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchArticleCategories(): Promise<ArticleCategoryList> {
  const { data } = await http.get<ApiEnvelope<ArticleCategoryList>>(
    '/admin/notifications/article-categories',
  );
  return data.data;
}

export async function createArticleCategory(
  payload: CreateArticleCategoryPayload,
): Promise<ArticleCategoryItem> {
  const { data } = await http.post<ApiEnvelope<ArticleCategoryItem>>(
    '/admin/notifications/article-categories',
    payload,
  );
  return data.data;
}

export async function updateArticleCategory(
  categoryId: string,
  payload: UpdateArticleCategoryPayload,
): Promise<ArticleCategoryItem> {
  const { data } = await http.patch<ApiEnvelope<ArticleCategoryItem>>(
    `/admin/notifications/article-categories/${categoryId}`,
    payload,
  );
  return data.data;
}

export async function deleteArticleCategory(
  categoryId: string,
): Promise<ArticleCategoryDeleteResult> {
  const { data } = await http.delete<ApiEnvelope<ArticleCategoryDeleteResult>>(
    `/admin/notifications/article-categories/${categoryId}`,
  );
  return data.data;
}
