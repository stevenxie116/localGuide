import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AdminWithdrawalAccountsService } from './admin-withdrawal-accounts.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-withdrawal-accounts')
@Controller('admin/finance/withdrawal-accounts')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminWithdrawalAccountsController {
  constructor(private readonly withdrawalAccounts: AdminWithdrawalAccountsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin withdrawal account list' })
  @ApiResponse({ status: 200, description: 'Withdrawal account list' })
  list(
    @Req() req: AdminRequest,
    @Query('accountType') accountType?: string,
    @Query('accountNo') accountNo?: string,
    @Query('phone') phone?: string,
  ) {
    return this.withdrawalAccounts.list(
      {
        accountNo,
        accountType,
        phone,
      },
      requireAdminUser(req),
    );
  }

  @Patch(':withdrawalAccountId')
  @ApiOperation({ summary: 'Update withdrawal account' })
  @ApiResponse({ status: 200, description: 'Updated withdrawal account' })
  update(
    @Req() req: AdminRequest,
    @Param('withdrawalAccountId') withdrawalAccountId: string,
    @Body() body: unknown,
  ) {
    return this.withdrawalAccounts.update(withdrawalAccountId, body, requireAdminUser(req));
  }

  @Delete(':withdrawalAccountId')
  @ApiOperation({ summary: 'Delete withdrawal account' })
  @ApiResponse({ status: 200, description: 'Deleted withdrawal account' })
  delete(@Req() req: AdminRequest, @Param('withdrawalAccountId') withdrawalAccountId: string) {
    return this.withdrawalAccounts.delete(withdrawalAccountId, requireAdminUser(req));
  }
}
