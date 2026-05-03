import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type UserTagDocument = HydratedDocument<UserTag>;

@Schema({ collection: 'user_tags' })
export class UserTag {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  tagId!: string;

  @Prop({ type: String, required: true, unique: true, index: true })
  tagName!: string;

  @Prop({ type: String, default: '' })
  description!: string;

  @Prop({ type: Number, required: true, min: 0, index: true })
  tagScore!: number;

  @Prop({ type: String, default: '' })
  createdAt!: string;

  @Prop({ type: String, default: '' })
  updatedAt!: string;
}

export const UserTagSchema = SchemaFactory.createForClass(UserTag);

UserTagSchema.index({ tagScore: -1, tagId: -1 });
