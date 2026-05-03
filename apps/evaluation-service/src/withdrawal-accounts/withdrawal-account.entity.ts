import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type WithdrawalAccountGender = 'male' | 'female' | 'unknown';
export type WithdrawalAccountRole = 'user' | 'escort' | 'merchant' | 'distributor';
export type WithdrawalAccountType = 'wechat' | 'alipay' | 'bank_card';

export type WithdrawalAccountOwner = {
  ownerId?: string;
  nickname: string;
  avatar: string;
  gender: WithdrawalAccountGender;
};

export type WithdrawalAccountDocument = HydratedDocument<WithdrawalAccount>;

@Schema({ collection: 'withdrawal_accounts' })
export class WithdrawalAccount {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  withdrawalAccountId!: string;

  @Prop({
    type: {
      ownerId: { type: String, default: '' },
      nickname: { type: String, required: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
    },
    required: true,
  })
  owner!: WithdrawalAccountOwner;

  @Prop({
    type: String,
    enum: ['user', 'escort', 'merchant', 'distributor'],
    required: true,
    index: true,
  })
  role!: WithdrawalAccountRole;

  @Prop({ type: String, enum: ['wechat', 'alipay', 'bank_card'], required: true, index: true })
  accountType!: WithdrawalAccountType;

  @Prop({ type: String, required: true, index: true })
  accountNo!: string;

  @Prop({ type: String, default: '' })
  accountName!: string;

  @Prop({ type: String, default: '' })
  bankName!: string;

  @Prop({ type: String, default: '' })
  bankBranch!: string;

  @Prop({ type: String, default: '' })
  qrCodeUrl!: string;

  @Prop({ type: String, default: '', index: true })
  phone!: string;

  @Prop({ type: String, default: '' })
  idCardNo!: string;

  @Prop({ type: String, required: true, index: true })
  updatedAt!: string;

  @Prop({ type: String, required: true })
  createdAt!: string;
}

export const WithdrawalAccountSchema = SchemaFactory.createForClass(WithdrawalAccount);

WithdrawalAccountSchema.index({ accountType: 1, updatedAt: -1 });
