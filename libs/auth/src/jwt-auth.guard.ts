import { BusinessException, ErrorCodes } from '@helpplay/exceptions';
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

import { AppJwtService } from './jwt.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: AppJwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context
      .switchToHttp()
      .getRequest<{ headers?: Record<string, string>; user?: unknown }>();
    const header = req?.headers?.['authorization'];
    if (!header || !header.startsWith('Bearer ')) {
      throw new BusinessException(ErrorCodes.COMMON.UNAUTHORIZED);
    }
    const token = header.slice('Bearer '.length);
    try {
      const payload = this.jwt.verify(token);
      req.user = { userId: payload.userId, role: payload.role };
      if (req.headers) {
        req.headers['x-user-id'] = payload.userId;
        req.headers['x-user-role'] = payload.role;
      }
      return true;
    } catch (err: unknown) {
      const name = (err as { name?: string })?.name;
      if (name === 'TokenExpiredError') {
        throw new BusinessException(ErrorCodes.USER.AUTH.TOKEN_EXPIRED);
      }
      throw new BusinessException(ErrorCodes.USER.AUTH.TOKEN_INVALID);
    }
  }
}
