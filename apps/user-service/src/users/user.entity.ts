import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true, collection: 'users' })
export class User {
  _id!: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  openId!: string;

  /**
   * 手机号密文哈希：SHA-256(APP_SALT + phoneNumber)。
   * 由 phone-bind 流程写入，**严禁存储原始手机号明文**。
   * unique + sparse 允许未绑定手机号的用户共存。
   */
  @Prop({ type: String, unique: true, sparse: true, index: true })
  phoneHash?: string;

  @Prop({ type: String, default: '用户' })
  nickname!: string;

  @Prop({ type: String, default: '' })
  avatarUrl!: string;

  @Prop({
    type: String,
    enum: ['user', 'escort', 'operator', 'admin'],
    default: 'user',
    index: true,
  })
  role!: 'user' | 'escort' | 'operator' | 'admin';

  @Prop({ type: Boolean, default: true })
  active!: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
