import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type SystemNoticeDocument = HydratedDocument<SystemNotice>;

@Schema({ collection: 'system_notices' })
export class SystemNotice {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  noticeId!: string;

  @Prop({ type: String, required: true, index: true })
  title!: string;

  @Prop({ type: String, default: '' })
  imageUrl!: string;

  @Prop({ type: String, default: '' })
  jumpUrl!: string;

  @Prop({ type: Boolean, default: true, index: true })
  visible!: boolean;

  @Prop({ type: String, default: '', index: true })
  startAt!: string;

  @Prop({ type: String, default: '', index: true })
  endAt!: string;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const SystemNoticeSchema = SchemaFactory.createForClass(SystemNotice);

SystemNoticeSchema.index({ title: 1, createdAt: -1 });
