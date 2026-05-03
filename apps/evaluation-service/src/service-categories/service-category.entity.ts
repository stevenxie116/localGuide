import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ServiceCategoryDocument = HydratedDocument<ServiceCategory>;

@Schema({ collection: 'service_categories' })
export class ServiceCategory {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  categoryId!: string;

  @Prop({ type: String, required: true, index: true })
  categoryName!: string;

  @Prop({ type: String, default: '', index: true })
  subtitle!: string;

  @Prop({ type: Number, default: 0, index: true })
  sort!: number;

  @Prop({ type: Boolean, default: true, index: true })
  visible!: boolean;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const ServiceCategorySchema = SchemaFactory.createForClass(ServiceCategory);

ServiceCategorySchema.index({ sort: 1, categoryId: -1 });
ServiceCategorySchema.index({ categoryName: 1, subtitle: 1 });
