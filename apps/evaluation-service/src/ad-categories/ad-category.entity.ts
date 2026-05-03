import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AdCategoryDocument = HydratedDocument<AdCategory>;

@Schema({ collection: 'ad_categories' })
export class AdCategory {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  categoryId!: string;

  @Prop({ type: String, required: true, index: true })
  categoryName!: string;

  @Prop({ type: String, required: true, index: true })
  positionName!: string;

  @Prop({ type: Boolean, default: true, index: true })
  visible!: boolean;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const AdCategorySchema = SchemaFactory.createForClass(AdCategory);

AdCategorySchema.index({ categoryName: 1, positionName: 1 });
