import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

/* ---------- 枚举 & 嵌入类型 ---------- */

export type EscortGender = 'male' | 'female';

export type EscortBoundUser = {
  userId: string;
  nickname: string;
  avatar: string;
  gender: EscortGender;
};

export type EscortDocument = HydratedDocument<Escort>;

@Schema({ collection: 'escorts' })
export class Escort {
  _id?: Types.ObjectId;

  /* ---- 基础信息 ---- */

  @Prop({ type: String, required: true, unique: true, index: true })
  escortId!: string;

  /** 绑定用户（必填） */
  @Prop({
    type: {
      userId: { type: String, required: true },
      nickname: { type: String, default: '' },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female'], default: 'female' },
    },
    required: true,
  })
  boundUser!: EscortBoundUser;

  /** 达人头像 */
  @Prop({ type: String, default: '' })
  avatar!: string;

  /** 达人昵称 */
  @Prop({ type: String, default: '', index: true })
  nickname!: string;

  /** 登录密码（密文存储提示） */
  @Prop({ type: String, default: '' })
  passwordHint!: string;

  /** 达人等级 */
  @Prop({ type: String, default: 'V1', index: true })
  level!: string;

  /** 达人分组 */
  @Prop({ type: String, default: '' })
  groupName!: string;

  /** 服务城市 */
  @Prop({ type: String, default: '', index: true })
  serviceCity!: string;

  /** 服务省份 */
  @Prop({ type: String, default: '' })
  serviceProvince!: string;

  /** 联系方式（手机号） */
  @Prop({ type: String, required: true, index: true })
  phone!: string;

  /** 性别 */
  @Prop({ type: String, enum: ['male', 'female'], required: true })
  gender!: EscortGender;

  /** 达人生活照 URL 列表 */
  @Prop({ type: [String], default: [] })
  lifePhotos!: string[];

  /** 视频封面 URL */
  @Prop({ type: String, default: '' })
  coverVideoUrl!: string;

  /** 达人视频 URL 列表 */
  @Prop({ type: [String], default: [] })
  talentVideos!: string[];

  /* ---- 认证信息 ---- */

  /** 真实姓名 */
  @Prop({ type: String, default: '' })
  realName!: string;

  /** 身份证号 */
  @Prop({ type: String, default: '' })
  idCardNo!: string;

  /** 身份证人像面 */
  @Prop({ type: String, default: '' })
  idCardPortraitImage!: string;

  /** 身份证国徽面 */
  @Prop({ type: String, default: '' })
  idCardEmblemImage!: string;

  /** 出生日期 (YYYY-MM-DD) */
  @Prop({ type: String, default: '' })
  birthDate!: string;

  /** 身高 (cm) */
  @Prop({ type: Number, default: 0 })
  height!: number;

  /** 体重 (kg) */
  @Prop({ type: Number, default: 0 })
  weight!: number;

  /** 达人标签（多选，逗号分隔或数组） */
  @Prop({ type: [String], default: [] })
  tags!: string[];

  /** 学历 */
  @Prop({ type: String, default: '' })
  education!: string;

  /** 资质证书简介 */
  @Prop({ type: String, default: '' })
  qualificationCertificate!: string;

  /* ---- 服务信息 ---- */

  /** 接单状态 */
  @Prop({ type: Boolean, default: true })
  receivingOpen!: boolean;

  /** 上班时间 HH:mm */
  @Prop({ type: String, default: '09:00' })
  workStartTime!: string;

  /** 下班时间 HH:mm */
  @Prop({ type: String, default: '18:00' })
  workEndTime!: string;

  /** 已绑定服务 ID 列表 */
  @Prop({ type: [String], default: [] })
  boundServiceIds!: string[];

  /* ---- 高级设置 ---- */

  /** 排序值（越大越靠前） */
  @Prop({ type: Number, default: 0 })
  sort!: number;

  /** 虚拟单量 */
  @Prop({ type: Number, default: 0 })
  virtualOrderCount!: number;

  /** 微信号 */
  @Prop({ type: String, default: '' })
  wechatId!: string;

  /** 微信解锁价格 */
  @Prop({ type: Number, default: 0 })
  wechatUnlockPrice!: number;

  /** 绑定上级代理 ID */
  @Prop({ type: String, default: '', index: true })
  agencyId!: string;

  /** 绑定上级代理名称（冗余快照） */
  @Prop({ type: String, default: '' })
  agencyName!: string;

  /** 绑定上级分销 ID */
  @Prop({ type: String, default: '', index: true })
  distributorId!: string;

  /** 绑定上级分销名称（冗余快照） */
  @Prop({ type: String, default: '' })
  distributorName!: string;

  /* ---- 状态 & 统计 ---- */

  /** 审核状态 */
  @Prop({
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
    index: true,
  })
  reviewStatus!: 'pending' | 'approved' | 'rejected';

  /** 账户状态 */
  @Prop({
    type: String,
    enum: ['active', 'disabled'],
    default: 'active',
    index: true,
  })
  accountStatus!: 'active' | 'disabled';

  /** 在线状态 */
  @Prop({
    type: String,
    enum: ['online', 'offline'],
    default: 'offline',
  })
  onlineStatus!: 'online' | 'offline';

  /** 是否推荐 */
  @Prop({ type: Boolean, default: false })
  recommended!: boolean;

  /** 评分 */
  @Prop({ type: Number, default: 0 })
  rating!: number;

  /** 佣金余额 */
  @Prop({ type: Number, default: 0 })
  commissionBalance!: number;

  /** 总订单数 */
  @Prop({ type: Number, default: 0 })
  totalOrderCount!: number;

  /** 总收入 */
  @Prop({ type: Number, default: 0 })
  totalIncome!: number;

  /* ---- 时间戳 ---- */

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const EscortSchema = SchemaFactory.createForClass(Escort);

EscortSchema.index({ nickname: 1, phone: 1 });
EscortSchema.index({ serviceCity: 1, accountStatus: 1, reviewStatus: 1 });
EscortSchema.index({ agencyId: 1, distributorId: 1 });
