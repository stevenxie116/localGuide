import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ArticleDocument = HydratedDocument<Article>;

@Schema({ collection: 'articles' })
export class Article {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  articleId!: string;

  @Prop({ type: String, required: true, index: true })
  title!: string;

  @Prop({ type: String, required: true, index: true })
  categoryName!: string;

  @Prop({ type: String, default: '' })
  introduction!: string;

  @Prop({ type: String, default: '' })
  summary!: string;

  @Prop({ type: String, default: '' })
  coverUrl!: string;

  @Prop({ type: String, default: '' })
  author!: string;

  @Prop({ type: Number, default: 0, index: true })
  sort!: number;

  @Prop({ type: Number, default: 0 })
  initialViewCount!: number;

  @Prop({ type: Number, default: 0 })
  viewCount!: number;

  @Prop({ type: Boolean, default: true, index: true })
  visible!: boolean;

  @Prop({ type: String, default: '' })
  content!: string;

  @Prop({ type: String, required: true, index: true })
  publishedAt!: string;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const ArticleSchema = SchemaFactory.createForClass(Article);

ArticleSchema.index({ title: 1, categoryName: 1, publishedAt: -1 });
