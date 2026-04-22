import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosRequestConfig, Method } from 'axios';

interface ProxyRequest {
  method: Method;
  targetUrl: string;
  path: string;
  query: Record<string, unknown>;
  body: unknown;
  headers: Record<string, string>;
}

@Injectable()
export class ProxyService {
  private readonly logger = new Logger(ProxyService.name);

  async forward(req: ProxyRequest): Promise<{ status: number; data: unknown }> {
    const url = `${req.targetUrl}${req.path}`;
    const config: AxiosRequestConfig = {
      method: req.method,
      url,
      params: req.query,
      data: req.body,
      headers: req.headers,
      validateStatus: () => true,
      timeout: 5000,
    };
    this.logger.log(`[proxy] ${req.method} ${url}`);
    const resp = await axios.request(config);
    return { status: resp.status, data: resp.data };
  }
}
