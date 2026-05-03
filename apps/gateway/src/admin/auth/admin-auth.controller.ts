import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AdminAuthService } from './admin-auth.service';
import { AdminLoginRequestDto } from './dto/admin-login.request.dto';
import { AdminLoginResponseDto } from './dto/admin-login.response.dto';

@ApiTags('admin-auth')
@Controller('admin/auth')
export class AdminAuthController {
  constructor(private readonly authService: AdminAuthService) {}

  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Admin login' })
  @ApiResponse({ status: 200, type: AdminLoginResponseDto })
  login(@Body() body: AdminLoginRequestDto): AdminLoginResponseDto {
    return this.authService.login(body.username, body.password);
  }
}
