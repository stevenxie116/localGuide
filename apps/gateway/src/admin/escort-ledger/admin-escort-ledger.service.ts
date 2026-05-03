import { AuthUser } from '@helpplay/auth';
import { BadGatewayException, Injectable } from '@nestjs/common';
import axios, { AxiosRequestConfig, Method } from 'axios';

type ApiEnvelope<T> = {
  data: T;
};

type EscortLedgerQuery = {
  escortKeyword?: string;
  direction?: string;
  changeType?: string;
  sourceOrderNo?: string;
  recordedFrom?: string;
  recordedTo?: string;
};

@Injectable()
export class AdminEscortLedgerService {
  private readonly evaluationServiceUrl =
    process.env.EVALUATION_SERVICE_URL ?? 'http://localhost:3016';
  private readonly internalToken = process.env.INTERNAL_TOKEN ?? '';

  async list(query: EscortLedgerQuery, user: AuthUser): Promise<unknown> {
    return this.request('GET', '/admin/finance/escort-ledger', user, { query });
  }

  private async request(
    method: Method,
    path: string,
    user: AuthUser,
    options: { body?: unknown; query?: EscortLedgerQuery } = {},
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
