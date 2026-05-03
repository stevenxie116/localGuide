import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type UrgeRecordGender = 'male' | 'female' | 'unknown';

export type UrgeRecordPerson = {
  userId?: string;
  escortId?: string;
  nickname: string;
  avatar: string;
  gender: UrgeRecordGender;
  age?: number;
};

export type UrgeRecordDocument = HydratedDocument<UrgeRecord>;

@Schema({ collection: 'urge_records' })
export class UrgeRecord {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  urgeRecordId!: string;

  @Prop({ type: String, required: true, index: true })
  orderId!: string;

  @Prop({ type: String, required: true, index: true })
  orderNo!: string;

  @Prop({
    type: {
      userId: { type: String, default: '' },
      nickname: { type: String, required: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
    },
    required: true,
  })
  user!: UrgeRecordPerson;

  @Prop({
    type: {
      escortId: { type: String, default: '' },
      nickname: { type: String, required: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
      age: { type: Number, default: 0 },
    },
    required: true,
  })
  escort!: UrgeRecordPerson;

  @Prop({ type: String, required: true })
  scheduledAt!: string;

  @Prop({ type: String, required: true, index: true })
  urgedAt!: string;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const UrgeRecordSchema = SchemaFactory.createForClass(UrgeRecord);

UrgeRecordSchema.index({ orderNo: 1, urgedAt: -1 });
