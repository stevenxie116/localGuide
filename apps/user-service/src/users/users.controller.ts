import { AppJwtService, AuthUser, CurrentUser, HeaderUserGuard } from '@helpplay/auth';
import { BusinessException, ErrorCodes } from '@helpplay/exceptions';
import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AuthResponseDto } from './dto/auth.response.dto';
import { UserResponseDto } from './dto/user.response.dto';
import { WechatLoginRequestDto } from './dto/wechat-login.request.dto';
import { UsersService } from './users.service';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: AppJwtService,
  ) {}

  @Post('login/wechat')
  @ApiOperation({ summary: '微信小程序 code2session 登录 / 自动注册' })
  @ApiResponse({ status: 200, type: AuthResponseDto })
  async wechatLogin(@Body() body: WechatLoginRequestDto): Promise<AuthResponseDto> {
    const user = await this.users.loginByWechat(body.code);
    const userId = String(user._id);
    const role = user.role;
    return {
      accessToken: this.jwt.signAccess({ userId, role }),
      refreshToken: this.jwt.signRefresh({ userId, role }),
      userId,
      role,
    };
  }

  @Get('me')
  @UseGuards(HeaderUserGuard)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: '获取当前用户 profile（网关已注入 x-user-id）' })
  @ApiResponse({ status: 200, type: UserResponseDto })
  async me(@CurrentUser() current: AuthUser | undefined): Promise<UserResponseDto> {
    if (!current) throw new BusinessException(ErrorCodes.COMMON.UNAUTHORIZED);
    const u = await this.users.getProfile(current.userId);
    return {
      userId: String(u._id),
      nickname: u.nickname,
      avatarUrl: u.avatarUrl,
      role: u.role,
    };
  }
}
