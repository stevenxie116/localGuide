import type {
  ArticleDeleteResult,
  ArticleDetail,
  ArticleList,
  ArticleQuery,
  CreateArticlePayload,
  UpdateArticlePayload,
} from '@/types/admin';
import type { ApiEnvelope } from '@/types/auth';

import { http } from './http';

export async function fetchArticles(query: ArticleQuery = {}): Promise<ArticleList> {
  const { data } = await http.get<ApiEnvelope<ArticleList>>('/admin/notifications/articles', {
    params: query,
  });
  return data.data;
}

export async function fetchArticleDetail(articleId: string): Promise<ArticleDetail> {
  const { data } = await http.get<ApiEnvelope<ArticleDetail>>(
    `/admin/notifications/articles/${articleId}`,
  );
  return data.data;
}

export async function createArticle(payload: CreateArticlePayload): Promise<ArticleDetail> {
  const { data } = await http.post<ApiEnvelope<ArticleDetail>>(
    '/admin/notifications/articles',
    payload,
  );
  return data.data;
}

export async function updateArticle(
  articleId: string,
  payload: UpdateArticlePayload,
): Promise<ArticleDetail> {
  const { data } = await http.patch<ApiEnvelope<ArticleDetail>>(
    `/admin/notifications/articles/${articleId}`,
    payload,
  );
  return data.data;
}

export async function deleteArticle(articleId: string): Promise<ArticleDeleteResult> {
  const { data } = await http.delete<ApiEnvelope<ArticleDeleteResult>>(
    `/admin/notifications/articles/${articleId}`,
  );
  return data.data;
}
