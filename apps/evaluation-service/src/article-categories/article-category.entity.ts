import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ArticleCategoryDocument = HydratedDocument<ArticleCategory>;

@Schema({ collection: 'article_categories' })
export class ArticleCategory {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  categoryId!: string;

  @Prop({ type: String, required: true, index: true })
  categoryName!: string;

  @Prop({ type: Boolean, default: true, index: true })
  visible!: boolean;

  @Prop({ type: Number, default: 0, index: true })
  sort!: number;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const ArticleCategorySchema = SchemaFactory.createForClass(ArticleCategory);

ArticleCategorySchema.index({ sort: -1, categoryId: -1 });
