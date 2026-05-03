import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type DistressNotificationDocument = HydratedDocument<DistressNotification>;
export type DistressNotificationReadStatus = 'unread' | 'read';

export type DistressNotificationEscort = {
  escortId?: string;
  nickname: string;
  avatar: string;
  gender: 'male' | 'female' | 'unknown';
  age: number;
  phone: string;
  realName: string;
};

@Schema({ collection: 'distress_notifications' })
export class DistressNotification {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  notificationId!: string;

  @Prop({
    type: {
      escortId: { type: String, default: '' },
      nickname: { type: String, required: true, index: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
      age: { type: Number, default: 0 },
      phone: { type: String, required: true, index: true },
      realName: { type: String, default: '', index: true },
    },
    required: true,
  })
  escort!: DistressNotificationEscort;

  @Prop({ type: String, required: true })
  locationText!: string;

  @Prop({ type: Number, required: true })
  longitude!: number;

  @Prop({ type: Number, required: true })
  latitude!: number;

  @Prop({ type: String, required: true })
  distressMessage!: string;

  @Prop({ type: String, enum: ['unread', 'read'], required: true, index: true })
  readStatus!: DistressNotificationReadStatus;

  @Prop({ type: String, required: true, index: true })
  pushedAt!: string;

  @Prop({ type: String, default: '' })
  readAt!: string;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const DistressNotificationSchema = SchemaFactory.createForClass(DistressNotification);

DistressNotificationSchema.index({ readStatus: 1, pushedAt: -1 });
