import { AuthUser } from '@helpplay/auth';
import { BadGatewayException, Injectable } from '@nestjs/common';
import axios, { AxiosRequestConfig, Method } from 'axios';

type ApiEnvelope<T> = {
  data: T;
  message?: unknown;
};

export type ServiceQuery = {
  serviceName?: string;
  categoryId?: string;
  visible?: string;
};

function cleanQuery(query: ServiceQuery | undefined): ServiceQuery {
  const cleaned: ServiceQuery = {};
  for (const [key, value] of Object.entries(query ?? {}) as [
    keyof ServiceQuery,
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
export class AdminServicesService {
  private readonly evaluationServiceUrl =
    process.env.EVALUATION_SERVICE_URL ?? 'http://localhost:3016';
  private readonly internalToken = process.env.INTERNAL_TOKEN ?? '';

  async list(query: ServiceQuery, user: AuthUser): Promise<unknown> {
    return this.request('GET', '/admin/services', user, { query });
  }

  async detail(serviceId: string, user: AuthUser): Promise<unknown> {
    return this.request('GET', `/admin/services/${serviceId}`, user);
  }

  async create(body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('POST', '/admin/services', user, { body });
  }

  async update(serviceId: string, body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('PATCH', `/admin/services/${serviceId}`, user, { body });
  }

  async delete(serviceId: string, user: AuthUser): Promise<unknown> {
    return this.request('DELETE', `/admin/services/${serviceId}`, user);
  }

  private async request(
    method: Method,
    path: string,
    user: AuthUser,
    options: { body?: unknown; query?: ServiceQuery } = {},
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
