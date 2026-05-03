import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type DynamicPostGender = 'male' | 'female' | 'unknown';
export type DynamicPostType = 'video' | 'image_text';
export type DynamicPostDataType = 'live' | 'daily';
export type DynamicPostAuditStatus = 'pending' | 'approved' | 'rejected';

export type DynamicPostAuthor = {
  escortId?: string;
  nickname: string;
  avatar: string;
  gender: DynamicPostGender;
  age?: number;
};

export type DynamicPostDocument = HydratedDocument<DynamicPost>;

@Schema({ collection: 'dynamic_posts' })
export class DynamicPost {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  postId!: string;

  @Prop({
    type: {
      escortId: { type: String, default: '' },
      nickname: { type: String, required: true, index: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
      age: { type: Number, default: 0 },
    },
    required: true,
  })
  author!: DynamicPostAuthor;

  @Prop({ type: String, required: true })
  content!: string;

  @Prop({ type: String, required: true })
  mediaUrl!: string;

  @Prop({ type: String, default: '' })
  coverUrl!: string;

  @Prop({ type: Number, required: true })
  longitude!: number;

  @Prop({ type: Number, required: true })
  latitude!: number;

  @Prop({ type: String, default: '' })
  address!: string;

  @Prop({ type: Number, default: 0 })
  viewCount!: number;

  @Prop({ type: Number, default: 0 })
  likeCount!: number;

  @Prop({ type: Boolean, default: false, index: true })
  recommended!: boolean;

  @Prop({ type: String, enum: ['live', 'daily'], required: true, index: true })
  dataType!: DynamicPostDataType;

  @Prop({
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
    index: true,
  })
  auditStatus!: DynamicPostAuditStatus;

  @Prop({ type: String, enum: ['video', 'image_text'], required: true, index: true })
  dynamicType!: DynamicPostType;

  @Prop({ type: Boolean, default: false, index: true })
  virtual!: boolean;

  @Prop({ type: String, default: '' })
  rejectReason!: string;

  @Prop({ type: String, required: true, index: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const DynamicPostSchema = SchemaFactory.createForClass(DynamicPost);

DynamicPostSchema.index({ auditStatus: 1, createdAt: -1 });
DynamicPostSchema.index({ dynamicType: 1, dataType: 1, auditStatus: 1, createdAt: -1 });
