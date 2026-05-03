import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateEscortRequestDto {
  /* ---- 基础信息（必填项标 @IsString，选填标 @IsOptional） ---- */

  @ApiProperty({ description: '绑定用户ID（必填）' })
  @IsString()
  boundUserId!: string;

  @ApiPropertyOptional({ description: '达人头像 URL' })
  @IsString()
  @IsOptional()
  avatar?: string;

  @ApiPropertyOptional({ description: '达人昵称' })
  @IsString()
  @IsOptional()
  nickname?: string;

  @ApiPropertyOptional({ description: '登录密码提示' })
  @IsString()
  @IsOptional()
  password?: string;

  @ApiProperty({ description: '达人等级', example: 'V1' })
  @IsString()
  level!: string;

  @ApiProperty({ description: '达人分组' })
  @IsString()
  groupName!: string;

  @ApiProperty({ description: '服务城市' })
  @IsString()
  city!: string;

  @ApiPropertyOptional({ description: '服务省份' })
  @IsString()
  @IsOptional()
  province?: string;

  @ApiProperty({ description: '联系方式（手机号）' })
  @IsString()
  phone!: string;

  @ApiProperty({ description: '性别', enum: ['male', 'female'] })
  @IsEnum(['male', 'female'])
  gender!: 'male' | 'female';

  @ApiPropertyOptional({ description: '达人生活照 URL 列表', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  lifePhotos?: string[];

  @ApiPropertyOptional({ description: '视频封面 URL' })
  @IsString()
  @IsOptional()
  coverVideoUrl?: string;

  @ApiPropertyOptional({ description: '达人视频 URL 列表', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  talentVideos?: string[];

  /* ---- 认证信息 ---- */

  @ApiPropertyOptional({ description: '真实姓名' })
  @IsString()
  @IsOptional()
  realName?: string;

  @ApiPropertyOptional({ description: '身份证号' })
  @IsString()
  @IsOptional()
  idCardNo?: string;

  @ApiPropertyOptional({ description: '身份证人像面 URL' })
  @IsString()
  @IsOptional()
  idCardPortraitImage?: string;

  @ApiPropertyOptional({ description: '身份证国徽面 URL' })
  @IsString()
  @IsOptional()
  idCardEmblemImage?: string;

  @ApiPropertyOptional({ description: '出生日期 (YYYY-MM-DD)' })
  @IsString()
  @IsOptional()
  birthDate?: string;

  @ApiPropertyOptional({ description: '身高 (cm)', type: Number })
  @IsNumber()
  @Min(0)
  @Max(300)
  @IsOptional()
  height?: number;

  @ApiPropertyOptional({ description: '体重 (kg)', type: Number })
  @IsNumber()
  @Min(0)
  @Max(500)
  @IsOptional()
  weight?: number;

  @ApiPropertyOptional({ description: '达人标签', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @ApiPropertyOptional({ description: '学历' })
  @IsString()
  @IsOptional()
  education?: string;

  @ApiPropertyOptional({ description: '资质证书简介' })
  @IsString()
  @IsOptional()
  qualificationCertificate?: string;

  /* ---- 服务信息 ---- */

  @ApiPropertyOptional({ description: '接单状态开关' })
  @IsBoolean()
  @IsOptional()
  receivingOpen?: boolean;

  @ApiPropertyOptional({ description: '上班时间 HH:mm' })
  @IsString()
  @IsOptional()
  workStartTime?: string;

  @ApiPropertyOptional({ description: '下班时间 HH:mm' })
  @IsString()
  @IsOptional()
  workEndTime?: string;

  @ApiPropertyOptional({ description: '已绑定服务 ID 列表', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  boundServiceIds?: string[];

  /* ---- 高级设置 ---- */

  @ApiPropertyOptional({ description: '排序值', type: Number })
  @IsNumber()
  @IsOptional()
  sort?: number;

  @ApiPropertyOptional({ description: '虚拟单量', type: Number })
  @IsNumber()
  @Min(0)
  @IsOptional()
  virtualOrderCount?: number;

  @ApiPropertyOptional({ description: '微信号' })
  @IsString()
  @IsOptional()
  wechatId?: string;

  @ApiPropertyOptional({ description: '微信解锁价格', type: Number })
  @IsNumber()
  @Min(0)
  @IsOptional()
  wechatUnlockPrice?: number;

  @ApiPropertyOptional({ description: '绑定上级代理 ID' })
  @IsString()
  @IsOptional()
  agencyId?: string;

  @ApiPropertyOptional({ description: '绑定上级分销 ID' })
  @IsString()
  @IsOptional()
  distributorId?: string;
}
