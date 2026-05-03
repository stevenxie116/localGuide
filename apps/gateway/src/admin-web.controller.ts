import { Controller, Get, Res } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import type { FastifyReply } from 'fastify';

@ApiExcludeController()
@Controller()
export class AdminWebController {
  @Get([
    'login',
    'dashboard',
    'dashboard/business',
    'services/list',
    'services/create',
    'services/:serviceId/edit',
    'services/categories',
    'users',
    'users/:userId',
    'escorts',
    'escorts/:escortId',
    'activities/list',
    'activities/categories',
    'orders',
    'orders/activity',
    'orders/:orderId',
    'marketing',
    'merchants',
    'merchants/categories',
    'merchants/group-deals',
    'merchants/order-reviews',
    'analytics',
    'audit',
    'support',
    'quality/reviews',
    'quality/complaints',
    'system/config-overview',
    'system/service-configs',
    'system/dictionaries',
    'system/message-templates',
    'system/accounts',
  ])
  adminApp(@Res() reply: FastifyReply): void {
    reply.type('text/html; charset=utf-8').sendFile('index.html');
  }
}
