import { AppJwtService, AuthRole } from '@helpplay/auth';
import { BusinessException, ErrorCodes } from '@helpplay/exceptions';
import { Injectable } from '@nestjs/common';

type AdminRole = Extract<AuthRole, 'admin' | 'operator'>;

type AdminAccount = {
  username: string;
  password: string;
  role: AdminRole;
};

function readAdminAccounts(): AdminAccount[] {
  return [
    {
      username: process.env.ADMIN_SUPER_USERNAME ?? 'admin',
      password: process.env.ADMIN_SUPER_PASSWORD ?? 'admin123',
      role: 'admin',
    },
    {
      username: process.env.ADMIN_OPERATOR_USERNAME ?? 'operator',
      password: process.env.ADMIN_OPERATOR_PASSWORD ?? 'operator123',
      role: 'operator',
    },
  ];
}

@Injectable()
export class AdminAuthService {
  constructor(private readonly jwt: AppJwtService) {}

  login(
    username: string,
    password: string,
  ): {
    accessToken: string;
    role: 'super_admin' | 'operator';
    username: string;
  } {
    const account = readAdminAccounts().find(
      (item) => item.username === username && item.password === password,
    );
    if (!account) {
      throw new BusinessException(ErrorCodes.COMMON.UNAUTHORIZED);
    }

    return {
      accessToken: this.jwt.signAccess({
        userId: account.username,
        role: account.role,
      }),
      role: account.role === 'admin' ? 'super_admin' : 'operator',
      username: account.username,
    };
  }
}
