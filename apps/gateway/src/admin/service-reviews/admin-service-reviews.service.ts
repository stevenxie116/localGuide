import { AuthUser } from '@helpplay/auth';
import { BadGatewayException, Injectable } from '@nestjs/common';
import axios, { AxiosRequestConfig, Method } from 'axios';

type ApiEnvelope<T> = {
  data: T;
};

type ServiceReviewQuery = {
  userKeyword?: string;
  escortKeyword?: string;
  reviewType?: string;
  auditStatus?: string;
};

@Injectable()
export class AdminServiceReviewsService {
  private readonly evaluationServiceUrl =
    process.env.EVALUATION_SERVICE_URL ?? 'http://localhost:3016';
  private readonly internalToken = process.env.INTERNAL_TOKEN ?? '';

  async overview(query: ServiceReviewQuery, user: AuthUser): Promise<unknown> {
    return this.request('GET', '/admin/service-reviews', user, { query });
  }

  async createVirtual(body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('POST', '/admin/service-reviews/virtual', user, { body });
  }

  async audit(reviewId: string, body: unknown, user: AuthUser): Promise<unknown> {
    return this.request('PATCH', `/admin/service-reviews/${reviewId}/audit`, user, { body });
  }

  async delete(reviewId: string, user: AuthUser): Promise<unknown> {
    return this.request('DELETE', `/admin/service-reviews/${reviewId}`, user);
  }

  private async request(
    method: Method,
    path: string,
    user: AuthUser,
    options: { body?: unknown; query?: ServiceReviewQuery } = {},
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
