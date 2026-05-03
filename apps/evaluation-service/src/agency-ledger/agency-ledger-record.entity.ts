import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AgencyLedgerGender = 'male' | 'female' | 'unknown';
export type AgencyLedgerDirection = 'income' | 'expense';

export type AgencyLedgerAgency = {
  agencyId?: string;
  name: string;
  avatar: string;
  gender: AgencyLedgerGender;
  phone: string;
};

export type AgencyLedgerRecordDocument = HydratedDocument<AgencyLedgerRecord>;

@Schema({ collection: 'agency_ledger_records' })
export class AgencyLedgerRecord {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  ledgerRecordId!: string;

  @Prop({
    type: {
      agencyId: { type: String, default: '' },
      name: { type: String, required: true, index: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
      phone: { type: String, required: true, index: true },
    },
    required: true,
  })
  agency!: AgencyLedgerAgency;

  @Prop({ type: String, enum: ['income', 'expense'], required: true, index: true })
  direction!: AgencyLedgerDirection;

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

export const AgencyLedgerRecordSchema = SchemaFactory.createForClass(AgencyLedgerRecord);

AgencyLedgerRecordSchema.index({ direction: 1, createdAt: -1 });
