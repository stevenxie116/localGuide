import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type RefundRecordGender = 'male' | 'female' | 'unknown';
export type RefundRecordOrderType = 'service_order' | 'activity_order' | 'merchant_order';
export type RefundRecordType = 'user_cancel' | 'service_exception' | 'merchant_refund';
export type RefundRecordStatus = 'processing' | 'success' | 'failed';

export type RefundRecordUser = {
  userId?: string;
  nickname: string;
  avatar: string;
  gender: RefundRecordGender;
};

export type RefundRecordLog = {
  flowNo: string;
  refundAmount: number;
  refundStatus: RefundRecordStatus;
  recordedAt: string;
  operatorName: string;
};

export type RefundRecordDocument = HydratedDocument<RefundRecord>;

@Schema({ collection: 'refund_records' })
export class RefundRecord {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  refundRecordId!: string;

  @Prop({ type: String, required: true, index: true })
  refundNo!: string;

  @Prop({ type: String, required: true, index: true })
  sourceOrderNo!: string;

  @Prop({
    type: {
      userId: { type: String, default: '' },
      nickname: { type: String, required: true, index: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
    },
    required: true,
  })
  user!: RefundRecordUser;

  @Prop({ type: Number, default: 0 })
  refundAmount!: number;

  @Prop({
    type: String,
    enum: ['service_order', 'activity_order', 'merchant_order'],
    required: true,
    index: true,
  })
  orderType!: RefundRecordOrderType;

  @Prop({
    type: String,
    enum: ['user_cancel', 'service_exception', 'merchant_refund'],
    required: true,
  })
  refundType!: RefundRecordType;

  @Prop({ type: String, enum: ['processing', 'success', 'failed'], required: true, index: true })
  refundStatus!: RefundRecordStatus;

  @Prop({ type: String, default: '' })
  refundReason!: string;

  @Prop({ type: String, required: true, index: true })
  recordedAt!: string;

  @Prop({ type: [Object], default: [] })
  logs!: RefundRecordLog[];

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const RefundRecordSchema = SchemaFactory.createForClass(RefundRecord);

RefundRecordSchema.index({ refundStatus: 1, recordedAt: -1 });
