import { DynamicModule, Global, Module } from '@nestjs/common';

import {
  DownstreamAuthOptions,
  DOWNSTREAM_AUTH_OPTIONS,
  HeaderUserGuard,
} from './header-user.guard';
import { JwtAuthGuard } from './jwt-auth.guard';
import { AppJwtService, JWT_OPTIONS, JwtOptions } from './jwt.service';
import { RolesGuard } from './roles.guard';

@Global()
@Module({})
export class AuthModule {
  static forGateway(options: JwtOptions): DynamicModule {
    return {
      module: AuthModule,
      providers: [
        { provide: JWT_OPTIONS, useValue: options },
        AppJwtService,
        JwtAuthGuard,
        RolesGuard,
      ],
      exports: [JWT_OPTIONS, AppJwtService, JwtAuthGuard, RolesGuard],
    };
  }

  static forDownstream(options: DownstreamAuthOptions): DynamicModule {
    return {
      module: AuthModule,
      providers: [
        { provide: DOWNSTREAM_AUTH_OPTIONS, useValue: options },
        HeaderUserGuard,
        RolesGuard,
      ],
      exports: [DOWNSTREAM_AUTH_OPTIONS, HeaderUserGuard, RolesGuard],
    };
  }
}
