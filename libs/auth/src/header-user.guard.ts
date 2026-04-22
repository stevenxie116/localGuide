import { BusinessException, ErrorCodes } from '@helpplay/exceptions';
import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';

import { AuthRole } from './auth.types';

export const DOWNSTREAM_AUTH_OPTIONS = Symbol('DOWNSTREAM_AUTH_OPTIONS');

export interface DownstreamAuthOptions {
  internalToken: string;
}

@Injectable()
export class HeaderUserGuard implements CanActivate {
  constructor(@Inject(DOWNSTREAM_AUTH_OPTIONS) private readonly options: DownstreamAuthOptions) {}

  canActivate(context: ExecutionContext): boolean {
    const req: { headers?: Record<string, unknown>; user?: unknown } = context
      .switchToHttp()
      .getRequest();
    const internalToken = req?.headers?.['x-internal-token'];
    if (
      typeof internalToken !== 'string' ||
      internalToken.length === 0 ||
      internalToken !== this.options.internalToken
    ) {
      throw new BusinessException(ErrorCodes.COMMON.UNAUTHORIZED);
    }
    const userId = req?.headers?.['x-user-id'];
    const role = req?.headers?.['x-user-role'];
    if (typeof userId !== 'string' || typeof role !== 'string') {
      throw new BusinessException(ErrorCodes.COMMON.UNAUTHORIZED);
    }
    req.user = { userId, role: role as AuthRole };
    return true;
  }
}
