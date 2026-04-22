import { DynamicModule, Global, Module } from '@nestjs/common';

import { HeaderUserGuard } from './header-user.guard';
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
      exports: [AppJwtService, JwtAuthGuard, RolesGuard],
    };
  }

  static forDownstream(): DynamicModule {
    return {
      module: AuthModule,
      providers: [HeaderUserGuard, RolesGuard],
      exports: [HeaderUserGuard, RolesGuard],
    };
  }
}
