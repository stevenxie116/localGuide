import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type BrowsingRecordUser = {
  userId?: string;
  nickname: string;
  avatar: string;
  phone: string;
};

export type BrowsingRecordPost = {
  postId: string;
  content: string;
  coverUrl: string;
  mediaUrl: string;
  dynamicType: 'video' | 'image_text';
};

export type BrowsingRecordDocument = HydratedDocument<BrowsingRecord>;

@Schema({ collection: 'browsing_records' })
export class BrowsingRecord {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  browseRecordId!: string;

  @Prop({
    type: {
      userId: { type: String, default: '' },
      nickname: { type: String, required: true, index: true },
      avatar: { type: String, default: '' },
      phone: { type: String, default: '', index: true },
    },
    required: true,
  })
  user!: BrowsingRecordUser;

  @Prop({
    type: {
      postId: { type: String, required: true, index: true },
      content: { type: String, default: '' },
      coverUrl: { type: String, default: '' },
      mediaUrl: { type: String, default: '' },
      dynamicType: { type: String, enum: ['video', 'image_text'], required: true },
    },
    required: true,
  })
  post!: BrowsingRecordPost;

  @Prop({ type: String, required: true, index: true })
  latestViewedAt!: string;

  @Prop({ type: String, required: true })
  firstViewedAt!: string;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const BrowsingRecordSchema = SchemaFactory.createForClass(BrowsingRecord);

BrowsingRecordSchema.index({ latestViewedAt: -1 });
