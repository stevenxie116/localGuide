import { AuthUser, JwtAuthGuard } from '@helpplay/auth';
import { All, Controller, Inject, Req, Res, UseGuards } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { FastifyReply, FastifyRequest } from 'fastify';

import { ProxyService } from './proxy.service';
import {
  COMMON_SERVICE_URL_PROVIDER,
  DATA_ANALYSIS_SERVICE_URL_PROVIDER,
  EMERGENCY_SERVICE_URL_PROVIDER,
  ESCORT_SERVICE_URL_PROVIDER,
  EVALUATION_SERVICE_URL_PROVIDER,
  INTERNAL_TOKEN_PROVIDER,
  ORDER_SERVICE_URL_PROVIDER,
  PAYMENT_SERVICE_URL_PROVIDER,
  SERVICE_BOOKING_SERVICE_URL_PROVIDER,
  USER_SERVICE_URL_PROVIDER,
} from './proxy.tokens';

type FastifyRequestWithUser = FastifyRequest & { user?: AuthUser };

@ApiExcludeController()
@Controller()
export class ProxyController {
  constructor(
    private readonly proxy: ProxyService,
    @Inject(INTERNAL_TOKEN_PROVIDER) private readonly internalToken: string,
    @Inject(USER_SERVICE_URL_PROVIDER) private readonly userServiceUrl: string,
    @Inject(ESCORT_SERVICE_URL_PROVIDER) private readonly escortServiceUrl: string,
    @Inject(SERVICE_BOOKING_SERVICE_URL_PROVIDER)
    private readonly serviceBookingServiceUrl: string,
    @Inject(ORDER_SERVICE_URL_PROVIDER) private readonly orderServiceUrl: string,
    @Inject(PAYMENT_SERVICE_URL_PROVIDER) private readonly paymentServiceUrl: string,
    @Inject(EMERGENCY_SERVICE_URL_PROVIDER) private readonly emergencyServiceUrl: string,
    @Inject(EVALUATION_SERVICE_URL_PROVIDER) private readonly evaluationServiceUrl: string,
    @Inject(DATA_ANALYSIS_SERVICE_URL_PROVIDER) private readonly dataAnalysisServiceUrl: string,
    @Inject(COMMON_SERVICE_URL_PROVIDER) private readonly commonServiceUrl: string,
  ) {}

  private async forwardToService(
    serviceUrl: string,
    servicePrefix: string,
    req: FastifyRequestWithUser,
    res: FastifyReply,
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
    const url: string = req.url;
    const relative = url.replace(new RegExp(`^/api/${servicePrefix}`), '');
    const headers: Record<string, string> = {
      'content-type': (req.headers['content-type'] as string | undefined) ?? 'application/json',
      // TraceIdMiddleware 已保证 x-request-id 字段必然存在
      'x-request-id': req.headers['x-request-id'] as string,
      'x-user-id': req.user.userId,
      'x-user-role': req.user.role,
      'x-internal-token': this.internalToken,
    };
    const result = await this.proxy.forward({
      method: req.method as import('axios').Method,
      targetUrl: serviceUrl,
      path: relative,
      query: (req.query as Record<string, unknown>) ?? {},
      body: req.body,
      headers,
    });
    await res.status(result.status).send(result.data);
  }

  @All('api/user-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyUserService(
    @Req() req: FastifyRequestWithUser,
    @Res() res: FastifyReply,
  ): Promise<void> {
    return this.forwardToService(this.userServiceUrl, 'user-service', req, res);
  }

  @All('api/escort-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyEscortService(
    @Req() req: FastifyRequestWithUser,
    @Res() res: FastifyReply,
  ): Promise<void> {
    return this.forwardToService(this.escortServiceUrl, 'escort-service', req, res);
  }

  @All('api/service-booking-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyServiceBookingService(
    @Req() req: FastifyRequestWithUser,
    @Res() res: FastifyReply,
  ): Promise<void> {
    return this.forwardToService(
      this.serviceBookingServiceUrl,
      'service-booking-service',
      req,
      res,
    );
  }

  @All('api/order-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyOrderService(
    @Req() req: FastifyRequestWithUser,
    @Res() res: FastifyReply,
  ): Promise<void> {
    return this.forwardToService(this.orderServiceUrl, 'order-service', req, res);
  }

  @All('api/payment-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyPaymentService(
    @Req() req: FastifyRequestWithUser,
    @Res() res: FastifyReply,
  ): Promise<void> {
    return this.forwardToService(this.paymentServiceUrl, 'payment-service', req, res);
  }

  @All('api/emergency-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyEmergencyService(
    @Req() req: FastifyRequestWithUser,
    @Res() res: FastifyReply,
  ): Promise<void> {
    return this.forwardToService(this.emergencyServiceUrl, 'emergency-service', req, res);
  }

  @All('api/evaluation-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyEvaluationService(
    @Req() req: FastifyRequestWithUser,
    @Res() res: FastifyReply,
  ): Promise<void> {
    return this.forwardToService(this.evaluationServiceUrl, 'evaluation-service', req, res);
  }

  @All('api/data-analysis-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyDataAnalysisService(
    @Req() req: FastifyRequestWithUser,
    @Res() res: FastifyReply,
  ): Promise<void> {
    return this.forwardToService(this.dataAnalysisServiceUrl, 'data-analysis-service', req, res);
  }

  @All('api/common-service/*')
  @UseGuards(JwtAuthGuard)
  async proxyCommonService(
    @Req() req: FastifyRequestWithUser,
    @Res() res: FastifyReply,
  ): Promise<void> {
    return this.forwardToService(this.commonServiceUrl, 'common-service', req, res);
  }

  @All('auth/*')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async proxyAuth(@Req() req: FastifyRequest, @Res() res: FastifyReply): Promise<void> {
    const target = this.userServiceUrl;
    const url: string = req.url;
    const relative = url.replace(/^\/auth/, '/users');
    const headers: Record<string, string> = {
      'content-type': (req.headers['content-type'] as string | undefined) ?? 'application/json',
      'x-internal-token': this.internalToken,
      // TraceIdMiddleware 已保证 x-request-id 字段必然存在
      'x-request-id': req.headers['x-request-id'] as string,
    };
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
