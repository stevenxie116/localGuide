import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PlatformLedgerGender = 'male' | 'female' | 'unknown';
export type PlatformLedgerRole = 'user' | 'escort' | 'merchant' | 'distributor';
export type PlatformLedgerDirection = 'income' | 'expense';

export type PlatformLedgerOwner = {
  ownerId?: string;
  nickname: string;
  avatar: string;
  gender: PlatformLedgerGender;
};

export type PlatformLedgerRecordDocument = HydratedDocument<PlatformLedgerRecord>;

@Schema({ collection: 'platform_ledger_records' })
export class PlatformLedgerRecord {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  ledgerRecordId!: string;

  @Prop({
    type: String,
    enum: ['user', 'escort', 'merchant', 'distributor'],
    required: true,
    index: true,
  })
  role!: PlatformLedgerRole;

  @Prop({
    type: {
      ownerId: { type: String, default: '' },
      nickname: { type: String, required: true, index: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
    },
    required: true,
  })
  owner!: PlatformLedgerOwner;

  @Prop({ type: String, enum: ['income', 'expense'], required: true, index: true })
  direction!: PlatformLedgerDirection;

  @Prop({ type: Number, default: 0 })
  amount!: number;

  @Prop({ type: String, default: '' })
  remark!: string;

  @Prop({ type: String, default: '', index: true })
  orderNo!: string;

  @Prop({ type: String, required: true, index: true })
  recordedAt!: string;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const PlatformLedgerRecordSchema = SchemaFactory.createForClass(PlatformLedgerRecord);

PlatformLedgerRecordSchema.index({ role: 1, direction: 1, recordedAt: -1 });
