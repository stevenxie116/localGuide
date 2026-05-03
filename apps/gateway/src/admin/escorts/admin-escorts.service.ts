import { AuthUser } from '@helpplay/auth';
import { BadGatewayException, Injectable } from '@nestjs/common';
import axios, { AxiosRequestConfig, Method } from 'axios';

type ApiEnvelope<T> = {
  data: T;
};

type EscortListQuery = {
  keyword?: string;
  reviewStatus?: string;
  receivingStatus?: string;
  category?: string;
  city?: string;
  agentName?: string;
  distributorName?: string;
  phone?: string;
  name?: string;
  accountStatus?: string;
};

@Injectable()
export class AdminEscortsService {
  private readonly evaluationServiceUrl =
    process.env.EVALUATION_SERVICE_URL ?? 'http://localhost:3016';
  private readonly internalToken = process.env.INTERNAL_TOKEN ?? '';

  async list(query: EscortListQuery, user: AuthUser): Promise<unknown> {
    return this.request('GET', '/admin/escorts', user, { query });
  }

  async detail(escortId: string, user: AuthUser): Promise<unknown> {
    return this.request('GET', `/admin/escorts/${escortId}`, user);
  }

  async create(body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('POST', '/admin/escorts', user, { body });
  }

  async update(escortId: string, body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('PATCH', `/admin/escorts/${escortId}`, user, { body });
  }

  async bindServices(escortId: string, body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('PATCH', `/admin/escorts/${escortId}/bind-services`, user, { body });
  }

  async delete(escortId: string, user: AuthUser): Promise<unknown> {
    return this.request('DELETE', `/admin/escorts/${escortId}`, user);
  }

  async categories(user: AuthUser): Promise<unknown> {
    // categories 和 operation-overview 暂时仍走 evaluation-service
    // 后续可在 evaluation-service 补充对应端点
    return this.request('GET', '/admin/escorts/categories', user);
  }

  async operationOverview(user: AuthUser): Promise<unknown> {
    return this.request('GET', '/admin/escorts/operation-overview', user);
  }

  private async request(
    method: Method,
    path: string,
    user: AuthUser,
    options: { body?: unknown; query?: EscortListQuery } = {},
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
