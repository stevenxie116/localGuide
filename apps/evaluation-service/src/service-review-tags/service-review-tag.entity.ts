import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

import type { ServiceReviewType } from '../service-reviews/service-review.entity';

export type ServiceReviewTagDocument = HydratedDocument<ServiceReviewTag>;

@Schema({ collection: 'service_review_tags' })
export class ServiceReviewTag {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  tagId!: string;

  @Prop({ type: String, required: true, index: true })
  tagName!: string;

  @Prop({ type: Number, default: 0, index: true })
  sort!: number;

  @Prop({ type: Boolean, default: true, index: true })
  enabled!: boolean;

  @Prop({
    type: String,
    enum: ['user_to_escort', 'escort_to_user'],
    required: true,
    index: true,
  })
  reviewType!: ServiceReviewType;

  @Prop({ type: String, default: '' })
  createdAt!: string;

  @Prop({ type: String, default: '' })
  updatedAt!: string;
}

export const ServiceReviewTagSchema = SchemaFactory.createForClass(ServiceReviewTag);

ServiceReviewTagSchema.index({ reviewType: 1, enabled: 1, sort: 1 });
ServiceReviewTagSchema.index({ tagName: 1, reviewType: 1 }, { unique: true });
