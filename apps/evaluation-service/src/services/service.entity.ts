import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ServiceDocument = HydratedDocument<ServiceRecord>;
export type ServiceCarFeeMode = 'distance' | 'free';
export type ServiceTimeDisplayFormat = 'hour' | 'minute';

@Schema({ collection: 'services' })
export class ServiceRecord {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  serviceId!: string;

  @Prop({ type: Number, required: true, unique: true, index: true })
  numericId!: number;

  @Prop({ type: String, required: true, index: true })
  serviceName!: string;

  @Prop({ type: String, default: '', index: true })
  subtitle!: string;

  @Prop({ type: String, required: true, index: true })
  categoryId!: string;

  @Prop({ type: String, required: true, index: true })
  categoryName!: string;

  @Prop({ type: String, default: '' })
  coverImage!: string;

  @Prop({ type: [String], default: [] })
  carouselImages!: string[];

  @Prop({ type: String, default: '' })
  videoCoverUrl!: string;

  @Prop({ type: String, default: '' })
  videoUrl!: string;

  @Prop({ type: [String], default: [], index: true })
  serviceCities!: string[];

  @Prop({ type: Number, default: 60 })
  serviceDurationMinutes!: number;

  @Prop({ type: Number, default: 0 })
  escortMinPrice!: number;

  @Prop({ type: Number, default: 0 })
  escortMaxPrice!: number;

  @Prop({ type: Number, default: 0, index: true })
  price!: number;

  @Prop({ type: Number, default: 0 })
  originalPrice!: number;

  @Prop({ type: Boolean, default: true, index: true })
  visible!: boolean;

  @Prop({ type: String, default: '' })
  serviceIntroduction!: string;

  @Prop({ type: String, default: '' })
  orderNotice!: string;

  @Prop({ type: String, default: '' })
  forbiddenDescription!: string;

  @Prop({ type: Number, default: 60 })
  minimumServiceMinutes!: number;

  @Prop({ type: Number, default: 0 })
  virtualOrderCount!: number;

  @Prop({ type: Number, default: 0 })
  minimumSelectableQuantity!: number;

  @Prop({ type: Number, default: 0 })
  minimumAddQuantity!: number;

  @Prop({ type: Boolean, default: false })
  forceUpdatePrice!: boolean;

  @Prop({ type: Number, default: 0 })
  forcedPrice!: number;

  @Prop({ type: Boolean, default: false })
  memberOnly!: boolean;

  @Prop({ type: String, enum: ['distance', 'free'], default: 'distance' })
  carFeeMode!: ServiceCarFeeMode;

  @Prop({ type: String, enum: ['hour', 'minute'], default: 'hour' })
  timeDisplayFormat!: ServiceTimeDisplayFormat;

  @Prop({ type: Number, default: 0, index: true })
  sort!: number;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const ServiceSchema = SchemaFactory.createForClass(ServiceRecord);

ServiceSchema.index({ sort: -1, numericId: -1 });
ServiceSchema.index({ serviceName: 1, categoryId: 1 });
