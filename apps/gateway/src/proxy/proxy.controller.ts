import { AuthUser, JwtAuthGuard } from '@helpplay/auth';
import { All, Controller, Inject, Req, Res, UseGuards } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { FastifyReply, FastifyRequest } from 'fastify';

import { INTERNAL_TOKEN_PROVIDER } from './proxy.module';
import { ProxyService } from './proxy.service';

type FastifyRequestWithUser = FastifyRequest & { user?: AuthUser };

@ApiExcludeController()
@Controller()
export class ProxyController {
  constructor(
    private readonly proxy: ProxyService,
    @Inject(INTERNAL_TOKEN_PROVIDER) private readonly internalToken: string,
  ) {}

  @All('api/user-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyUserService(
    @Req() req: FastifyRequestWithUser,
    @Res() res: FastifyReply,
  ): Promise<void> {
    if (!req.user?.userId || !req.user?.role) {
      await res.status(401).send({
        code: 401,
        errorCode: 'COMMON.UNAUTHORIZED',
        message: '鉴权信息缺失',
        requestId: req.headers['x-request-id'],
        timestamp: Date.now(),
      });
      return;
    }

    const target = process.env.USER_SERVICE_URL ?? 'http://localhost:3010';
    const url: string = req.url;
    const relative = url.replace(/^\/api\/user-service/, '');
    const headers: Record<string, string> = {
      'content-type': (req.headers['content-type'] as string | undefined) ?? 'application/json',
      'x-user-id': req.user.userId,
      'x-user-role': req.user.role,
      'x-internal-token': this.internalToken,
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
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async proxyAuth(@Req() req: FastifyRequest, @Res() res: FastifyReply): Promise<void> {
    const target = process.env.USER_SERVICE_URL ?? 'http://localhost:3010';
    const url: string = req.url;
    const relative = url.replace(/^\/auth/, '/users');
    const headers: Record<string, string> = {
      'content-type': (req.headers['content-type'] as string | undefined) ?? 'application/json',
      'x-internal-token': this.internalToken,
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
