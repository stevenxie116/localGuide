import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsInt, IsString, Min } from 'class-validator';

export class CreateActivityRequestDto {
  @ApiProperty()
  @IsString()
  title!: string;

  @ApiProperty()
  @IsString()
  categoryId!: string;

  @ApiProperty()
  @IsString()
  categoryName!: string;

  @ApiProperty()
  @IsString()
  photoUrl!: string;

  @ApiProperty({ enum: ['not_started', 'in_progress', 'ended', 'cancelled'] })
  @IsIn(['not_started', 'in_progress', 'ended', 'cancelled'])
  status!: 'not_started' | 'in_progress' | 'ended' | 'cancelled';

  @ApiProperty()
  @IsString()
  location!: string;

  @ApiProperty({ enum: ['unlimited', 'limited', 'none'] })
  @IsIn(['unlimited', 'limited', 'none'])
  participationType!: 'unlimited' | 'limited' | 'none';

  @ApiProperty()
  @IsInt()
  @Min(0)
  maleLimit!: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  femaleLimit!: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  totalLimit!: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  registeredTotal!: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  registeredFemale!: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  registeredMale!: number;

  @ApiProperty({ enum: ['pending', 'approved', 'rejected'] })
  @IsIn(['pending', 'approved', 'rejected'])
  auditStatus!: 'pending' | 'approved' | 'rejected';

  @ApiProperty()
  @IsBoolean()
  displayStatus!: boolean;

  @ApiProperty()
  @IsString()
  activityDate!: string;

  @ApiProperty()
  @IsString()
  startTime!: string;

  @ApiProperty()
  @IsString()
  endTime!: string;

  @ApiProperty()
  @IsString()
  refundPolicy!: string;

  @ApiProperty()
  @IsString()
  userName!: string;

  @ApiProperty()
  @IsString()
  userAvatar!: string;
}
