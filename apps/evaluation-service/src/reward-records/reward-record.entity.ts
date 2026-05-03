import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type RewardRecordGender = 'male' | 'female' | 'unknown';
export type RewardRecordType = 'order_reward';
export type RewardPaymentMethod = 'balance' | 'wechat' | 'alipay';

export type RewardRecordUser = {
  userId?: string;
  nickname: string;
  avatar: string;
  gender: RewardRecordGender;
  phone: string;
};

export type RewardRecordEscort = {
  escortId?: string;
  nickname: string;
  avatar: string;
  gender: RewardRecordGender;
  age?: number;
};

export type RewardRecordDocument = HydratedDocument<RewardRecord>;

@Schema({ collection: 'reward_records' })
export class RewardRecord {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  rewardRecordId!: string;

  @Prop({ type: String, enum: ['order_reward'], required: true, index: true })
  rewardType!: RewardRecordType;

  @Prop({ type: String, required: true })
  rewardTypeLabel!: string;

  @Prop({ type: String, required: true, index: true })
  sourceOrderId!: string;

  @Prop({ type: String, required: true, index: true })
  sourceOrderNo!: string;

  @Prop({
    type: {
      userId: { type: String, default: '' },
      nickname: { type: String, required: true, index: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
      phone: { type: String, default: '' },
    },
    required: true,
  })
  user!: RewardRecordUser;

  @Prop({
    type: {
      escortId: { type: String, default: '' },
      nickname: { type: String, required: true, index: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
      age: { type: Number, default: 0 },
    },
    required: true,
  })
  escort!: RewardRecordEscort;

  @Prop({ type: Number, required: true })
  rewardAmount!: number;

  @Prop({ type: String, enum: ['balance', 'wechat', 'alipay'], required: true })
  paymentMethod!: RewardPaymentMethod;

  @Prop({ type: Number, required: true })
  escortIncome!: number;

  @Prop({ type: Number, default: 0 })
  escortAgentRate!: number;

  @Prop({ type: Number, default: 0 })
  escortAgentIncome!: number;

  @Prop({ type: Number, default: 0 })
  userAgentRate!: number;

  @Prop({ type: Number, default: 0 })
  userAgentIncome!: number;

  @Prop({ type: Number, default: 0 })
  platformRate!: number;

  @Prop({ type: Number, default: 0 })
  platformIncome!: number;

  @Prop({ type: String, default: '' })
  thirdPartyTradeNo!: string;

  @Prop({ type: String, required: true, index: true })
  rewardedAt!: string;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const RewardRecordSchema = SchemaFactory.createForClass(RewardRecord);

RewardRecordSchema.index({ sourceOrderNo: 1, rewardedAt: -1 });
RewardRecordSchema.index({ 'user.nickname': 1, 'escort.nickname': 1 });
