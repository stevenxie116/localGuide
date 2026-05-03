import { AuthUser } from '@helpplay/auth';
import { BadGatewayException, Injectable } from '@nestjs/common';
import axios, { AxiosRequestConfig, Method } from 'axios';

type ApiEnvelope<T> = {
  data: T;
  message?: unknown;
};

export type ServiceCategoryQuery = {
  categoryName?: string;
  subtitle?: string;
  visible?: string;
};

function cleanQuery(query: ServiceCategoryQuery | undefined): ServiceCategoryQuery {
  const cleaned: ServiceCategoryQuery = {};
  for (const [key, value] of Object.entries(query ?? {}) as [
    keyof ServiceCategoryQuery,
    string | undefined,
  ][]) {
    const trimmed = value?.trim();
    if (trimmed) {
      cleaned[key] = trimmed;
    }
  }
  return cleaned;
}

function downstreamMessage(message: unknown): string {
  if (typeof message === 'string' && message.trim()) {
    return message;
  }
  if (Array.isArray(message) && message.length > 0) {
    return message.join(', ');
  }
  return 'Evaluation service request failed';
}

@Injectable()
export class AdminServiceCategoriesService {
  private readonly evaluationServiceUrl =
    process.env.EVALUATION_SERVICE_URL ?? 'http://localhost:3016';
  private readonly internalToken = process.env.INTERNAL_TOKEN ?? '';

  async list(query: ServiceCategoryQuery, user: AuthUser): Promise<unknown> {
    return this.request('GET', '/admin/services/categories', user, { query });
  }

  async create(body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('POST', '/admin/services/categories', user, { body });
  }

  async update(categoryId: string, body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('PATCH', `/admin/services/categories/${categoryId}`, user, { body });
  }

  async delete(categoryId: string, user: AuthUser): Promise<unknown> {
    return this.request('DELETE', `/admin/services/categories/${categoryId}`, user);
  }

  private async request(
    method: Method,
    path: string,
    user: AuthUser,
    options: { body?: unknown; query?: ServiceCategoryQuery } = {},
  ): Promise<unknown> {
    const config: AxiosRequestConfig = {
      method,
      url: `${this.evaluationServiceUrl}${path}`,
      params: cleanQuery(options.query),
      data: options.body,
      headers: {
        'content-type': 'application/json',
        'x-internal-token': this.internalToken,
        'x-user-id': user.userId,
        'x-user-role': user.role,
      },
      validateStatus: () => true,
      timeout: 5000,
    };
    const response = await axios.request<ApiEnvelope<unknown>>(config);
    if (response.status >= 400) {
      throw new BadGatewayException(downstreamMessage(response.data?.message));
    }
    return response.data.data;
  }
}
