import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty() userId!: string;
  @ApiProperty() nickname!: string;
  @ApiProperty() avatarUrl!: string;
  @ApiProperty({ enum: ['user', 'escort', 'operator', 'admin'] }) role!: string;
}
