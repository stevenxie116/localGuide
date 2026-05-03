import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type MerchantLedgerPaymentMethod = 'balance' | 'wechat' | 'alipay';
export type MerchantLedgerDirection = 'income' | 'expense';
export type MerchantLedgerSceneType = 'user_order' | 'merchant_withdrawal';

export type MerchantLedgerMerchant = {
  merchantId?: string;
  shopName: string;
  avatar: string;
  phone: string;
};

export type MerchantLedgerRecordDocument = HydratedDocument<MerchantLedgerRecord>;

@Schema({ collection: 'merchant_ledger_records' })
export class MerchantLedgerRecord {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  ledgerRecordId!: string;

  @Prop({
    type: {
      merchantId: { type: String, default: '' },
      shopName: { type: String, required: true, index: true },
      avatar: { type: String, default: '' },
      phone: { type: String, required: true, index: true },
    },
    required: true,
  })
  merchant!: MerchantLedgerMerchant;

  @Prop({ type: String, enum: ['balance', 'wechat', 'alipay'], required: true, index: true })
  paymentMethod!: MerchantLedgerPaymentMethod;

  @Prop({ type: String, enum: ['income', 'expense'], required: true, index: true })
  direction!: MerchantLedgerDirection;

  @Prop({ type: Number, default: 0 })
  amount!: number;

  @Prop({ type: Number, default: 0 })
  balanceAfter!: number;

  @Prop({ type: String, enum: ['user_order', 'merchant_withdrawal'], required: true, index: true })
  sceneType!: MerchantLedgerSceneType;

  @Prop({ type: String, default: '' })
  remark!: string;

  @Prop({ type: String, required: true, index: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const MerchantLedgerRecordSchema = SchemaFactory.createForClass(MerchantLedgerRecord);

MerchantLedgerRecordSchema.index({ paymentMethod: 1, direction: 1, createdAt: -1 });
