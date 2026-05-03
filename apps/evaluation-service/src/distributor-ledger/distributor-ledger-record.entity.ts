import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type DistributorLedgerGender = 'male' | 'female' | 'unknown';
export type DistributorLedgerDirection = 'income' | 'expense';

export type DistributorLedgerDistributor = {
  distributorId?: string;
  nickname: string;
  avatar: string;
  gender: DistributorLedgerGender;
  phone: string;
};

export type DistributorLedgerRecordDocument = HydratedDocument<DistributorLedgerRecord>;

@Schema({ collection: 'distributor_ledger_records' })
export class DistributorLedgerRecord {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  ledgerRecordId!: string;

  @Prop({
    type: {
      distributorId: { type: String, default: '' },
      nickname: { type: String, required: true, index: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
      phone: { type: String, required: true, index: true },
    },
    required: true,
  })
  distributor!: DistributorLedgerDistributor;

  @Prop({ type: String, enum: ['income', 'expense'], required: true, index: true })
  direction!: DistributorLedgerDirection;

  @Prop({ type: Number, default: 0 })
  amount!: number;

  @Prop({ type: String, default: '' })
  description!: string;

  @Prop({ type: String, default: '', index: true })
  sourceOrderNo!: string;

  @Prop({ type: Number, default: 0 })
  sourceOrderAmount!: number;

  @Prop({ type: String, required: true, index: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const DistributorLedgerRecordSchema = SchemaFactory.createForClass(DistributorLedgerRecord);

DistributorLedgerRecordSchema.index({ direction: 1, createdAt: -1 });
