import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type EscortLedgerGender = 'male' | 'female' | 'unknown';
export type EscortLedgerDirection = 'income' | 'expense';
export type EscortLedgerChangeType =
  | 'commission'
  | 'reward'
  | 'withdrawal'
  | 'penalty'
  | 'adjustment'
  | 'refund';

export type EscortLedgerEscort = {
  escortId?: string;
  nickname: string;
  avatar: string;
  gender: EscortLedgerGender;
  phone: string;
  level: string;
};

export type EscortLedgerRecordDocument = HydratedDocument<EscortLedgerRecord>;

@Schema({ collection: 'escort_ledger_records' })
export class EscortLedgerRecord {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  ledgerRecordId!: string;

  @Prop({
    type: {
      escortId: { type: String, default: '' },
      nickname: { type: String, required: true, index: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
      phone: { type: String, required: true, index: true },
      level: { type: String, default: '' },
    },
    required: true,
  })
  escort!: EscortLedgerEscort;

  @Prop({ type: String, enum: ['income', 'expense'], required: true, index: true })
  direction!: EscortLedgerDirection;

  @Prop({
    type: String,
    enum: ['commission', 'reward', 'withdrawal', 'penalty', 'adjustment', 'refund'],
    required: true,
    index: true,
  })
  changeType!: EscortLedgerChangeType;

  @Prop({ type: Number, default: 0 })
  changeAmount!: number;

  @Prop({ type: Number, default: 0 })
  balanceAfter!: number;

  @Prop({ type: String, default: '', index: true })
  sourceOrderNo!: string;

  @Prop({ type: String, default: '' })
  description!: string;

  @Prop({ type: String, required: true, index: true })
  recordedAt!: string;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const EscortLedgerRecordSchema = SchemaFactory.createForClass(EscortLedgerRecord);

EscortLedgerRecordSchema.index({ direction: 1, changeType: 1, recordedAt: -1 });
