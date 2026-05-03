import { AuthUser } from '@helpplay/auth';
import { BadGatewayException, Injectable } from '@nestjs/common';
import axios, { AxiosRequestConfig, Method } from 'axios';

type ApiEnvelope<T> = {
  data: T;
};

type DistributorQuery = {
  agencyKeyword?: string;
  city?: string;
  cooperationFrom?: string;
  cooperationTo?: string;
  disabled?: string;
  keyword?: string;
};

@Injectable()
export class AdminDistributorsService {
  private readonly evaluationServiceUrl =
    process.env.EVALUATION_SERVICE_URL ?? 'http://localhost:3016';
  private readonly internalToken = process.env.INTERNAL_TOKEN ?? '';

  async list(query: DistributorQuery, user: AuthUser): Promise<unknown> {
    return this.request('GET', '/admin/distributors', user, { query });
  }

  async detail(distributorId: string, user: AuthUser): Promise<unknown> {
    return this.request('GET', `/admin/distributors/${distributorId}`, user);
  }

  async create(body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('POST', '/admin/distributors', user, { body });
  }

  async update(distributorId: string, body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('PATCH', `/admin/distributors/${distributorId}`, user, { body });
  }

  async toggleStatus(distributorId: string, body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('PATCH', `/admin/distributors/${distributorId}/status`, user, { body });
  }

  async delete(distributorId: string, user: AuthUser): Promise<unknown> {
    return this.request('DELETE', `/admin/distributors/${distributorId}`, user);
  }

  private async request(
    method: Method,
    path: string,
    user: AuthUser,
    options: { body?: unknown; query?: DistributorQuery } = {},
  ): Promise<unknown> {
    const config: AxiosRequestConfig = {
      method,
      url: `${this.evaluationServiceUrl}${path}`,
      params: options.query,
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
      throw new BadGatewayException('Evaluation service request failed');
    }
    return response.data.data;
  }
}
