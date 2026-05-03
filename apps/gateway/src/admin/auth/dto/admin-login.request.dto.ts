import { IsString, MinLength } from 'class-validator';

export class AdminLoginRequestDto {
  @IsString()
  @MinLength(1)
  username!: string;

  @IsString()
  @MinLength(1)
  password!: string;
}
