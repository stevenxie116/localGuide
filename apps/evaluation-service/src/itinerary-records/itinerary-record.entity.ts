import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ItineraryRecordGender = 'male' | 'female' | 'unknown';

export type ItineraryRecordUser = {
  userId?: string;
  nickname: string;
  avatar: string;
  gender: ItineraryRecordGender;
};

export type ItineraryRecordLocation = {
  phone: string;
  address: string;
  entrance?: string;
  longitude?: number;
  latitude?: number;
};

export type ItineraryRecordEscort = {
  escortId?: string;
  nickname: string;
  avatar: string;
  gender: ItineraryRecordGender;
  age?: number;
};

export type ItineraryRecordDocument = HydratedDocument<ItineraryRecord>;

@Schema({ collection: 'itinerary_records' })
export class ItineraryRecord {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  itineraryRecordId!: string;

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
  user!: ItineraryRecordUser;

  @Prop({
    type: {
      phone: { type: String, default: '' },
      address: { type: String, default: '' },
      entrance: { type: String, default: '' },
      longitude: { type: Number, default: undefined },
      latitude: { type: Number, default: undefined },
    },
    required: true,
  })
  destination!: ItineraryRecordLocation;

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
  escort!: ItineraryRecordEscort;

  @Prop({
    type: {
      phone: { type: String, default: '' },
      address: { type: String, default: '' },
      longitude: { type: Number, default: undefined },
      latitude: { type: Number, default: undefined },
    },
    required: true,
  })
  escortAddress!: ItineraryRecordLocation;

  @Prop({ type: Number, default: 0 })
  vehicleFee!: number;

  @Prop({ type: Number, default: 0 })
  distanceKm!: number;

  @Prop({ type: String, required: true, index: true })
  acceptedAt!: string;

  @Prop({ type: String, default: '' })
  departedAt!: string;

  @Prop({ type: String, default: '' })
  arrivedAt!: string;

  @Prop({ type: String, default: '' })
  serviceStartedAt!: string;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const ItineraryRecordSchema = SchemaFactory.createForClass(ItineraryRecord);

ItineraryRecordSchema.index({ orderNo: 1, acceptedAt: -1 });
