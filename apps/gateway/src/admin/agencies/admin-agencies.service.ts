import { AuthUser } from '@helpplay/auth';
import { BadGatewayException, Injectable } from '@nestjs/common';
import axios, { AxiosRequestConfig, Method } from 'axios';

type ApiEnvelope<T> = {
  data: T;
};

type AgencyQuery = {
  city?: string;
  cooperationFrom?: string;
  cooperationTo?: string;
  disabled?: string;
  name?: string;
  phone?: string;
};

@Injectable()
export class AdminAgenciesService {
  private readonly evaluationServiceUrl =
    process.env.EVALUATION_SERVICE_URL ?? 'http://localhost:3016';
  private readonly internalToken = process.env.INTERNAL_TOKEN ?? '';

  async list(query: AgencyQuery, user: AuthUser): Promise<unknown> {
    return this.request('GET', '/admin/agencies', user, { query });
  }

  async detail(agencyId: string, user: AuthUser): Promise<unknown> {
    return this.request('GET', `/admin/agencies/${agencyId}`, user);
  }

  async create(body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('POST', '/admin/agencies', user, { body });
  }

  async update(agencyId: string, body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('PATCH', `/admin/agencies/${agencyId}`, user, { body });
  }

  async toggleStatus(agencyId: string, body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('PATCH', `/admin/agencies/${agencyId}/status`, user, { body });
  }

  async delete(agencyId: string, user: AuthUser): Promise<unknown> {
    return this.request('DELETE', `/admin/agencies/${agencyId}`, user);
  }

  private async request(
    method: Method,
    path: string,
    user: AuthUser,
    options: { body?: unknown; query?: AgencyQuery } = {},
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
