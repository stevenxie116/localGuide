import { BusinessException, ErrorCodes } from '@helpplay/exceptions';
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

import { AuthRole } from './auth.types';

@Injectable()
export class HeaderUserGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context
      .switchToHttp()
      .getRequest<{ headers?: Record<string, string>; user?: unknown }>();
    const userId = req?.headers?.['x-user-id'];
    const role = req?.headers?.['x-user-role'];
    if (typeof userId !== 'string' || typeof role !== 'string') {
      throw new BusinessException(ErrorCodes.COMMON.UNAUTHORIZED);
    }
    req.user = { userId, role: role as AuthRole };
    return true;
  }
}
