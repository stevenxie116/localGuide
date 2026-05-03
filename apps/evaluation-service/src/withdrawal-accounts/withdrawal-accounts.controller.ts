import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Body, Controller, Delete, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { UpdateWithdrawalAccountRequestDto } from './dto/update-withdrawal-account.request.dto';
import { WithdrawalAccountQueryDto } from './dto/withdrawal-account-query.dto';
import { WithdrawalAccountsService } from './withdrawal-accounts.service';

@ApiTags('withdrawal-accounts')
@ApiBearerAuth('JWT')
@Controller('admin/finance/withdrawal-accounts')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class WithdrawalAccountsController {
  constructor(private readonly withdrawalAccounts: WithdrawalAccountsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin withdrawal account list' })
  @ApiResponse({ status: 200, description: 'Withdrawal account list' })
  list(@Query() query: WithdrawalAccountQueryDto) {
    return this.withdrawalAccounts.list(query);
  }

  @Patch(':withdrawalAccountId')
  @ApiOperation({ summary: 'Update withdrawal account' })
  @ApiResponse({ status: 200, description: 'Updated withdrawal account' })
  update(
    @Param('withdrawalAccountId') withdrawalAccountId: string,
    @Body() body: UpdateWithdrawalAccountRequestDto,
  ) {
    return this.withdrawalAccounts.update(withdrawalAccountId, body);
  }

  @Delete(':withdrawalAccountId')
  @ApiOperation({ summary: 'Delete withdrawal account' })
  @ApiResponse({ status: 200, description: 'Deleted withdrawal account' })
  delete(@Param('withdrawalAccountId') withdrawalAccountId: string) {
    return this.withdrawalAccounts.delete(withdrawalAccountId);
  }
}
