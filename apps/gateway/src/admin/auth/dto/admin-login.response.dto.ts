import { ApiProperty } from '@nestjs/swagger';

export class AdminLoginResponseDto {
  @ApiProperty()
  accessToken!: string;

  @ApiProperty({ enum: ['super_admin', 'operator'] })
  role!: 'super_admin' | 'operator';

  @ApiProperty()
  username!: string;
}
