import { Inject, Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

import { AuthUser, JwtPayload } from './auth.types';

export const JWT_OPTIONS = Symbol('JWT_OPTIONS');

export interface JwtOptions {
  secret: string;
  accessTtl: string; // e.g. '2h'
  refreshTtl: string; // e.g. '7d'
}

@Injectable()
export class AppJwtService {
  constructor(@Inject(JWT_OPTIONS) private readonly options: JwtOptions) {}

  signAccess(user: AuthUser): string {
    return jwt.sign({ userId: user.userId, role: user.role }, this.options.secret, {
      expiresIn: this.options.accessTtl as jwt.SignOptions['expiresIn'],
    });
  }

  signRefresh(user: AuthUser): string {
    return jwt.sign(
      { userId: user.userId, role: user.role, type: 'refresh' },
      this.options.secret,
      {
        expiresIn: this.options.refreshTtl as jwt.SignOptions['expiresIn'],
      },
    );
  }

  verify(token: string): JwtPayload {
    return jwt.verify(token, this.options.secret) as JwtPayload;
  }
}
