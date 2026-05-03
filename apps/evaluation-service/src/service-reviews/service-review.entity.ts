import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ReviewGender = 'male' | 'female';
export type ServiceReviewType = 'user_to_escort' | 'escort_to_user';
export type ServiceReviewAuditStatus = 'pending' | 'approved' | 'rejected';

export type ServiceReviewOrder = {
  orderId: string;
  orderNo: string;
  serviceName: string;
  serviceImage: string;
  servicePrice: number;
  durationMinutes: number;
  quantity: number;
  orderedAt: string;
};

export type ServiceReviewPerson = {
  userId?: string;
  escortId?: string;
  nickname: string;
  avatar: string;
  gender: ReviewGender;
  age?: number;
};

export type ServiceReviewDocument = HydratedDocument<ServiceReview>;

@Schema({ collection: 'service_reviews' })
export class ServiceReview {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  reviewId!: string;

  @Prop({
    type: {
      orderId: { type: String, required: true, index: true },
      orderNo: { type: String, required: true, index: true },
      serviceName: { type: String, required: true },
      serviceImage: { type: String, default: '' },
      servicePrice: { type: Number, required: true },
      durationMinutes: { type: Number, required: true },
      quantity: { type: Number, required: true },
      orderedAt: { type: String, required: true, index: true },
    },
    required: true,
  })
  order!: ServiceReviewOrder;

  @Prop({
    type: {
      escortId: { type: String, default: '' },
      nickname: { type: String, required: true, index: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female'], required: true },
      age: { type: Number, default: 0 },
    },
    required: true,
  })
  escort!: ServiceReviewPerson;

  @Prop({
    type: {
      userId: { type: String, default: '' },
      nickname: { type: String, required: true, index: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female'], required: true },
    },
    required: true,
  })
  user!: ServiceReviewPerson;

  @Prop({ type: [String], default: [], index: true })
  tags!: string[];

  @Prop({ type: String, required: true })
  content!: string;

  @Prop({ type: Number, required: true, min: 1, max: 5, index: true })
  score!: number;

  @Prop({
    type: String,
    enum: ['user_to_escort', 'escort_to_user'],
    required: true,
    index: true,
  })
  reviewType!: ServiceReviewType;

  @Prop({
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
    index: true,
  })
  auditStatus!: ServiceReviewAuditStatus;

  @Prop({ type: Boolean, default: false, index: true })
  virtual!: boolean;

  @Prop({ type: String, default: '' })
  rejectReason!: string;

  @Prop({ type: String, required: true, index: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const ServiceReviewSchema = SchemaFactory.createForClass(ServiceReview);

ServiceReviewSchema.index({ auditStatus: 1, createdAt: -1 });
ServiceReviewSchema.index({ reviewType: 1, auditStatus: 1, createdAt: -1 });
ServiceReviewSchema.index({ 'user.nickname': 1, 'escort.nickname': 1 });
