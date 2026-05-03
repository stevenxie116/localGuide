import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type RechargeGender = 'male' | 'female' | 'unknown';
export type RechargePaymentMethod = 'wechat' | 'alipay' | 'balance';
export type RechargePaymentStatus = 'unpaid' | 'paid' | 'closed';

export type RechargeRecordUser = {
  userId?: string;
  nickname: string;
  avatar: string;
  gender: RechargeGender;
};

export type RechargeRecordDocument = HydratedDocument<RechargeRecord>;

@Schema({ collection: 'recharge_records' })
export class RechargeRecord {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  rechargeRecordId!: string;

  @Prop({
    type: {
      userId: { type: String, default: '' },
      nickname: { type: String, required: true, index: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
    },
    required: true,
  })
  user!: RechargeRecordUser;

  @Prop({ type: String, required: true, index: true })
  rechargeNo!: string;

  @Prop({ type: Number, default: 0 })
  rechargeAmount!: number;

  @Prop({ type: Number, default: 0 })
  giftAmount!: number;

  @Prop({ type: String, enum: ['wechat', 'alipay', 'balance'], required: true, index: true })
  paymentMethod!: RechargePaymentMethod;

  @Prop({ type: String, enum: ['unpaid', 'paid', 'closed'], required: true, index: true })
  paymentStatus!: RechargePaymentStatus;

  @Prop({ type: String, default: '' })
  packageName!: string;

  @Prop({ type: String, default: '' })
  systemRemark!: string;

  @Prop({ type: String, required: true, index: true })
  submittedAt!: string;

  @Prop({ type: String, default: '' })
  paidAt!: string;

  @Prop({ type: String, default: '' })
  thirdPartyTradeNo!: string;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const RechargeRecordSchema = SchemaFactory.createForClass(RechargeRecord);

RechargeRecordSchema.index({ submittedAt: -1, paymentStatus: 1 });
