import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AdBannerDocument = HydratedDocument<AdBanner>;
export type AdBannerAdType = 'internal_page' | 'external_mini_program' | 'internal_tab';

export type AdBannerCategory = {
  categoryId: string;
  categoryName: string;
};

@Schema({ collection: 'ad_banners' })
export class AdBanner {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  bannerId!: string;

  @Prop({ type: String, required: true, index: true })
  title!: string;

  @Prop({ type: String, required: true })
  imageUrl!: string;

  @Prop({ type: Boolean, default: true, index: true })
  visible!: boolean;

  @Prop({
    type: String,
    enum: ['internal_page', 'external_mini_program', 'internal_tab'],
    required: true,
    index: true,
  })
  adType!: AdBannerAdType;

  @Prop({
    type: {
      categoryId: { type: String, required: true, index: true },
      categoryName: { type: String, required: true, index: true },
    },
    required: true,
  })
  category!: AdBannerCategory;

  @Prop({ type: String, default: '' })
  boundTopicName!: string;

  @Prop({ type: String, default: '' })
  jumpUrl!: string;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const AdBannerSchema = SchemaFactory.createForClass(AdBanner);

AdBannerSchema.index({ title: 1, createdAt: -1 });
