import { AuthUser, JwtAuthGuard } from '@helpplay/auth';
import { All, Controller, Req, Res, UseGuards } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import type { FastifyReply, FastifyRequest } from 'fastify';

import { ProxyService } from './proxy.service';

const rawInternalToken = process.env.INTERNAL_TOKEN;
if (!rawInternalToken || rawInternalToken === 'change-me-internal-32-bytes-random') {
  throw new Error('[gateway] INTERNAL_TOKEN 未设置或使用默认占位值');
}
const INTERNAL_TOKEN: string = rawInternalToken;

type FastifyRequestWithUser = FastifyRequest & { user?: AuthUser };

@ApiExcludeController()
@Controller()
export class ProxyController {
  constructor(private readonly proxy: ProxyService) {}

  @All('api/user-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyUserService(
    @Req() req: FastifyRequestWithUser,
    @Res() res: FastifyReply,
  ): Promise<void> {
    const target = process.env.USER_SERVICE_URL ?? 'http://localhost:3010';
    const url: string = req.url;
    const relative = url.replace(/^\/api\/user-service/, '');
    const headers: Record<string, string> = {
      'content-type': (req.headers['content-type'] as string | undefined) ?? 'application/json',
      'x-user-id': req.user?.userId ?? '',
      'x-user-role': req.user?.role ?? '',
      'x-internal-token': INTERNAL_TOKEN,
    };
    const requestId = req.headers['x-request-id'];
    if (typeof requestId === 'string') {
      headers['x-request-id'] = requestId;
    }
    const result = await this.proxy.forward({
      method: req.method as import('axios').Method,
      targetUrl: target,
      path: relative,
      query: (req.query as Record<string, unknown>) ?? {},
      body: req.body,
      headers,
    });
    await res.status(result.status).send(result.data);
  }

  @All('auth/*')
  async proxyAuth(@Req() req: FastifyRequest, @Res() res: FastifyReply): Promise<void> {
    const target = process.env.USER_SERVICE_URL ?? 'http://localhost:3010';
    const url: string = req.url;
    const relative = url.replace(/^\/auth/, '/users');
    const headers: Record<string, string> = {
      'content-type': (req.headers['content-type'] as string | undefined) ?? 'application/json',
      'x-internal-token': INTERNAL_TOKEN,
    };
    const requestId = req.headers['x-request-id'];
    if (typeof requestId === 'string') {
      headers['x-request-id'] = requestId;
    }
    const result = await this.proxy.forward({
      method: req.method as import('axios').Method,
      targetUrl: target,
      path: relative,
      query: (req.query as Record<string, unknown>) ?? {},
      body: req.body,
      headers,
    });
    await res.status(result.status).send(result.data);
  }
}
