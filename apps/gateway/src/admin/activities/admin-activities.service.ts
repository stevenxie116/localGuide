import { AuthUser } from '@helpplay/auth';
import { BadGatewayException, Injectable } from '@nestjs/common';
import axios, { AxiosRequestConfig, Method } from 'axios';

type ApiEnvelope<T> = {
  data: T;
};

export type ActivityQuery = {
  title?: string;
  categoryId?: string;
  auditStatus?: string;
};

@Injectable()
export class AdminActivitiesService {
  private readonly evaluationServiceUrl =
    process.env.EVALUATION_SERVICE_URL ?? 'http://localhost:3016';
  private readonly internalToken = process.env.INTERNAL_TOKEN ?? '';

  async list(query: ActivityQuery, user: AuthUser): Promise<unknown> {
    return this.request('GET', '/admin/activities', user, { query });
  }

  async create(body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('POST', '/admin/activities', user, { body });
  }

  async update(activityId: string, body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('PATCH', `/admin/activities/${activityId}`, user, { body });
  }

  async delete(activityId: string, user: AuthUser): Promise<unknown> {
    return this.request('DELETE', `/admin/activities/${activityId}`, user);
  }

  private async request(
    method: Method,
    path: string,
    user: AuthUser,
    options: { body?: unknown; query?: ActivityQuery } = {},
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
