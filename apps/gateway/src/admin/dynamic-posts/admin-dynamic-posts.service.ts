import { AuthUser } from '@helpplay/auth';
import { BadGatewayException, Injectable } from '@nestjs/common';
import axios, { AxiosRequestConfig, Method } from 'axios';

type ApiEnvelope<T> = {
  data: T;
};

type DynamicPostQuery = {
  auditStatus?: string;
  dataType?: string;
  dynamicType?: string;
};

@Injectable()
export class AdminDynamicPostsService {
  private readonly evaluationServiceUrl =
    process.env.EVALUATION_SERVICE_URL ?? 'http://localhost:3016';
  private readonly internalToken = process.env.INTERNAL_TOKEN ?? '';

  async overview(query: DynamicPostQuery, user: AuthUser): Promise<unknown> {
    return this.request('GET', '/admin/dynamics/posts', user, { query });
  }

  async createVirtual(body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('POST', '/admin/dynamics/posts/virtual', user, { body });
  }

  async audit(postId: string, body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('PATCH', `/admin/dynamics/posts/${postId}/audit`, user, { body });
  }

  async toggleRecommend(postId: string, body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('PATCH', `/admin/dynamics/posts/${postId}/recommend`, user, { body });
  }

  async delete(postId: string, user: AuthUser): Promise<unknown> {
    return this.request('DELETE', `/admin/dynamics/posts/${postId}`, user);
  }

  private async request(
    method: Method,
    path: string,
    user: AuthUser,
    options: { body?: unknown; query?: DynamicPostQuery } = {},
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
